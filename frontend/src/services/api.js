import axios from "axios";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const API = axios.create({ baseURL: API_BASE_URL + "/notes" });

export const fetchNotes = () => API.get("/");
export const createNote = (text) => API.post("/", { text });
export const updateNote = (id, text) => API.put(`/${id}`, { text });
export const deleteNote = (id) => API.delete(`/${id}`);
export const generateSummary = (id) => API.post(`/${id}/summary`);

export const transcribeAudio = (formData) =>
  axios.post(`${API_BASE_URL}/notes/transcribe`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
