// import { useEffect, useState } from "react";

// import {
//   NotebookPen,
//   Save,
//   CheckCircle2,
//   Plus,
//   Pencil,
//   Trash2,
//   X,
//   CalendarDays,
//   ChevronLeft,
//   ChevronRight,
// } from "lucide-react";

// import {
//   getQuickNotes,
//   createQuickNote,
//   updateQuickNote,
//   deleteQuickNote,
// } from "../api/quickNotes";

// import "./QuickNotes.css";

// // =========================
// // GET CURRENT MONTH
// // =========================

// function getCurrentMonth() {
//   const today = new Date();

//   const year = today.getFullYear();
//   const month = String(today.getMonth() + 1).padStart(2, "0");

//   return `${year}-${month}`;
// }

// // =========================
// // FORMAT MONTH
// // =========================

// function formatMonth(monthString) {
//   if (!monthString) return "";

//   const [year, month] = monthString.split("-");

//   const date = new Date(Number(year), Number(month) - 1, 1);

//   return date.toLocaleDateString("en-IN", {
//     month: "long",
//     year: "numeric",
//   });
// }

// // =========================
// // CHANGE MONTH
// // =========================

// function changeMonth(monthString, amount) {
//   const [year, month] = monthString.split("-").map(Number);

//   const date = new Date(year, month - 1 + amount, 1);

//   const newYear = date.getFullYear();
//   const newMonth = String(date.getMonth() + 1).padStart(2, "0");

//   return `${newYear}-${newMonth}`;
// }

// // =========================
// // GET MONTH KEY
// // =========================

// function getMonthKey(dateValue) {
//   if (!dateValue) return "";

//   const date = new Date(dateValue);

//   if (Number.isNaN(date.getTime())) return "";

//   const year = date.getFullYear();
//   const month = String(date.getMonth() + 1).padStart(2, "0");

//   return `${year}-${month}`;
// }

// // =========================
// // FORMAT DATE AND TIME
// // =========================

// function formatDateTime(dateValue) {
//   if (!dateValue) return "";

//   const date = new Date(dateValue);

//   if (Number.isNaN(date.getTime())) return "";

//   return date.toLocaleString("en-IN", {
//     day: "numeric",
//     month: "short",
//     year: "numeric",
//     hour: "2-digit",
//     minute: "2-digit",
//   });
// }

// // =========================
// // QUICK NOTES COMPONENT
// // =========================

// function QuickNotes() {
//   // =========================
//   // STATES
//   // =========================

//   const [notes, setNotes] = useState([]);

//   const [title, setTitle] = useState("");
//   const [content, setContent] = useState("");

//   const [editingId, setEditingId] = useState(null);

//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [saved, setSaved] = useState(false);

//   const [error, setError] = useState("");

//   const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());

//   // =========================
//   // FETCH QUICK NOTES
//   // =========================

//   useEffect(() => {
//     let active = true;

//     async function fetchNotes() {
//       try {
//         setLoading(true);
//         setError("");

//         const response = await getQuickNotes();

//         if (active) {
//           setNotes(Array.isArray(response.data) ? response.data : []);
//         }
//       } catch (err) {
//         if (active) {
//           setError(
//             err.response?.data?.detail ||
//               "Unable to load your notes. Please try again.",
//           );
//         }
//       } finally {
//         if (active) {
//           setLoading(false);
//         }
//       }
//     }

//     fetchNotes();

//     return () => {
//       active = false;
//     };
//   }, []);

//   // =========================
//   // RESET FORM
//   // =========================

//   function resetForm() {
//     setTitle("");
//     setContent("");
//     setEditingId(null);
//     setError("");
//     setSaved(false);
//   }

//   // =========================
//   // SAVE / UPDATE NOTE
//   // =========================

//   async function handleSave(e) {
//     e.preventDefault();

//     if (!title.trim() || !content.trim()) {
//       setError("Please enter both title and note content.");
//       return;
//     }

