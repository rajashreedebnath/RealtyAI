import React, { useState } from "react";

export default function NoteCard({ note, onUpdate, onDelete, onSummary }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(note.text);
  const [loadingSummary, setLoadingSummary] = useState(false);

  const save = async () => {
    await onUpdate(note._id, text);
    setEditing(false);
  };

  const doSummary = async () => {
    setLoadingSummary(true);
    try {
      await onSummary(note._id);
    } finally {
      setLoadingSummary(false);
    }
  };

  return (
    <div style={{ border: "1px solid #ddd", padding: 12, borderRadius: 8, marginBottom: 12 }}>
      {editing ? (
        <>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} />
          <div>
            <button onClick={save}>Save</button>
            <button onClick={() => { setEditing(false); setText(note.text); }}>Cancel</button>
          </div>
        </>
      ) : (
        <>
          <p style={{ whiteSpace: "pre-wrap" }}>{note.text}</p>
          {note.summary && (
            <div style={{ background: "#f7f7f7", padding: 8, borderRadius: 6 }}>
              <strong>Summary:</strong>
              <div style={{ whiteSpace: "pre-wrap" }}>{note.summary}</div>
            </div>
          )}
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <button onClick={() => setEditing(true)}>Edit</button>
            <button onClick={() => onDelete(note._id)}>Delete</button>
            <button onClick={doSummary} disabled={note.summaryGenerated || loadingSummary}>
              {loadingSummary ? "Generating..." : note.summaryGenerated ? "Summary generated" : "Generate Summary"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
