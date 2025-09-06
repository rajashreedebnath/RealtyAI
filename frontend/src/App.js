import React, { useEffect, useState } from "react";
import { fetchNotes, createNote, updateNote, deleteNote, generateSummary } from "./services/api";
import NoteCard from "./components/NoteCard";
import Recorder from "./components/Recorder";

function App() {
  const [notes, setNotes] = useState([]);
  const [newText, setNewText] = useState("");

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      const { data } = await fetchNotes();
      setNotes(data);
    } catch (error) {
      console.error("Failed to load notes:", error);
    }
  };

  const handleAdd = async () => {
    if (!newText.trim()) return;
    try {
      const { data } = await createNote(newText);
      setNotes((p) => [data, ...p]);
      setNewText("");
    } catch (error) {
      console.error("Failed to create note:", error);
    }
  };

  const handleUpdate = async (id, text) => {
    try {
      const { data } = await updateNote(id, text);
      setNotes((prev) =>
        prev.map((n) => (n._id === id ? { ...data, summary: "", summaryGenerated: false } : n))
      );
    } catch (error) {
      console.error("Failed to update note:", error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteNote(id);
      setNotes((p) => p.filter((n) => n._id !== id));
    } catch (error) {
      console.error("Failed to delete note:", error);
    }
  };

  const handleSummary = async (id) => {
    try {
      const { data } = await generateSummary(id);
      setNotes((prev) => prev.map((n) => (n._id === id ? data : n)));
    } catch (error) {
      console.error("Failed to generate summary:", error);
    }
  };

  // Called by Recorder when transcription saved a new note
  const handleNewNoteFromRecorder = (note) => {
    setNotes((p) => [note, ...p]);
  };

  return (
    <div style={{ padding: 24, maxWidth: 700, margin: "0 auto" }}>
      <h1>Voice Notes</h1>

      <Recorder onNewNote={handleNewNoteFromRecorder} />

      <textarea
        value={newText}
        onChange={(e) => setNewText(e.target.value)}
        placeholder="Type or record a note..."
        rows={4}
        style={{ width: "100%" }}
      />
      <div style={{ marginTop: 8 }}>
        <button onClick={handleAdd}>Add Note</button>
      </div>

      <div style={{ marginTop: 24 }}>
        {notes.map((note) => (
          <NoteCard
            key={note._id}
            note={note}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
            onSummary={handleSummary}
          />
        ))}
      </div>
    </div>
  );
}

export default App;