//     try {
//       setSaving(true);
//       setError("");
//       setSaved(false);

//       const noteData = {
//         title: title.trim(),
//         content: content.trim(),
//       };

//       let response;

//       if (editingId) {
//         response = await updateQuickNote(editingId, noteData);

//         setNotes((previousNotes) =>
//           previousNotes.map((note) =>
//             note.id === editingId ? response.data : note,
//           ),
//         );
//       } else {
//         response = await createQuickNote(noteData);

//         setNotes((previousNotes) => [response.data, ...previousNotes]);
//       }

//       // Show the month containing the saved note
//       const savedMonth = getMonthKey(
//         response.data.created_at || response.data.updated_at,
//       );

//       if (savedMonth) {
//         setSelectedMonth(savedMonth);
//       }

//       resetForm();
//       setSaved(true);

//       setTimeout(() => {
//         setSaved(false);
//       }, 2500);
//     } catch (err) {
//       setError(
//         err.response?.data?.detail || "Unable to save note. Please try again.",
//       );
//     } finally {
//       setSaving(false);
//     }
//   }

//   // =========================
//   // EDIT NOTE
//   // =========================

//   function handleEdit(note) {
//     setTitle(note.title || "");
//     setContent(note.content || "");
//     setEditingId(note.id);

//     const noteMonth = getMonthKey(note.created_at || note.updated_at);

//     if (noteMonth) {
//       setSelectedMonth(noteMonth);
//     }

//     setError("");
//     setSaved(false);

//     window.scrollTo({
//       top: 0,
//       behavior: "smooth",
//     });
//   }

//   // =========================
//   // DELETE NOTE
//   // =========================

//   async function handleDelete(noteId) {
//     const confirmed = window.confirm(
//       "Are you sure you want to delete this note?",
//     );

//     if (!confirmed) return;

//     try {
//       setError("");

//       await deleteQuickNote(noteId);

//       setNotes((previousNotes) =>
//         previousNotes.filter((note) => note.id !== noteId),
//       );

//       if (editingId === noteId) {
//         resetForm();
//       }
//     } catch (err) {
//       setError(
//         err.response?.data?.detail ||
//           "Unable to delete note. Please try again.",
//       );
//     }
//   }

//   // =========================
//   // MONTH NAVIGATION
//   // =========================

//   function handlePreviousMonth() {
//     setSelectedMonth((previousMonth) => changeMonth(previousMonth, -1));
//   }

//   function handleNextMonth() {
//     setSelectedMonth((previousMonth) => changeMonth(previousMonth, 1));
//   }

//   function handleMonthChange(e) {
//     setSelectedMonth(e.target.value);
//   }

//   function handleThisMonth() {
//     setSelectedMonth(getCurrentMonth());
//   }

//   // =========================
//   // FILTER MONTH NOTES
//   // =========================

//   const monthlyNotes = notes
//     .filter((note) => {
//       const noteDate = note.created_at || note.updated_at;

//       return getMonthKey(noteDate) === selectedMonth;
//     })
//     .sort((a, b) => {
//       const dateA = new Date(a.created_at || a.updated_at).getTime();

//       const dateB = new Date(b.created_at || b.updated_at).getTime();

//       return dateB - dateA;
//     });

//   const totalNotes = monthlyNotes.length;

//   // =========================
//   // RENDER NOTE
//   // =========================

//   function renderNote(note) {
//     return (
//       <div className="quick-note-item" key={note.id}>
//         <div className="quick-note-content">
//           <h4>{note.title}</h4>

//           <p>{note.content}</p>

//           <div className="quick-note-date">
//             <CalendarDays size={13} />

//             <span>{formatDateTime(note.created_at || note.updated_at)}</span>
//           </div>
//         </div>

//         <div className="quick-note-actions">
//           <button
//             type="button"
//             title="Edit note"
//             onClick={() => handleEdit(note)}
//           >
//             <Pencil size={15} />
//           </button>

