import { NotebookPen, Plus, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { getQuickNotes } from "../api/quickNotes";
import { useCachedFetch } from "../hooks/useCachedFetch";

import "../component-styling/QuickNotesPreview.css";

// Fetch the full list, the same shape that prefetchData.js saves
const fetchNotes = () =>
  getQuickNotes().then((response) =>
    Array.isArray(response.data) ? response.data : [],
  );

function QuickNotesPreview() {
  const navigate = useNavigate();

  // Same key as the prefetch, so the notes show without a loader
  const { data, loading, error } = useCachedFetch("quick-notes", fetchNotes);

  // Only the first three notes are shown on the dashboard
  const notes = data.slice(0, 3);

  function openQuickNotes() {
    navigate("/quick-notes");
  }

  return (
    <section className="quick-notes-card quick-notes-preview">
      <div className="quick-notes-heading">
        <div>
          <span className="card-subtitle">YOUR LITTLE SPACE</span>
          <h3>Quick Notes</h3>
        </div>

        <div className="quick-notes-icon">
          <NotebookPen size={20} />
        </div>
      </div>

      {loading ? (
        <div
          className="quick-notes-loader-container"
          role="status"
          aria-label="Loading notes"
        >
          <span className="quick-notes-loader"></span>
        </div>
      ) : error ? (
        <p className="quick-notes-error">{error}</p>
      ) : notes.length === 0 ? (
        <div className="quick-notes-empty">
          <NotebookPen size={24} />
          <p>No notes yet.</p>
          <span>Start writing your thoughts and ideas!</span>
        </div>
      ) : (
        <div className="quick-notes-list">
          {notes.map((note) => (
            <div className="quick-note-item" key={note.id}>
              <h4>{note.title}</h4>
              {/* CSS cuts long text after three lines */}
              <p>{note.content}</p>
            </div>
          ))}
        </div>
      )}

      <div className="quick-notes-footer">
        <button
          type="button"
          className="save-note-button"
          onClick={openQuickNotes}
        >
          <Plus size={15} />
          Add Note
        </button>

        <button
          type="button"
          className="cancel-note-button"
          onClick={openQuickNotes}
        >
          View All Notes
          <ArrowRight size={14} />
        </button>
      </div>
    </section>
  );
}

export default QuickNotesPreview;
