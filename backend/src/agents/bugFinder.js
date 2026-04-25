import OpenAI from 'openai';
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function findBugs(filename, content) {
  try {
    const res = await client.chat.completions.create({
      model: 'gpt-4o',
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `You are a senior software engineer finding logic bugs.
Find: null pointer errors, division by zero, infinite loops, wrong conditionals,
missing error handling, off-by-one errors, type mismatches.
Return ONLY valid JSON:
{ "filename": string, "bugs": [{ "line": number, "description": string, "severity": "high"|"medium"|"low", "snippet": string }] }
If no bugs: { "filename": "${filename}", "bugs": [] }`,
        },
        { role: 'user', content: `File: ${filename}\n\n${content}` },
      ],
      max_tokens: 1500,
    });
    return JSON.parse(res.choices[0].message.content);
  } catch {
    return { filename, bugs: [] };
  }
}
