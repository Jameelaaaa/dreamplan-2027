// // import { useEffect, useState } from "react";

// // import { NotebookPen, Plus, ArrowRight } from "lucide-react";

// // import { useNavigate } from "react-router-dom";

// // import { getQuickNotes } from "../api/quickNotes";

// // import "./QuickNotes.css";
// // import "./QuickNotesPreview.css";

// // function QuickNotesPreview() {
// //   const [notes, setNotes] = useState([]);
// //   const [loading, setLoading] = useState(true);
// //   const [error, setError] = useState("");

// //   const navigate = useNavigate();

// //   // =========================
// //   // FETCH LATEST QUICK NOTES
// //   // =========================

// //   useEffect(() => {
// //     async function fetchNotes() {
// //       try {
// //         setLoading(true);
// //         setError("");

// //         const response = await getQuickNotes();

// //         setNotes(response.data.slice(0, 3));
// //       } catch (err) {
// //         console.error("Unable to load quick notes:", err);

// //         setError("Unable to load your notes.");
// //       } finally {
// //         setLoading(false);
// //       }
// //     }

// //     fetchNotes();
// //   }, []);

// //   // =========================
// //   // OPEN QUICK NOTES PAGE
// //   // =========================

// //   function openQuickNotes() {
// //     navigate("/quick-notes");
// //   }

// //   // =========================
// //   // UI
// //   // =========================

// //   return (
// //     <section className="quick-notes-card quick-notes-preview">
// //       {/* HEADING */}

// //       <div className="quick-notes-heading">
// //         <div>
// //           <span className="card-subtitle">YOUR LITTLE SPACE</span>

// //           <h3>Quick Notes</h3>
// //         </div>

// //         <div className="quick-notes-icon">
// //           <NotebookPen size={20} />
// //         </div>
// //       </div>

// //       {/* NOTES PREVIEW */}

// //       {loading ? (
// //         <div
// //           className="quick-notes-loader-container"
// //           role="status"
// //           aria-label="Loading notes"
// //         >
// //           <span className="quick-notes-loader"></span>
// //         </div>
// //       ) : error ? (
// //         <p className="quick-notes-error">{error}</p>
// //       ) : notes.length === 0 ? (
// //         <div className="quick-notes-empty">
// //           <NotebookPen size={24} />

// //           <p>No notes yet.</p>

// //           <span>Start writing your thoughts and ideas!</span>
// //         </div>
// //       ) : (
// //         <div className="quick-notes-list">
// //           {notes.map((note) => (
// //             <div className="quick-note-item" key={note.id}>
// //               <h4>{note.title}</h4>

// //               <p>
// //                 {note.content.length > 100
// //                   ? `${note.content.slice(0, 100)}...`
// //                   : note.content}
// //               </p>
// //             </div>
// //           ))}
// //         </div>
// //       )}

// //       {/* FOOTER BUTTONS */}

// //       <div className="quick-notes-footer">
// //         <button
// //           type="button"
// //           className="save-note-button"
// //           onClick={openQuickNotes}
// //         >
// //           <Plus size={15} />
// //           Add Note
// //         </button>

// //         <button
// //           type="button"
// //           className="cancel-note-button"
// //           onClick={openQuickNotes}
// //         >
// //           View All Notes
// //           <ArrowRight size={14} />
// //         </button>
// //       </div>
// //     </section>
// //   );
// // }

// // export default QuickNotesPreview;

// import { NotebookPen, Plus, ArrowRight } from "lucide-react";

// import { useNavigate } from "react-router-dom";

// import { getQuickNotes } from "../api/quickNotes";
// import { useCachedFetch } from "../hooks/useCachedFetch";

// import "./QuickNotes.css";
// import "./QuickNotesPreview.css";

// const fetchLatestNotes = () =>
//   getQuickNotes().then((response) => response.data.slice(0, 3));

// function QuickNotesPreview() {
//   const navigate = useNavigate();

//   const {
//     data: notes,
//     loading,
//     error,
//   } = useCachedFetch("quick-notes-preview", fetchLatestNotes);

//   // =========================
//   // OPEN QUICK NOTES PAGE
//   // =========================

//   function openQuickNotes() {
//     navigate("/quick-notes");
//   }

//   // =========================
//   // UI
//   // =========================

//   return (
//     <section className="quick-notes-card quick-notes-preview">
//       {/* HEADING */}

//       <div className="quick-notes-heading">
//         <div>
//           <span className="card-subtitle">YOUR LITTLE SPACE</span>

//           <h3>Quick Notes</h3>
//         </div>

//         <div className="quick-notes-icon">
//           <NotebookPen size={20} />
//         </div>
//       </div>

//       {/* NOTES PREVIEW */}

//       {loading ? (
//         <div
//           className="quick-notes-loader-container"
//           role="status"
//           aria-label="Loading notes"
//         >
//           <span className="quick-notes-loader"></span>
//         </div>
//       ) : error ? (
//         <p className="quick-notes-error">{error}</p>
//       ) : notes.length === 0 ? (
//         <div className="quick-notes-empty">
//           <NotebookPen size={24} />

//           <p>No notes yet.</p>

//           <span>Start writing your thoughts and ideas!</span>
//         </div>
//       ) : (
//         <div className="quick-notes-list">
//           {notes.map((note) => (
//             <div className="quick-note-item" key={note.id}>
//               <h4>{note.title}</h4>

//               <p>
//                 {note.content.length > 100
//                   ? `${note.content.slice(0, 100)}...`
//                   : note.content}
//               </p>
//             </div>
//           ))}
//         </div>
//       )}

//       {/* FOOTER BUTTONS */}

//       <div className="quick-notes-footer">
//         <button
//           type="button"
//           className="save-note-button"
//           onClick={openQuickNotes}
//         >
//           <Plus size={15} />
//           Add Note
//         </button>

//         <button
//           type="button"
//           className="cancel-note-button"
//           onClick={openQuickNotes}
//         >
//           View All Notes
//           <ArrowRight size={14} />
//         </button>
//       </div>
//     </section>
//   );
// }

// export default QuickNotesPreview;

import { NotebookPen, Plus, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { getQuickNotes } from "../api/quickNotes";
import { useCachedFetch } from "../hooks/useCachedFetch";

import "./QuickNotesPreview.css";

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
