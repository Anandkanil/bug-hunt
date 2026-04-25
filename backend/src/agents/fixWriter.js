import OpenAI from 'openai';
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function writeFix(filename, content, bugs = [], vulnerabilities = []) {
  try {
    const issues = [
      ...bugs.map(b => `LINE ${b.line}: [BUG] ${b.description}`),
      ...vulnerabilities.map(v => `LINE ${v.line}: [SECURITY] ${v.type} — ${v.description}`),
    ].join('\n');

    const res = await client.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: `You are a senior engineer fixing code.
Fix ALL listed issues. Do not change unrelated code.
Preserve all imports, exports, and structure.
Return ONLY the complete fixed file content. No markdown fences. No explanation.`,
        },
        { role: 'user', content: `File: ${filename}\n\nFix these issues:\n${issues}\n\nOriginal code:\n${content}` },
      ],
      max_tokens: 3000,
    });
    let fixed = res.choices[0].message.content;
    fixed = fixed.replace(/^```[\w]*\n?/gm, '').replace(/^```$/gm, '').trim();
    return fixed;
  } catch {
    return content; // return original if fix fails
  }
}
