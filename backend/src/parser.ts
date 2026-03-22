const apiKey = process.env.GROQ_API_KEY || "";

export async function parsePolicy(instruction: string) {
  if (!apiKey) {
      throw new Error("Missing GROQ_API_KEY in backend/.env");
  }

  const SYSTEM_PROMPT = `Convert the highly restrictive autonomous spending policy into structured JSON format for our x402 Firewall. Return ONLY valid JSON, adhering EXACTLY to this schema:
{
  "maxAmountCUSD": number,
  "timeframeDays": number,
  "requireSelfID": boolean,
  "allowedERC8004Agents": ["string (Address of agent)"]
}`;

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: `Parse this policy: "${instruction}"` }
        ]
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Groq HTTP Error: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    const text = data.choices[0]?.message?.content || "{}";
    return JSON.parse(text);
  } catch (err: any) {
    throw new Error("Groq API Error: " + err.message);
  }
}


