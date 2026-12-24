import API from "./axios";

// Get all quick notes
export const getQuickNotes = () => {
  return API.get("/quick-notes/");
};

// Create a quick note
export const createQuickNote = (noteData) => {
  return API.post("/quick-notes/", noteData);
};

// Update a quick note
export const updateQuickNote = (noteId, noteData) => {
  return API.put(`/quick-notes/${noteId}`, noteData);
};

// Delete a quick note
export const deleteQuickNote = (noteId) => {
  return API.delete(`/quick-notes/${noteId}`);
};
