import React, { useRef, useState } from "react";
import { transcribeAudio } from "../services/api";

export default function Recorder({ onNewNote }) {
  const [recording, setRecording] = useState(false);
  const mediaRef = useRef(null);
  const chunksRef = useRef([]);

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      mediaRef.current = mr;
      chunksRef.current = [];

      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mr.onstop = async () => {
        const blob = new Blob(chunksRef.current, {
          type: "audio/wav", // Changed from "audio/webm" to "audio/wav"
        });

        console.log("Blob size:", blob.size);
        console.log("Blob type:", blob.type);

        const fd = new FormData();
        fd.append("audio", blob, "note.wav"); // Changed file name accordingly

        try {
          const { data } = await transcribeAudio(fd);
          console.log("Transcription API response:", data);

          if (data && data._id) {
            onNewNote(data);
          } else {
            alert("Transcription returned no note");
            console.error("Invalid transcription response:", data);
          }
        } catch (err) {
          console.error("Transcribe upload error:", err);
          alert("Upload/transcription failed");
        }
      };

      mr.start();
      setRecording(true);
    } catch (err) {
      console.error("microphone access error", err);
      alert("Microphone access denied or not supported");
    }
  };

  const stop = () => {
    if (mediaRef.current && mediaRef.current.state !== "inactive") {
      mediaRef.current.stop();
    }
    setRecording(false);
  };

  return (
    <div style={{ marginBottom: 12 }}>
      {!recording ? (
        <button onClick={start}>Start Recording</button>
      ) : (
        <button onClick={stop}>Stop Recording</button>
      )}
    </div>
  );
}
