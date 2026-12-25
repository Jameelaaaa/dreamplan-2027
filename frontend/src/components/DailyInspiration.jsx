import { useState } from "react";
import {
  Pencil,
  Save,
  X,
  Sparkle,
  Heart,
  Laugh,
  Smile,
  Annoyed,
  Frown,
} from "lucide-react";
import { getCurrentUserId } from "../api/auth";
import "../component-styling/DailyInspiration.css";

const OLD_KEY = "dreamplan-inspirations";

const MOODS = [
  {
    id: "happy",
    Icon: Laugh,
    color: "#e0913a",
    label: "Happy",
    message: "Yay! Keep smiling today.",
  },
  {
    id: "calm",
    Icon: Smile,
    color: "#4f9a72",
    label: "Calm",
    message: "Lovely. Enjoy this peaceful moment.",
  },
  {
    id: "sad",
    Icon: Frown,
    color: "#5b7fc7",
    label: "Sad",
    message: "It's okay. Be gentle with yourself.",
  },
  {
    id: "tired",
    Icon: Annoyed,
    color: "#8a5fc0",
    label: "Tired",
    message: "Take a little break, you deserve it.",
  },
];

// Get today's date in YYYY-MM-DD format
function getToday() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Har user ke thoughts alag key mein
function getStorageKey() {
  return `${OLD_KEY}-${getCurrentUserId() || "guest"}`;
}

function readEntries() {
  try {
    const key = getStorageKey();

    // Purane saved thoughts ek baar current user ki key mein le aayein
    const old = localStorage.getItem(OLD_KEY);

    if (old && !localStorage.getItem(key)) {
      localStorage.setItem(key, old);
      localStorage.removeItem(OLD_KEY);
    }

    return JSON.parse(localStorage.getItem(key) || "{}");
  } catch {
    return {};
  }
}

function DailyInspiration() {
  const [today] = useState(getToday);

  // Load today's inspiration when component initializes
  const [inspiration, setInspiration] = useState(
    () => readEntries()[today] || "",
  );

  const [input, setInput] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  // Aaj ka mood, har user ke liye alag
  const moodKey = `dreamplan-mood-${getCurrentUserId() || "guest"}-${today}`;

  const [moodId, setMoodId] = useState(() => {
    try {
      return localStorage.getItem(moodKey) || "";
    } catch {
      return "";
    }
  });

  const selectedMood = MOODS.find((mood) => mood.id === moodId);

  const chooseMood = (id) => {
    setMoodId(id);

    try {
      localStorage.setItem(moodKey, id);
    } catch (error) {
      console.error("Unable to save mood:", error);
    }
  };

  const handleSave = () => {
    const trimmedInput = input.trim();

    if (!trimmedInput) return;

    // Save karte waqt ki date (raat 12 ke baad bhi sahi)
    const date = getToday();

    try {
      const savedEntries = readEntries();

      savedEntries[date] = trimmedInput;

      localStorage.setItem(getStorageKey(), JSON.stringify(savedEntries));

      setInspiration(trimmedInput);
      setIsEditing(false);
    } catch (error) {
      console.error("Unable to save inspiration:", error);
    }
  };

  const handleEdit = () => {
    setInput(inspiration);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  return (
    <section className="inspiration-card">
      <div className="inspiration-heading">
        <div>
          <span className="card-subtitle">A LITTLE REMINDER FOR YOU</span>
          <h3>Daily Inspiration</h3>
        </div>
      </div>

      {/* Flower Decoration */}
      <div className="inspiration-decoration" aria-hidden="true">
        <div className="flower-design">
          <span className="flower-petal petal-top"></span>
          <span className="flower-petal petal-right"></span>
          <span className="flower-petal petal-bottom-right"></span>
          <span className="flower-petal petal-bottom-left"></span>
          <span className="flower-petal petal-left"></span>
          <span className="flower-center"></span>
        </div>

        <Sparkle className="flower-sparkle sparkle-one" />
        <Sparkle className="flower-sparkle sparkle-two" />
        <Heart className="flower-heart" />
      </div>

      {isEditing ? (
        <div className="inspiration-editor">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Write a thought that inspires you today..."
            aria-label="Today's thought"
            maxLength={300}
            autoFocus
          />

          <div className="inspiration-actions">
            <button
              type="button"
              className="inspiration-save"
              onClick={handleSave}
              disabled={!input.trim()}
            >
              <Save size={15} />
              Save
            </button>

            <button
              type="button"
              className="inspiration-cancel"
              onClick={handleCancel}
            >
              <X size={15} />
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="inspiration-content">
          {inspiration ? (
            <p className="inspiration-thought">“{inspiration}”</p>
          ) : (
            <p className="inspiration-empty">
              Every day is a new beginning. Believe in yourself, keep growing,
              and make today meaningful.
            </p>
          )}

          <button
            type="button"
            className="inspiration-edit"
            onClick={handleEdit}
          >
            <Pencil size={14} />
            {inspiration ? "Edit Thought" : "Write Your Thought"}
          </button>
        </div>
      )}

      <div className="inspiration-mood">
        <h4>How are you feeling today?</h4>

        <div className="mood-options">
          {MOODS.map((mood) => (
            <button
              type="button"
              key={mood.id}
              className={`mood-button ${moodId === mood.id ? "selected" : ""}`}
              onClick={() => chooseMood(mood.id)}
              aria-pressed={moodId === mood.id}
            >
              <mood.Icon size={24} color={mood.color} aria-hidden="true" />
              {mood.label}
            </button>
          ))}
        </div>

        <p className="mood-message" aria-live="polite">
          {selectedMood
            ? selectedMood.message
            : "Tap an icon to pick your mood."}
        </p>
      </div>
    </section>
  );
}

export default DailyInspiration;
