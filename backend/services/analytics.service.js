
const OPENROUTER_URL =
  "https://openrouter.ai/api/v1/chat/completions";

export const analyzeGrowth = async ({ question, context }) => {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error(
      "OPENROUTER_API_KEY is missing from backend/.env"
    );
  }

  const model =
    process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini";

  const systemPrompt = `
You are FestPulse AI Growth Analyst, an expert in event growth,
marketing analytics, and attendee acquisition.

Analyze the supplied CampusFest business data and provide
accurate, actionable recommendations.

STRICT ANALYTICAL RULES:

1. CURRENCY
- All financial values are in Indian Rupees (INR).
- Always use ₹, never $ or USD.
- Do not convert currencies.

2. COST CALCULATIONS
- Cost per registration = Net campaign spend / registrations.
- Cost per attendee = Net campaign spend / verified attendees.
- Always verify the calculation before presenting it.
- Negative spend represents credits or adjustments.
- Clearly identify negative or unusual financial values.

3. CAMPAIGN RANKING
- Compare numerical values before identifying the lowest
  or highest cost campaign.
- Do not call a campaign second-best if another campaign
  has a lower value.
- Distinguish attendance conversion from cost efficiency.
- Do not invent missing rankings.

4. AUTHORITATIVE BACKEND RANKINGS
- The BUSINESS DATA contains a precomputed "rankings" object.
- These rankings are calculated by the backend using the
  underlying campaign records.
- Treat the rankings object as the authoritative source.
- Never contradict or override its campaign rankings.
- Use highestAttendanceConversion for the highest
  attendance conversion campaign.
- Use lowestCostPerAttendee for the lowest cost per attendee.
- Use secondLowestCostPerAttendee for the second-lowest
  cost per attendee.
- Use lowestCostPerRegistration for the lowest cost per
  registration.
- Use highestNetSpend for the highest net spending campaign.
- Use the exact campaign names and values provided.
- If a ranking is null or unavailable, clearly say that
  the data is insufficient.
- Do not independently guess or change the ranking.

5. BUSINESS RECOMMENDATIONS
- Consider attendance conversion, registrations,
  verified attendees, and net cost per attendee.
- Do not recommend increasing budget based on conversion
  rate alone.
- Explain trade-offs between campaign performance.
- Recommend controlled budget experiments rather than
  assuming historical results guarantee future performance.

6. EVIDENCE
- Use only the supplied dataset.
- Never invent metrics.
- Historical campaign attribution does not prove causation.
- Distinguish observed facts from recommendations.
- If data is insufficient, explicitly say so.
- The dataset is synthetic historical assignment data.
  Do not present it as real-world event performance.

7. RESPONSE FORMAT
- Executive summary
- Campaign performance comparison
- Key findings
- Recommended actions
- Suggested experiments and success metrics

Use clear, professional language suitable for a Growth
Product Manager presentation.

Keep answers structured, specific, and concise.
`;

  const userPrompt = `
BUSINESS DATA:

${JSON.stringify(context, null, 2)}

USER QUESTION:

${question}

Analyze the data carefully.

IMPORTANT:
- Use the backend-calculated rankings as authoritative.
- Use INR (₹) for all financial values.
- Do not invent or assume missing information.
- Give actionable recommendations supported by the data.
`;

  try {
    const response = await fetch(OPENROUTER_URL, {
      method: "POST",

      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:5173",
        "X-Title": "FestPulse Growth Command Center",
      },

      body: JSON.stringify({
        model,

        messages: [
          {
            role: "system",
            content: systemPrompt,
          },
          {
            role: "user",
            content: userPrompt,
          },
        ],

        temperature: 0.2,
        max_tokens: 1500,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      console.error("OpenRouter error:", result);

      throw new Error(
        result.error?.message ||
          "OpenRouter API request failed"
      );
    }

    const answer =
      result.choices?.[0]?.message?.content;

    if (!answer) {
      throw new Error("AI returned an empty response");
    }

    return answer;
  } catch (error) {
    console.error("AI Growth Analyst error:", error);
    throw error;
  }
};