//           <button
//             type="button"
//             title="Delete note"
//             onClick={() => handleDelete(note.id)}
//           >
//             <Trash2 size={15} />
//           </button>
//         </div>
//       </div>
//     );
//   }

//   // =========================
//   // JSX
//   // =========================

//   return (
//     <main className="main-content quick-notes-page">
//       {/* PAGE HEADING */}

//       <div className="quick-notes-title-section">
//         <h1 className="quick-notes-title">Quick Notes</h1>

//         <p className="quick-notes-subtitle">
//           Capture your thoughts, ideas and important reminders.
//         </p>
//       </div>

//       {/* ADD NOTE FORM */}

//       <section className="quick-notes-form-card">
//         <div className="quick-notes-section-heading">
//           <NotebookPen size={21} />

//           <div>
//             <h3>{editingId ? "Edit Your Note" : "Create a New Note"}</h3>

//             <p>Write down anything you want to remember.</p>
//           </div>
//         </div>

//         <form className="quick-notes-form" onSubmit={handleSave}>
//           <div className="quick-notes-form-group">
//             <label htmlFor="quick-note-title">Note Title</label>

//             <input
//               id="quick-note-title"
//               type="text"
//               placeholder="Enter your note title..."
//               value={title}
//               onChange={(e) => setTitle(e.target.value)}
//               maxLength={150}
//             />
//           </div>

//           <div className="quick-notes-form-group">
//             <label htmlFor="quick-note-content">Your Note</label>

//             <textarea
//               id="quick-note-content"
//               placeholder="Write your thoughts here..."
//               value={content}
//               onChange={(e) => setContent(e.target.value)}
//             />
//           </div>

//           {error && <div className="quick-notes-error">{error}</div>}

//           <div className="quick-notes-form-actions">
//             <button
//               type="submit"
//               className="quick-notes-save-button"
//               disabled={saving}
//             >
//               {saving ? (
//                 <>
//                   <Save size={16} />
//                   Saving...
//                 </>
//               ) : (
//                 <>
//                   {editingId ? <Save size={16} /> : <Plus size={16} />}

//                   {editingId ? "Update Note" : "Save Note"}
//                 </>
//               )}
//             </button>

//             {editingId && (
//               <button
//                 type="button"
//                 className="quick-notes-cancel-button"
//                 onClick={resetForm}
//               >
//                 <X size={16} />
//                 Cancel
//               </button>
//             )}

//             {saved && (
//               <span className="quick-notes-saved-message">
//                 <CheckCircle2 size={16} />
//                 Note saved successfully!
//               </span>
//             )}
//           </div>
//         </form>
//       </section>

//       {/* NOTES HISTORY */}

//       <section className="quick-notes-history">
//         <div className="quick-notes-history-heading">
//           <div className="quick-notes-history-title">
//             <CalendarDays size={21} />

//             <h3>My Notes History</h3>
//           </div>
//         </div>

//         {/* MONTH NAVIGATION */}

//         <div className="quick-notes-month-navigation">
//           <button
//             type="button"
//             onClick={handlePreviousMonth}
//             title="Previous month"
//           >
//             <ChevronLeft size={18} />
//           </button>

//           <input
//             type="month"
//             value={selectedMonth}
//             onChange={handleMonthChange}
//             aria-label="Select notes month"
//           />

//           <button type="button" onClick={handleNextMonth} title="Next month">
//             <ChevronRight size={18} />
//           </button>

//           <button
//             type="button"
//             className="quick-notes-today-button"
//             onClick={handleThisMonth}
//           >
//             This Month
//           </button>
//         </div>

//         {/* MONTH INFORMATION */}

//         <div className="quick-notes-history-heading">
//           <div>
//             <h3 className="quick-notes-history-month">
//               {formatMonth(selectedMonth)}
//             </h3>

//             <p className="quick-notes-history-count">
//               {totalNotes} {totalNotes === 1 ? "note" : "notes"}
//             </p>
//           </div>
//         </div>

