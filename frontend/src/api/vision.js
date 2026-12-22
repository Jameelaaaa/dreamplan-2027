import API from "./axios";

// Get all Vision Board entries
export const getVisions = async () => {
  const response = await API.get("/visions/");
  return response.data;
};

// Create a new Vision Board entry
export const createVision = async (visionData) => {
  const response = await API.post("/visions/", visionData);
  return response.data;
};

// Delete a Vision Board entry
export const deleteVision = async (visionId) => {
  const response = await API.delete(`/visions/${visionId}`);
  return response.data;
};
