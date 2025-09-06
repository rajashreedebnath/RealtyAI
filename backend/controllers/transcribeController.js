import fs from "fs";
import { transcribeWithOpenAI } from "../services/genaiService.js";
import Note from "../models/Note.js";

export const transcribeAudio = async (req, res) => {
  try {
    if (!req.file) {
      console.error("❌ No audio file received");
      return res.status(400).json({ error: "No audio file uploaded" });
    }

    console.log("🎤 Received audio file:", req.file.originalname);
    const filePath = req.file.path;

    const text = await transcribeWithOpenAI(filePath);
    if (!text || !text.trim()) throw new Error("Empty transcription from OpenAI");

    // Delete uploaded file after transcription
    fs.unlink(filePath, (err) => {
      if (err) console.warn("⚠️ Failed to delete audio file:", err.message);
    });

    const note = new Note({ text });
    await note.save();

    console.log("✅ Transcription saved:", text.slice(0, 100) + "...");
    res.json(note);
  } catch (err) {
    console.error("❌ Transcription error:", err.message ?? err);
    res.status(500).json({ error: err.message || "Transcription failed" });
  }
};
