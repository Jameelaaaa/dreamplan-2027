import API from "./axios";

// =========================
// GET ALL VISION BOARD ITEMS
// =========================

export const getVisions = async () => {
  const response = await API.get("/visions/");
  return response.data;
};

// =========================
// CREATE VISION
// =========================

export const createVision = async (visionData) => {
  const formData = new FormData();

  formData.append("title", visionData.title);
  formData.append("description", visionData.description || "");

  if (visionData.image) {
    formData.append("image", visionData.image);
  }

  const response = await API.post("/visions/", formData);

  return response.data;
};

// =========================
// DELETE VISION
// =========================

export const deleteVision = async (visionId) => {
  const response = await API.delete(`/visions/${visionId}`);
  return response.data;
};