//         {/* LOADING */}

//         {loading ? (
//           <div
//             className="quick-notes-loader-container"
//             role="status"
//             aria-label="Loading notes"
//           >
//             <span className="quick-notes-loader"></span>
//           </div>
//         ) : (
//           <>
//             {/* EMPTY STATE */}

//             {totalNotes === 0 ? (
//               <div className="quick-notes-empty">
//                 <NotebookPen size={30} />

//                 <h4>No notes found</h4>

//                 <p>
//                   You haven't created any notes for {formatMonth(selectedMonth)}
//                   .
//                 </p>
//               </div>
//             ) : (
//               /* NOTES LIST */

//               <div className="quick-notes-list">
//                 {monthlyNotes.map((note) => renderNote(note))}
//               </div>
//             )}
//           </>
//         )}
//       </section>
//     </main>
//   );
// }

// export default QuickNotes;

import { useState } from "react";

import {
  NotebookPen,
  Save,
  Plus,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import {
  getQuickNotes,
  createQuickNote,
  updateQuickNote,
  deleteQuickNote,
} from "../api/quickNotes";

import { useCachedFetch } from "../hooks/useCachedFetch";
import CustomAlert from "../components/CustomAlert";

import "./QuickNotes.css";

// =========================
// FETCH QUICK NOTES
// =========================

async function fetchQuickNotes() {
  const response = await getQuickNotes();

  return Array.isArray(response.data) ? response.data : [];
}

const initialNotes = [];

// =========================
// GET CURRENT MONTH
// =========================

function getCurrentMonth() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");

  return `${year}-${month}`;
}

// =========================
// FORMAT MONTH
// =========================

