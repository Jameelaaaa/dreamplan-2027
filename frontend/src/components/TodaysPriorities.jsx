import { useState } from "react";
import { Check, ListTodo } from "lucide-react";
import API from "../api/axios";
import "../component-styling/TodaysPriorities.css";

function TodaysPriorities({ tasks, setTasks, loading }) {
  const [error, setError] = useState("");

  // Id of the task being saved, to stop double clicks
  const [savingId, setSavingId] = useState(null);

  async function handleTaskChange(task) {
    try {
      setError("");
      setSavingId(task.id);

      const response = await API.put(`/todos/${task.id}`, {
        is_completed: !task.is_completed,
      });

      setTasks((previousTasks) =>
        previousTasks.map((item) =>
          item.id === task.id ? response.data : item,
        ),
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to update task. Please try again.",
      );
    } finally {
      setSavingId(null);
    }
  }

  return (
    <section className="priorities-card">
      <div className="priorities-heading">
        <div>
          <span className="card-subtitle">STAY ON TRACK</span>
          <h3>Today’s Priorities</h3>
        </div>

        <div className="priorities-icon">
          <ListTodo size={20} />
        </div>
      </div>

      <div className="priority-list">
        {loading ? (
          <div
            className="priority-loader-container"
            role="status"
            aria-label="Loading tasks"
          >
            <span className="priority-loader"></span>
          </div>
        ) : tasks.length === 0 ? (
          <div className="priority-empty">
            <ListTodo size={25} />
            <p>No tasks for today yet.</p>
            <small>
              Add a task to your To-Do List and it will appear here.
            </small>
          </div>
        ) : (
          tasks.map((task) => (
            <label className="priority-item" key={task.id}>
              <input
                type="checkbox"
                checked={task.is_completed}
                disabled={savingId !== null}
                onChange={() => handleTaskChange(task)}
              />

              <span className="custom-check">
                <Check size={13} />
              </span>

              <span
                className={`priority-text ${
                  task.is_completed ? "priority-done" : ""
                }`}
              >
                {task.title}
              </span>
            </label>
          ))
        )}
      </div>

      {error && <p className="priority-error">{error}</p>}
    </section>
  );
}

export default TodaysPriorities;
