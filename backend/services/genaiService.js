import fs from "fs";
import axios from "axios";
import FormData from "form-data";

const OPENAI_KEY = process.env.OPENAI_API_KEY;
const OPENAI_BASE = "https://api.openai.com/v1";

if (!OPENAI_KEY) {
  console.warn("⚠️ OPENAI_API_KEY not set");
}

export const transcribeWithOpenAI = async (filePath) => {
  try {
    const form = new FormData();
    form.append("file", fs.createReadStream(filePath));
    form.append("model", "whisper-1");

    const headers = {
      ...form.getHeaders(),
      Authorization: `Bearer ${OPENAI_KEY}`,
    };

    const resp = await axios.post(`${OPENAI_BASE}/audio/transcriptions`, form, {
      headers,
      maxBodyLength: Infinity,
    });

    console.log("OpenAI transcription response data:", resp.data);

    if (resp?.data?.text) return resp.data.text;

    return resp?.data ?? "";
  } catch (err) {
    const msg = err.response?.data?.error?.message || err.message || "Unknown error";
    if (msg.includes("quota")) {
      console.error("OpenAI quota exceeded:", msg);
      throw new Error("OpenAI quota exceeded. Please check your billing.");
    }
    console.error("OpenAI transcription error:", msg);
    throw new Error("Transcription failed: " + msg);
  }
};


export const summarizeText = async (text) => {
  try {
    const payload = {
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are a concise summarizer. Produce 2-3 short sentences and a one-liner.",
        },
        {
          role: "user",
          content: `Summarize this:\n\n${text}`,
        },
      ],
      max_tokens: 200,
      temperature: 0.3,
    };

    const headers = {
      Authorization: `Bearer ${OPENAI_KEY}`,
      "Content-Type": "application/json",
    };

    const response = await axios.post(`${OPENAI_BASE}/chat/completions`, payload, { headers });
    const content = response?.data?.choices?.[0]?.message?.content ?? "";
    return content.trim();
  } catch (err) {
    console.error("❌ OpenAI summarization failed:", err.response?.data ?? err.message);
    throw new Error("Summarization failed: " + (err.response?.data?.error?.message ?? err.message));
  }
};