function formatMonth(monthString) {
  if (!monthString) return "";

  const [year, month] = monthString.split("-");

  const date = new Date(Number(year), Number(month) - 1, 1);

  return date.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

// =========================
// CHANGE MONTH
// =========================

function changeMonth(monthString, amount) {
  const [year, month] = monthString.split("-").map(Number);

  const date = new Date(year, month - 1 + amount, 1);

  const newYear = date.getFullYear();
  const newMonth = String(date.getMonth() + 1).padStart(2, "0");

  return `${newYear}-${newMonth}`;
}

// =========================
// GET MONTH KEY
// =========================

function getMonthKey(dateValue) {
  if (!dateValue) return "";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");

  return `${year}-${month}`;
}

// =========================
// FORMAT DATE AND TIME
// =========================

function formatDateTime(dateValue) {
  if (!dateValue) return "";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// =========================
// QUICK NOTES COMPONENT
// =========================

function QuickNotes() {
  // =========================
  // CACHED NOTES
  // =========================

  const {
    data: notes,
    setData: setNotes,
    loading,
    error: loadError,
  } = useCachedFetch("quick-notes", fetchQuickNotes, initialNotes);

  // =========================
  // STATES
  // =========================

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const [editingId, setEditingId] = useState(null);

  const [saving, setSaving] = useState(false);

  const [alert, setAlert] = useState(null);

  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());

  // =========================
  // CUSTOM ALERT
  // =========================

  function showAlert(type, message, titleText, extra = {}) {
    setAlert({
      type,
      title: titleText,
      message,
      ...extra,
    });
  }

  function closeAlert() {
    setAlert(null);
  }

  // =========================
  // RESET FORM
  // =========================

  function resetForm() {
    setTitle("");
    setContent("");
    setEditingId(null);
  }

  // =========================
  // SAVE / UPDATE NOTE
  // =========================

  async function handleSave(e) {
    e.preventDefault();

    if (!title.trim() || !content.trim()) {
      showAlert(
        "warning",
        "Please enter both title and note content.",
        "Missing Information",
      );
      return;
    }

    try {
      setSaving(true);

      const noteData = {
        title: title.trim(),
        content: content.trim(),
      };

      let response;

      if (editingId) {
        response = await updateQuickNote(editingId, noteData);

        setNotes((previousNotes) =>
          previousNotes.map((note) =>
            note.id === editingId ? response.data : note,
          ),
        );
      } else {
        response = await createQuickNote(noteData);

        setNotes((previousNotes) => [response.data, ...previousNotes]);
      }

      // Show the month containing the saved note

      const savedMonth = getMonthKey(
        response.data.created_at || response.data.updated_at,
      );

      if (savedMonth) {
        setSelectedMonth(savedMonth);
      }

      const wasEditing = Boolean(editingId);

      resetForm();

      showAlert(
        "success",
        wasEditing
          ? "Your note has been updated successfully."
          : "Your note has been saved successfully.",
        wasEditing ? "Note Updated" : "Note Saved",
      );
    } catch (err) {
      showAlert(
        "error",
        err.response?.data?.detail || "Unable to save note. Please try again.",
        "Save Failed",
      );
    } finally {
      setSaving(false);
    }
  }

  // =========================
  // EDIT NOTE
  // =========================

  function handleEdit(note) {
    setTitle(note.title || "");
    setContent(note.content || "");
    setEditingId(note.id);

    const noteMonth = getMonthKey(note.created_at || note.updated_at);

    if (noteMonth) {
      setSelectedMonth(noteMonth);
    }

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // =========================
  // DELETE NOTE
  // =========================

  function handleDelete(noteId) {
    setAlert({
      type: "confirm",
      title: "Delete Note?",
      message: "Are you sure you want to delete this note?",
      onConfirm: () => confirmDelete(noteId),
    });
  }

  async function confirmDelete(noteId) {
    closeAlert();

    try {
      await deleteQuickNote(noteId);

      setNotes((previousNotes) =>
        previousNotes.filter((note) => note.id !== noteId),
      );

      if (editingId === noteId) {
        resetForm();
      }

      showAlert(
        "success",
        "Your note has been deleted successfully.",
        "Note Deleted",
      );
    } catch (err) {
      showAlert(
        "error",
        err.response?.data?.detail ||
          "Unable to delete note. Please try again.",
        "Delete Failed",
      );
    }
  }

  // =========================
  // MONTH NAVIGATION
  // =========================

  function handlePreviousMonth() {
    setSelectedMonth((previousMonth) => changeMonth(previousMonth, -1));
  }

  function handleNextMonth() {
    setSelectedMonth((previousMonth) => changeMonth(previousMonth, 1));
  }

  function handleMonthChange(e) {
    setSelectedMonth(e.target.value);
  }

  function handleThisMonth() {
    setSelectedMonth(getCurrentMonth());
  }

  // =========================
  // FILTER MONTH NOTES
  // =========================

  const monthlyNotes = notes
    .filter((note) => {
      const noteDate = note.created_at || note.updated_at;

      return getMonthKey(noteDate) === selectedMonth;
    })
    .sort((a, b) => {
      const dateA = new Date(a.created_at || a.updated_at).getTime();

      const dateB = new Date(b.created_at || b.updated_at).getTime();

      return dateB - dateA;
    });

  const totalNotes = monthlyNotes.length;

  // =========================
  // RENDER NOTE
  // =========================

  function renderNote(note) {
    return (
      <div className="quick-note-item" key={note.id}>
        <div className="quick-note-content">
          <h4>{note.title}</h4>

          <p>{note.content}</p>

          <div className="quick-note-date">
            <CalendarDays size={13} />

            <span>{formatDateTime(note.created_at || note.updated_at)}</span>
          </div>
        </div>

        <div className="quick-note-actions">
          <button
            type="button"
            title="Edit note"
            onClick={() => handleEdit(note)}
          >
            <Pencil size={15} />
          </button>

          <button
            type="button"
            title="Delete note"
            onClick={() => handleDelete(note.id)}
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    );
  }

  // =========================
  // JSX
  // =========================

  return (
    <main className="main-content quick-notes-page">
      {/* PAGE HEADING */}

      <div className="quick-notes-title-section">
        <h1 className="quick-notes-title">Quick Notes</h1>

        <p className="quick-notes-subtitle">
          Capture your thoughts, ideas and important reminders.
        </p>
      </div>

      {/* ADD NOTE FORM */}

      <section className="quick-notes-form-card">
        <div className="quick-notes-section-heading">
          <NotebookPen size={21} />

          <div>
            <h3>{editingId ? "Edit Your Note" : "Create a New Note"}</h3>

            <p>Write down anything you want to remember.</p>
          </div>
        </div>

        <form className="quick-notes-form" onSubmit={handleSave}>
          <div className="quick-notes-form-group">
            <label htmlFor="quick-note-title">Note Title</label>

            <input
              id="quick-note-title"
              type="text"
              placeholder="Enter your note title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={150}
            />
          </div>

          <div className="quick-notes-form-group">
            <label htmlFor="quick-note-content">Your Note</label>

            <textarea
              id="quick-note-content"
              placeholder="Write your thoughts here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>

          {loadError && <div className="quick-notes-error">{loadError}</div>}

          <div className="quick-notes-form-actions">
            <button
              type="submit"
              className="quick-notes-save-button"
              disabled={saving}
            >
              {saving ? (
                <>
                  <Save size={16} />
                  Saving...
                </>
              ) : (
                <>
                  {editingId ? <Save size={16} /> : <Plus size={16} />}

                  {editingId ? "Update Note" : "Save Note"}
                </>
              )}
            </button>

            {editingId && (
              <button
                type="button"
                className="quick-notes-cancel-button"
                onClick={resetForm}
              >
                <X size={16} />
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {/* NOTES HISTORY */}

      <section className="quick-notes-history">
        <div className="quick-notes-history-heading">
          <div className="quick-notes-history-title">
            <CalendarDays size={21} />

            <h3>My Notes History</h3>
          </div>
        </div>

        {/* MONTH NAVIGATION */}

        <div className="quick-notes-month-navigation">
          <button
            type="button"
            onClick={handlePreviousMonth}
            title="Previous month"
          >
            <ChevronLeft size={18} />
          </button>

          <input
            type="month"
            value={selectedMonth}
            onChange={handleMonthChange}
            aria-label="Select notes month"
          />

          <button type="button" onClick={handleNextMonth} title="Next month">
            <ChevronRight size={18} />
          </button>

          <button
            type="button"
            className="quick-notes-today-button"
            onClick={handleThisMonth}
          >
            This Month
          </button>
        </div>

        {/* MONTH INFORMATION */}

        <div className="quick-notes-history-heading">
          <div>
            <h3 className="quick-notes-history-month">
              {formatMonth(selectedMonth)}
            </h3>

            <p className="quick-notes-history-count">
              {totalNotes} {totalNotes === 1 ? "note" : "notes"}
            </p>
          </div>
        </div>

        {/* LOADING */}

        {loading && notes.length === 0 ? (
          <div
            className="quick-notes-loader-container"
            role="status"
            aria-label="Loading notes"
          >
            <span className="quick-notes-loader"></span>
          </div>
        ) : (
          <>
            {/* EMPTY STATE */}

            {totalNotes === 0 ? (
              <div className="quick-notes-empty">
                <NotebookPen size={30} />

                <h4>No notes found</h4>

                <p>
                  You haven't created any notes for {formatMonth(selectedMonth)}
                  .
                </p>
              </div>
            ) : (
              /* NOTES LIST */

              <div className="quick-notes-list">
                {monthlyNotes.map((note) => renderNote(note))}
              </div>
            )}
          </>
        )}
      </section>

      {/* CUSTOM ALERT */}

      {alert && (
        <CustomAlert
          type={alert.type}
          title={alert.title}
          message={alert.message}
          onClose={closeAlert}
          onCancel={closeAlert}
          onConfirm={alert.onConfirm}
        />
      )}
    </main>
  );
}

export default QuickNotes;
