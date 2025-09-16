// app/api/icp/route.js
import { NextResponse } from "next/server";

export const runtime = "nodejs"; // ensures Node runtime (good for env + retries)

const OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";
const MODEL = "gpt-4o";
const MAX_BATCH = 25;          // keep prompts small
const MAX_RETRIES = 3;
const RETRY_BASE_MS = 600;

function chunk(arr, n) {
  const out = [];
  for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n));
  return out;
}

async function callOpenAI(payload) {
  let lastErr;
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      const res = await fetch(OPENAI_API_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        // You can set a timeout by racing AbortController if needed
      });

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`HTTP ${res.status}: ${text || res.statusText}`);
      }

      const data = await res.json();
      const content = data?.choices?.[0]?.message?.content || "{}";
      let parsed = {};
      try {
        parsed = JSON.parse(content);
      } catch {
        // Model might return raw array; try a second parse attempt
        parsed = Array.isArray(content) ? content : {};
      }
      return parsed;
    } catch (err) {
      lastErr = err;
      const delay = RETRY_BASE_MS * Math.pow(2, attempt);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw lastErr;
}

export async function POST(req) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "Missing OPENAI_API_KEY on server" },
        { status: 500 }
      );
    }

    const { prompt, attendees } = await req.json();

    if (!prompt || !Array.isArray(attendees)) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    // Clean/minify per attendee
    const clean = attendees.map((a) => ({
      firstName: a.firstName || "",
      lastName: a.lastName || "",
      title: a.title || "",
      company: a.company || "",
      industry: a.industry || "",
      country: a.country || "",
    }));

    const system = `
You classify attendees as ICP or not using ONLY the user's ICP description ("ICP Prompt").
Return STRICT JSON of the form: {"results":[{"icp":bool,"reasons":[string,string,string]}, ...]} with same length as input.
If unsure, set icp=false and include brief reasons. No emojis, no PII beyond the provided fields.
`;

    const batches = chunk(clean, MAX_BATCH);
    const all = [];

    for (const batch of batches) {
      const user = JSON.stringify({ icp_prompt: prompt, attendees: batch });

      const payload = {
        model: MODEL,
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      };

      // resilient call with retries
      const parsed = await callOpenAI(payload);

      // Accept several shapes from the model
      let results =
        (parsed && parsed.results) ||
        parsed.attendees || // fallback if model names it differently
        (Array.isArray(parsed) ? parsed : null);

      if (!Array.isArray(results) || results.length !== batch.length) {
        // create safe fallbacks instead of throwing
        results = batch.map(() => ({ icp: false, reasons: ["Unable to analyze this record.", "Please try Analyse again.", ""] }));
      }

      // Normalize shape
      results.forEach((r) => {
        const icp = !!r.icp;
        let reasons = Array.isArray(r.reasons) ? r.reasons : [];
        reasons = reasons.filter(Boolean).slice(0, 3);
        while (reasons.length < 3) reasons.push("");
        all.push({ icp, reasons });
      });
    }

    return NextResponse.json({ results: all });
  } catch (e) {
    return NextResponse.json(
      {
        error:
          (e && e.message) ||
          "Unknown server error calling OpenAI (network or model issue).",
      },
      { status: 500 }
    );
  }
}