import Note from "../models/Note.js";
import { summarizeText } from "../services/genaiService.js";

export const createNote = async (req, res) => {
  try {
    const note = new Note({ text: req.body.text || "" });
    await note.save();
    res.json(note);
  } catch (err) {
    console.error("❌ createNote error:", err.message ?? err);
    res.status(500).json({ error: err.message });
  }
};

export const getNotes = async (req, res) => {
  try {
    const notes = await Note.find().sort({ createdAt: -1 });
    res.json(notes);
  } catch (err) {
    console.error("❌ getNotes error:", err.message ?? err);
    res.status(500).json({ error: err.message });
  }
};

export const updateNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ error: "Not found" });

    if (typeof req.body.text === "string" && req.body.text !== note.text) {
      note.text = req.body.text;
      note.summary = "";
      note.summaryGenerated = false;
    }

    await note.save();
    res.json(note);
  } catch (err) {
    console.error("❌ updateNote error:", err.message ?? err);
    res.status(500).json({ error: err.message });
  }
};

export const deleteNote = async (req, res) => {
  try {
    await Note.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
  } catch (err) {
    console.error("❌ deleteNote error:", err.message ?? err);
    res.status(500).json({ error: err.message });
  }
};

export const generateSummary = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ error: "Note not found" });
    if (note.summaryGenerated) return res.status(400).json({ error: "Summary already generated" });

    const summary = await summarizeText(note.text || "");
    note.summary = summary;
    note.summaryGenerated = true;

    await note.save();
    res.json(note);
  } catch (err) {
    console.error("❌ generateSummary error:", err.response?.data ?? err.message ?? err);
    res.status(500).json({ error: err.message ?? "Summary generation failed" });
  }
};
