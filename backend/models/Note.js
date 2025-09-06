import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
  {
    text: { type: String, default: "" },
    summary: { type: String, default: "" },
    summaryGenerated: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("Note", noteSchema);
