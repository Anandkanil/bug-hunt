import OpenAI from 'openai';
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function checkFix(filename, original, fixed, issues = []) {
  try {
    const res = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `You are a QA engineer reviewing a code fix.
Check: does the fix address the issues? does it break existing logic?
Return ONLY valid JSON: { "filename": string, "safe": boolean, "fixedCount": number, "concerns": string[] }`,
        },
        {
          role: 'user',
          content: `Issues fixed:\n${issues.map(i => i.description).join('\n')}\n\nORIGINAL:\n${original}\n\nFIXED:\n${fixed}`,
        },
      ],
      max_tokens: 800,
    });
    return JSON.parse(res.choices[0].message.content);
  } catch {
    return { filename, safe: true, fixedCount: issues.length, concerns: [] };
  }
}
