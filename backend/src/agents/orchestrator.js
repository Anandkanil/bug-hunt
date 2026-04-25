import { fetchRepoFiles, createPR } from '../utils/githubService.js';
import { findBugs } from './bugFinder.js';
import { findVulnerabilities } from './securityAgent.js';
import { writeFix } from './fixWriter.js';
import { checkFix } from './testChecker.js';

const ALLOWED_EXTS = ['.js', '.ts', '.jsx', '.tsx', '.py', '.go'];
const MAX_FILES = 15;
const MAX_FILE_SIZE = 50 * 1024;

export async function runScan(repoUrl, emit) {
  const startTime = Date.now();

  // Parse repo URL
  const match = repoUrl.match(/github\.com\/([^/]+)\/([^/?#]+)/);
  if (!match) throw new Error('Invalid GitHub URL — expected https://github.com/owner/repo');
  const [, owner, repo] = match;

  const log = (message, level = 'info') => emit('terminal_log', { message, level });

  log(`Initialising scan for ${owner}/${repo}...`, 'info');
  log('Fetching file tree from GitHub API...', 'info');

  const files = await fetchRepoFiles(owner, repo, ALLOWED_EXTS, MAX_FILES, MAX_FILE_SIZE);
  emit('scan_started', { owner, repo, fileCount: files.length });
  log(`Found ${files.length} scannable files`, 'success');

  const allBugs = [];
  const allFixes = [];

  for (const file of files) {
    log(`[Bug Finder] Scanning ${file.path}...`, 'agent');
    emit('agent_update', { agent: 'bugFinder', status: 'scanning', file: file.path });

    log(`[Security] Scanning ${file.path}...`, 'agent');
    emit('agent_update', { agent: 'security', status: 'scanning', file: file.path });

    // Run bugFinder + securityAgent in parallel
    const [bugResult, secResult] = await Promise.all([
      findBugs(file.path, file.content),
      findVulnerabilities(file.path, file.content),
    ]);

    const bugs = bugResult.bugs || [];
    const vulns = secResult.vulnerabilities || [];
    const combined = [...bugs, ...vulns];

    log(`[Bug Finder] Found ${bugs.length} issue${bugs.length !== 1 ? 's' : ''} in ${file.path}`, bugs.length > 0 ? 'warn' : 'info');
    log(`[Security] Found ${vulns.length} vulnerabilit${vulns.length !== 1 ? 'ies' : 'y'} in ${file.path}`, vulns.length > 0 ? 'warn' : 'info');

    emit('agent_update', { agent: 'bugFinder', status: bugs.length > 0 ? 'done' : 'idle', file: file.path });
    emit('agent_update', { agent: 'security', status: vulns.length > 0 ? 'done' : 'idle', file: file.path });

    if (combined.length === 0) continue;

    allBugs.push({ file: file.path, bugs, vulnerabilities: vulns });
    emit('bugs_found', { file: file.path, bugs, vulnerabilities: vulns });

    // Fix Writer
    log(`[Fix Writer] Rewriting ${file.path}...`, 'agent');
    emit('agent_update', { agent: 'fixWriter', status: 'fixing', file: file.path });
    const fixedContent = await writeFix(file.path, file.content, bugs, vulns);

    // Emit diff for typewriter display
    emit('diff_ready', {
      file: file.path,
      original: file.content.slice(0, 1200), // cap for display
      fixed: fixedContent.slice(0, 1200),
      bugCount: combined.length,
    });

    // Test Checker
    log(`[Test Checker] Validating fix for ${file.path}...`, 'agent');
    emit('agent_update', { agent: 'testChecker', status: 'checking', file: file.path });
    const checkResult = await checkFix(file.path, file.content, fixedContent, combined);

    log(`[Test Checker] Fix is ${checkResult.safe ? 'safe ✓' : 'flagged ⚠'}`, checkResult.safe ? 'success' : 'warn');
    emit('agent_update', { agent: 'testChecker', status: 'done', file: file.path });
    emit('agent_update', { agent: 'fixWriter', status: 'done', file: file.path });

    allFixes.push({ path: file.path, content: fixedContent, safe: checkResult.safe });
    emit('fix_ready', { file: file.path, safe: checkResult.safe, fixedCount: combined.length, concerns: checkResult.concerns || [] });
  }

  const safeCount = allFixes.filter(f => f.safe).length;
  const totalBugs = allBugs.reduce((n, f) => n + f.bugs.length + f.vulnerabilities.length, 0);

  log(`Creating branch bugfix/auto-${Date.now()}...`, 'info');
  log(`Committing ${safeCount} fixed file${safeCount !== 1 ? 's' : ''}...`, 'info');
  log('Opening Pull Request...', 'info');

  const prUrl = await createPR(owner, repo, allFixes, allBugs, totalBugs);
  const durationMs = Date.now() - startTime;

  log(`Done. PR opened: ${prUrl}`, 'success');
  emit('pr_opened', { prUrl, totalBugs, filesFixed: safeCount, durationMs });
}
