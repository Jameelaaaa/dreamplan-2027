import API from "./axios";

// Get all habits
export const getHabits = async () => {
  const response = await API.get("/habits/");
  return response.data;
};

// Add a new habit
export const createHabit = async (habitData) => {
  const response = await API.post("/habits/", habitData);
  return response.data;
};

// Edit a habit
export const updateHabit = async (habitId, habitData) => {
  const response = await API.put(`/habits/${habitId}`, habitData);
  return response.data;
};

// Delete a habit
export const deleteHabit = async (habitId) => {
  const response = await API.delete(`/habits/${habitId}`);
  return response.data;
};

// Get habit completion records for a date
export const getHabitLogs = async (date) => {
  const response = await API.get("/habits/logs", {
    params: { log_date: date },
  });
  return response.data;
};

// Save habit completion status for a date
export const updateHabitLog = async (habitId, logData) => {
  const response = await API.put(`/habits/${habitId}/logs`, logData);
  return response.data;
};
