import OpenAI from 'openai';
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function findVulnerabilities(filename, content) {
  try {
    const res = await client.chat.completions.create({
      model: 'gpt-4o',
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `You are a senior security engineer.
Find: SQL injection, XSS, hardcoded API keys/passwords, missing auth checks,
unsafe eval/exec, unvalidated user input, IDOR, path traversal.
Return ONLY valid JSON:
{ "filename": string, "vulnerabilities": [{ "line": number, "type": string, "description": string, "severity": "critical"|"high"|"medium", "snippet": string }] }
If none: { "filename": "${filename}", "vulnerabilities": [] }`,
        },
        { role: 'user', content: `File: ${filename}\n\n${content}` },
      ],
      max_tokens: 1500,
    });
    return JSON.parse(res.choices[0].message.content);
  } catch {
    return { filename, vulnerabilities: [] };
  }
}
