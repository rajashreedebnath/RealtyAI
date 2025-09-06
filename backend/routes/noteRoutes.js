import express from "express";
import multer from "multer";
import {
  createNote,
  getNotes,
  updateNote,
  deleteNote,
  generateSummary,
} from "../controllers/noteController.js";
import { transcribeAudio } from "../controllers/transcribeController.js";

const router = express.Router();

// Save uploaded audio files temporarily to disk
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});

const upload = multer({ storage });

router.post("/", createNote);
router.get("/", getNotes);
router.put("/:id", updateNote);
router.delete("/:id", deleteNote);
router.post("/:id/summary", generateSummary);

// Audio upload + transcription
router.post("/transcribe", upload.single("audio"), transcribeAudio);

export default router;
