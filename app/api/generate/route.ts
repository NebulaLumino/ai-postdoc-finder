import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  const { phdWork, interests, skills, preferences } = await req.json();

  if (!phdWork || phdWork.trim().length < 10) {
    return NextResponse.json({ error: "Please describe your PhD work and research background." }, { status: 400 });
  }

  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: "https://api.deepseek.com/v1",
  });

  const systemPrompt = `You are an expert academic career advisor specializing in postdoctoral opportunities. Given a researcher's PhD work and interests, suggest postdoc opportunities and generate a tailored application letter.

Follow this format:

# Postdoctoral Opportunities & Application Letter

## Profile Analysis
[Interpretation of PhD background, skills, and research interests]

## Recommended Postdoc Opportunities

### Top Fit Positions
For each opportunity type:
- **Type**: [e.g., Industry research postdoc, Academic postdoc, Government lab]
- **Description**: [Why this fits well]
- **Where to Look**: [Specific job boards, labs, PIs to consider]
- **Keywords**: [For searching]

### Fellowships & Funded Positions
[Relevant postdoctoral fellowship programs if applicable to this profile]

### Skills Gap Recommendations
[What additional skills would expand postdoc opportunities]

## Tailored Cover Letter / Application Letter
[Full, ready-to-use application letter addressing: the lab/institution, how PhD work connects, what you bring, what you want to work on next]

## Common Postdoc Application Mistakes to Avoid
- [List 5-6 common pitfalls in postdoc applications]

## Salary & Benefit Expectations
[Typical postdoc salary ranges by country/field, what to negotiate]

## Next Steps
1. [Priority action]
2. [Priority action]
3. [Priority action]

Be specific about field-relevant opportunities. Note where AI knowledge of individual PI positions is limited.`;
  const userPrompt = `PhD Work: ${phdWork}
Research Interests: ${interests || "Not specified"}
Technical Skills: ${skills || "Not specified"}
Preferences: ${preferences || "Not specified"}`;

  try {
    const completion = await openai.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 3000,
    });

    const result = completion.choices[0]?.message?.content || "No response generated.";
    return NextResponse.json({ result });
  } catch (error: unknown) {
    console.error("DeepSeek API error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
