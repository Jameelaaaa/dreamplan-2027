// import { useState, useEffect } from "react";

// import {
//   Image,
//   Plus,
//   Trash2,
//   Sparkles,
//   Target,
//   Upload,
//   CalendarDays,
//   Clock,
// } from "lucide-react";

// import {
//   getVisions,
//   createVision,
//   deleteVision as deleteVisionAPI,
// } from "../api/vision";

// import "./VisionBoardPage.css";

// // =========================
// // DATE AND MONTH HELPERS
// // =========================

// function getMonthKey(dateValue) {
//   if (!dateValue) return null;

//   const date = new Date(dateValue);

//   if (Number.isNaN(date.getTime())) return null;

//   const year = date.getFullYear();
//   const month = String(date.getMonth() + 1).padStart(2, "0");

//   return `${year}-${month}`;
// }

// function formatMonth(monthKey) {
//   const [year, month] = monthKey.split("-").map(Number);

//   return new Date(year, month - 1, 1).toLocaleDateString("en-IN", {
//     month: "long",
//     year: "numeric",
//   });
// }

// function formatDate(dateValue) {
//   if (!dateValue) return "Date not available";

//   const date = new Date(dateValue);

//   if (Number.isNaN(date.getTime())) return "Date not available";

//   return date.toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   });
// }

// function formatTime(dateValue) {
//   if (!dateValue) return "";

//   const date = new Date(dateValue);

//   if (Number.isNaN(date.getTime())) return "";

//   return date.toLocaleTimeString("en-IN", {
//     hour: "2-digit",
//     minute: "2-digit",
//   });
// }

// // =========================
// // CONVERT IMAGE TO BASE64
// // =========================

// function convertImageToBase64(file) {
//   return new Promise((resolve, reject) => {
//     const reader = new FileReader();

//     reader.readAsDataURL(file);

//     reader.onload = () => {
//       const result = reader.result;

//       if (typeof result !== "string") {
//         reject(new Error("Could not process image."));
//         return;
//       }

//       const base64Data = result.split(",")[1];

//       resolve(base64Data);
//     };

//     reader.onerror = () => {
//       reject(new Error("Could not read image."));
//     };
//   });
// }

// // =========================
// // NORMALIZE BACKEND DATA
// // =========================

// function normalizeVision(vision) {
//   return {
//     id: vision.id,
//     title: vision.title,
//     description: vision.description || "",
//     imageData: vision.image_data || null,
//     imageContentType: vision.image_content_type || null,
//     createdAt: vision.created_at || vision.createdAt || null,
//   };
// }

// // =========================
// // DISPLAY UPLOADED IMAGE
// // =========================

// function VisionImage({ vision }) {
//   const imageUrl =
//     vision.imageData && vision.imageContentType
//       ? `data:${vision.imageContentType};base64,${vision.imageData}`
//       : "";

//   if (!imageUrl) {
//     return (
//       <div className="vision-image-placeholder">
//         <Image size={28} />
//       </div>
//     );
//   }

//   return <img src={imageUrl} alt={vision.title} className="vision-image" />;
// }

// // =========================
// // DREAM CARD
// // =========================

// function VisionCard({ vision, onDelete }) {
//   return (
//     <div className="vision-card">
//       <VisionImage vision={vision} />

//       <div className="vision-card-content">
//         <div className="vision-card-top">
//           <h4>{vision.title}</h4>

//           <button
//             className="vision-delete-button"
//             onClick={() => onDelete(vision.id)}
//             aria-label="Delete dream"
//             title="Delete dream"
//           >
//             <Trash2 size={15} />
//           </button>
//         </div>

//         <p>{vision.description || "A dream worth working for."}</p>

//         <div className="vision-card-datetime">
//           <span>
//             <CalendarDays size={13} />
//             {formatDate(vision.createdAt)}
//           </span>

//           {vision.createdAt && (
//             <span>
//               <Clock size={13} />
//               {formatTime(vision.createdAt)}
//             </span>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

// // =========================
// // MAIN VISION BOARD PAGE
// // =========================

// function VisionBoardPage() {
//   const currentMonth = getMonthKey(new Date());

//   const [visions, setVisions] = useState([]);

//   const [title, setTitle] = useState("");
//   const [description, setDescription] = useState("");
//   const [imageFile, setImageFile] = useState(null);

//   const [message, setMessage] = useState("");
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);

//   // Previous month is not selected initially
//   const [selectedMonth, setSelectedMonth] = useState(null);

//   // =========================
//   // LOAD SAVED DREAMS
//   // =========================

//   useEffect(() => {
//     let isMounted = true;

//     async function loadVisions() {
//       try {
//         const savedVisions = await getVisions();

//         if (isMounted) {
//           setVisions(savedVisions.map(normalizeVision));
//         }
//       } catch (error) {
//         console.error("Could not load vision board:", error);

//         if (isMounted) {
//           setMessage(error.message || "Unable to load your saved dreams.");
//         }
//       } finally {
//         if (isMounted) {
//           setLoading(false);
//         }
//       }
//     }

//     loadVisions();

//     return () => {
//       isMounted = false;
//     };
//   }, []);

//   // =========================
//   // MONTH FILTERING
//   // =========================

//   const datedVisions = visions.filter((vision) => vision.createdAt);

//   // Current month entries only
//   const currentMonthVisions = datedVisions
//     .filter((vision) => getMonthKey(vision.createdAt) === currentMonth)
//     .sort(
//       (a, b) =>
//         new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
//     );

//   // Previous months only (never current or future months)
//   const previousMonths = [
//     ...new Set(
//       datedVisions
//         .map((vision) => getMonthKey(vision.createdAt))
//         .filter((month) => month && month < currentMonth),
//     ),
//   ].sort((a, b) => b.localeCompare(a));

//   // Keep selected month only if it exists in previous months
//   const activePreviousMonth = previousMonths.includes(selectedMonth)
//     ? selectedMonth
//     : null;

//   // Selected previous month entries only
//   const filteredPreviousVisions = activePreviousMonth
//     ? datedVisions
//         .filter(
//           (vision) =>
//             getMonthKey(vision.createdAt) === activePreviousMonth &&
//             getMonthKey(vision.createdAt) < currentMonth,
//         )
//         .sort(
//           (a, b) =>
//             new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
//         )
//     : [];

//   // Entries without a date
//   const undatedVisions = visions.filter((vision) => !vision.createdAt);

//   // =========================
//   // SELECT IMAGE
//   // =========================

//   function handleImageChange(e) {
//     const file = e.target.files[0];

//     if (!file) return;

//     if (!file.type.startsWith("image/")) {
//       setMessage("Please select a valid image file.");
//       e.target.value = "";
//       return;
//     }

//     if (file.size > 5 * 1024 * 1024) {
//       setMessage("Please choose an image smaller than 5 MB.");
//       e.target.value = "";
//       return;
//     }

//     setImageFile(file);
//     setMessage("");
//   }

//   // =========================
//   // ADD DREAM
//   // =========================

//   async function addVision() {
//     if (!title.trim()) {
//       setMessage("Please enter a dream or goal title.");
//       return;
//     }

//     if (saving) return;

//     setSaving(true);
//     setMessage("");

//     try {
//       let imageData = null;

//       if (imageFile) {
//         imageData = await convertImageToBase64(imageFile);
//       }

//       const visionData = {
//         title: title.trim(),
//         description: description.trim(),
//         image_data: imageData,
//         image_content_type: imageFile ? imageFile.type : null,
//       };

//       const savedVision = await createVision(visionData);

//       const normalizedVision = normalizeVision(savedVision);

//       setVisions((previous) => [normalizedVision, ...previous]);

//       setTitle("");
//       setDescription("");
//       setImageFile(null);

//       // Do not automatically open any previous month
//       setSelectedMonth(null);

//       setMessage("Your dream has been added!");

//       const fileInput = document.getElementById("vision-photo");

//       if (fileInput) {
//         fileInput.value = "";
//       }
//     } catch (error) {
//       console.error("Could not save vision:", error);

//       setMessage(
//         error.message || "Could not save your dream. Please try again.",
//       );
//     } finally {
//       setSaving(false);
//     }
//   }

//   // =========================
//   // DELETE DREAM
//   // =========================

//   async function deleteVision(id) {
//     try {
//       await deleteVisionAPI(id);

//       setVisions((previous) => previous.filter((vision) => vision.id !== id));

//       setMessage("Dream deleted successfully.");
//     } catch (error) {
//       console.error("Could not delete vision:", error);

//       setMessage(error.message || "Could not delete this dream.");
//     }
//   }

//   // =========================
//   // RENDER PAGE
//   // =========================

//   return (
//     <main className="main-content vision-page">
//       {/* PAGE HEADING */}

//       <div className="vision-title">
//         <span className="card-subtitle">DREAM IT. PLAN IT. LIVE IT.</span>

//         <h1>My Vision Board</h1>

//         <p>A little reminder of everything you're working towards.</p>
//       </div>

//       {/* ADD DREAM FORM */}

//       <section className="vision-form-card">
//         <div className="vision-heading">
//           <Sparkles size={20} />

//           <div>
//             <h3>Add Your Dream</h3>
//             <p>Turn your thoughts into something you can see.</p>
//           </div>
//         </div>

//         <label className="vision-label">Dream or Goal</label>

//         <input
//           className="vision-input"
//           type="text"
//           placeholder="Example: Travel to Paris"
//           value={title}
//           onChange={(e) => setTitle(e.target.value)}
//         />

//         <label className="vision-label">Description</label>

//         <textarea
//           className="vision-textarea"
//           placeholder="Write a little about this dream..."
//           value={description}
//           onChange={(e) => setDescription(e.target.value)}
//         />

//         <label className="vision-label">Upload Your Photo</label>

//         <label className="vision-upload-label" htmlFor="vision-photo">
//           <Upload size={16} />
//           Choose Photo
//         </label>

//         <input
//           id="vision-photo"
//           className="vision-file-input"
//           type="file"
//           accept="image/*"
//           onChange={handleImageChange}
//         />

//         {imageFile && (
//           <p className="vision-file-name">Selected: {imageFile.name}</p>
//         )}

//         <p className="vision-upload-hint">
//           Choose an image from your computer. Maximum size: 5 MB.
//         </p>

//         <button
//           className="vision-add-button"
//           onClick={addVision}
//           disabled={saving}
//         >
//           <Plus size={16} />
//           {saving ? "Saving..." : "Add to My Vision Board"}
//         </button>

//         {message && (
//           <p className="vision-message" role="status">
//             {message}
//           </p>
//         )}
//       </section>

//       {/* CURRENT MONTH DREAMS */}

//       <section className="vision-gallery-section">
//         <div className="vision-gallery-heading">
//           <Target size={19} />

//           <h3>My Dreams & Goals - {formatMonth(currentMonth)}</h3>
//         </div>

//         {loading ? (
//           <div className="page-loader-wrapper">
//             <span className="page-loader"></span>
//           </div>
//         ) : currentMonthVisions.length === 0 ? (
//           <div className="vision-empty">
//             <Image size={28} />
//             <p>No dreams added this month yet.</p>
//           </div>
//         ) : (
//           <div className="vision-grid">
//             {currentMonthVisions.map((vision) => (
//               <VisionCard
//                 key={vision.id}
//                 vision={vision}
//                 onDelete={deleteVision}
//               />
//             ))}
//           </div>
//         )}
//       </section>

//       {/* PREVIOUS ENTRIES */}

//       <section className="vision-previous-section">
//         <div className="vision-previous-heading">
//           <div>
//             <h3>My Previous Entries</h3>
//             <p>Select a month to view your older dreams and goals.</p>
//           </div>
//         </div>

//         {loading ? (
//           <div className="page-loader-wrapper">
//             <span className="page-loader"></span>
//           </div>
//         ) : previousMonths.length === 0 ? (
//           <div className="vision-empty">
//             <CalendarDays size={28} />
//             <p>Your previous monthly entries will appear here.</p>
//           </div>
//         ) : (
//           <>
//             {/* MONTH BUTTONS */}

//             <div className="vision-month-buttons">
//               {previousMonths.map((month) => {
//                 const count = datedVisions.filter(
//                   (vision) => getMonthKey(vision.createdAt) === month,
//                 ).length;

//                 return (
//                   <button
//                     key={month}
//                     className={`vision-month-button ${
//                       activePreviousMonth === month ? "active" : ""
//                     }`}
//                     onClick={() => setSelectedMonth(month)}
//                   >
//                     <CalendarDays size={14} />

//                     <span>{formatMonth(month)}</span>

//                     <span className="vision-month-count">{count}</span>
//                   </button>
//                 );
//               })}
//             </div>

//             {/* SELECTED MONTH RESULTS */}

//             <div className="vision-previous-results">
//               {!activePreviousMonth ? (
//                 <div className="vision-empty">
//                   <CalendarDays size={28} />
//                   <p>Select a month to see your previous entries.</p>
//                 </div>
//               ) : (
//                 <>
//                   <h4>{formatMonth(activePreviousMonth)}</h4>

//                   {filteredPreviousVisions.length === 0 ? (
//                     <div className="vision-empty">
//                       No dreams found for this month.
//                     </div>
//                   ) : (
//                     <div className="vision-grid">
//                       {filteredPreviousVisions.map((vision) => (
//                         <VisionCard
//                           key={vision.id}
//                           vision={vision}
//                           onDelete={deleteVision}
//                         />
//                       ))}
//                     </div>
//                   )}
//                 </>
//               )}
//             </div>
//           </>
//         )}
//       </section>

//       {/* OLDER DREAMS WITHOUT DATES */}

//       {!loading && undatedVisions.length > 0 && (
//         <section className="vision-undated-section">
//           <div className="vision-gallery-heading">
//             <CalendarDays size={19} />

//             <h3>Older Dreams - Date Not Available</h3>
//           </div>

//           <div className="vision-grid">
//             {undatedVisions.map((vision) => (
//               <VisionCard
//                 key={vision.id}
//                 vision={vision}
//                 onDelete={deleteVision}
//               />
//             ))}
//           </div>
//         </section>
//       )}
//     </main>
//   );
// }

// export default VisionBoardPage;

import { useState } from "react";

import {
  Image,
  Plus,
  Trash2,
  Sparkles,
  Target,
  Upload,
  CalendarDays,
  Clock,
} from "lucide-react";

import {
  getVisions,
  createVision,
  deleteVision as deleteVisionAPI,
} from "../api/vision";

import { useCachedFetch } from "../hooks/useCachedFetch";
import CustomAlert from "../components/CustomAlert";

import "./VisionBoardPage.css";

// =========================
// DATE AND MONTH HELPERS
// =========================

function getMonthKey(dateValue) {
  if (!dateValue) return null;

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return null;

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");

  return `${year}-${month}`;
}

function formatMonth(monthKey) {
  const [year, month] = monthKey.split("-").map(Number);

  return new Date(year, month - 1, 1).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

function formatDate(dateValue) {
  if (!dateValue) return "Date not available";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "Date not available";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(dateValue) {
  if (!dateValue) return "";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// =========================
// CONVERT IMAGE TO BASE64
// =========================

function convertImageToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.readAsDataURL(file);

    reader.onload = () => {
      const result = reader.result;

      if (typeof result !== "string") {
        reject(new Error("Could not process image."));
        return;
      }

      const base64Data = result.split(",")[1];

      resolve(base64Data);
    };

    reader.onerror = () => {
      reject(new Error("Could not read image."));
    };
  });
}

// =========================
// NORMALIZE BACKEND DATA
// =========================

function normalizeVision(vision) {
  return {
    id: vision.id,
    title: vision.title,
    description: vision.description || "",
    imageData: vision.image_data || null,
    imageContentType: vision.image_content_type || null,
    createdAt: vision.created_at || vision.createdAt || null,
  };
}

// =========================
// FETCH VISIONS
// =========================

async function fetchVisions() {
  const savedVisions = await getVisions();

  return savedVisions.map(normalizeVision);
}

// =========================
// DISPLAY UPLOADED IMAGE
// =========================

function VisionImage({ vision }) {
  const imageUrl =
    vision.imageData && vision.imageContentType
      ? `data:${vision.imageContentType};base64,${vision.imageData}`
      : "";

  if (!imageUrl) {
    return (
      <div className="vision-image-placeholder">
        <Image size={28} />
      </div>
    );
  }

  return <img src={imageUrl} alt={vision.title} className="vision-image" />;
}

// =========================
// DREAM CARD
// =========================

function VisionCard({ vision, onDelete }) {
  return (
    <div className="vision-card">
      <VisionImage vision={vision} />

      <div className="vision-card-content">
        <div className="vision-card-top">
          <h4>{vision.title}</h4>

          <button
            className="vision-delete-button"
            onClick={() => onDelete(vision.id)}
            aria-label="Delete dream"
            title="Delete dream"
          >
            <Trash2 size={15} />
          </button>
        </div>

        <p>{vision.description || "A dream worth working for."}</p>

        <div className="vision-card-datetime">
          <span>
            <CalendarDays size={13} />
            {formatDate(vision.createdAt)}
          </span>

          {vision.createdAt && (
            <span>
              <Clock size={13} />
              {formatTime(vision.createdAt)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// =========================
// MAIN VISION BOARD PAGE
// =========================

function VisionBoardPage() {
  const currentMonth = getMonthKey(new Date());

  const {
    data: visions,
    setData: setVisions,
    loading,
    error: visionsLoadError,
  } = useCachedFetch("visions", fetchVisions, []);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState(null);

  const [alert, setAlert] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Previous month is not selected initially
  const [selectedMonth, setSelectedMonth] = useState(null);

  // =========================
  // CUSTOM ALERT HELPERS
  // =========================

  function showAlert(type, message, titleText, extra = {}) {
    setAlert({
      type,
      message,
      title: titleText,
      ...extra,
    });
  }

  function closeAlert() {
    setAlert(null);
  }

  // =========================
  // MONTH FILTERING
  // =========================

  const datedVisions = visions.filter((vision) => vision.createdAt);

  // Current month entries only
  const currentMonthVisions = datedVisions
    .filter((vision) => getMonthKey(vision.createdAt) === currentMonth)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

  // Previous months only
  const previousMonths = [
    ...new Set(
      datedVisions
        .map((vision) => getMonthKey(vision.createdAt))
        .filter((month) => month && month < currentMonth),
    ),
  ].sort((a, b) => b.localeCompare(a));

  // Keep selected month only if it exists
  const activePreviousMonth = previousMonths.includes(selectedMonth)
    ? selectedMonth
    : null;

  // Selected previous month entries only
  const filteredPreviousVisions = activePreviousMonth
    ? datedVisions
        .filter(
          (vision) =>
            getMonthKey(vision.createdAt) === activePreviousMonth &&
            getMonthKey(vision.createdAt) < currentMonth,
        )
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
    : [];

  // Entries without a date
  const undatedVisions = visions.filter((vision) => !vision.createdAt);

  // =========================
  // SELECT IMAGE
  // =========================

  function handleImageChange(e) {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showAlert("warning", "Please select a valid image file.", "Invalid File");

      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showAlert(
        "warning",
        "Please choose an image smaller than 5 MB.",
        "Image Too Large",
      );

      e.target.value = "";
      return;
    }

    setImageFile(file);
    closeAlert();
  }

  // =========================
  // ADD DREAM
  // =========================

  async function addVision() {
    if (!title.trim()) {
      showAlert(
        "warning",
        "Please enter a dream or goal title.",
        "Title Required",
      );

      return;
    }

    if (saving) return;

    setSaving(true);
    closeAlert();

    try {
      let imageData = null;

      if (imageFile) {
        imageData = await convertImageToBase64(imageFile);
      }

      const visionData = {
        title: title.trim(),
        description: description.trim(),
        image_data: imageData,
        image_content_type: imageFile ? imageFile.type : null,
      };

      const savedVision = await createVision(visionData);

      const normalizedVision = normalizeVision(savedVision);

      // Update cache directly without showing loader
      setVisions((previous) => [normalizedVision, ...previous]);

      setTitle("");
      setDescription("");
      setImageFile(null);

      // Do not automatically open any previous month
      setSelectedMonth(null);

      showAlert(
        "success",
        "Your dream has been added to your Vision Board.",
        "Dream Added Successfully",
      );

      const fileInput = document.getElementById("vision-photo");

      if (fileInput) {
        fileInput.value = "";
      }
    } catch (error) {
      console.error("Could not save vision:", error);

      showAlert(
        "error",
        error.message || "Could not save your dream. Please try again.",
        "Unable to Add Dream",
      );
    } finally {
      setSaving(false);
    }
  }

  // =========================
  // DELETE DREAM
  // =========================

  function deleteVision(id) {
    if (deleting) return;

    setAlert({
      type: "confirm",
      title: "Delete Dream?",
      message:
        "Are you sure you want to delete this dream from your Vision Board?",
      onConfirm: () => confirmDeleteVision(id),
    });
  }

  // =========================
  // CONFIRM DELETE DREAM
  // =========================

  async function confirmDeleteVision(id) {
    if (deleting) return;

    closeAlert();
    setDeleting(true);

    try {
      await deleteVisionAPI(id);

      // Update cache directly without showing loader
      setVisions((previous) => previous.filter((vision) => vision.id !== id));

      showAlert(
        "success",
        "Your dream has been deleted successfully.",
        "Dream Deleted",
      );
    } catch (error) {
      console.error("Could not delete vision:", error);

      showAlert(
        "error",
        error.message || "Could not delete this dream. Please try again.",
        "Unable to Delete Dream",
      );
    } finally {
      setDeleting(false);
    }
  }

  // =========================
  // RENDER PAGE
  // =========================

  return (
    <main className="main-content vision-page">
      {/* PAGE HEADING */}

      <div className="vision-title">
        <span className="card-subtitle">DREAM IT. PLAN IT. LIVE IT.</span>

        <h1>My Vision Board</h1>

        <p>A little reminder of everything you're working towards.</p>
      </div>

      {/* ADD DREAM FORM */}

      <section className="vision-form-card">
        <div className="vision-heading">
          <Sparkles size={20} />

          <div>
            <h3>Add Your Dream</h3>
            <p>Turn your thoughts into something you can see.</p>
          </div>
        </div>

        <label className="vision-label">Dream or Goal</label>

        <input
          className="vision-input"
          type="text"
          placeholder="Example: Travel to Paris"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <label className="vision-label">Description</label>

        <textarea
          className="vision-textarea"
          placeholder="Write a little about this dream..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <label className="vision-label">Upload Your Photo</label>

        <label className="vision-upload-label" htmlFor="vision-photo">
          <Upload size={16} />
          Choose Photo
        </label>

        <input
          id="vision-photo"
          className="vision-file-input"
          type="file"
          accept="image/*"
          onChange={handleImageChange}
        />

        {imageFile && (
          <p className="vision-file-name">Selected: {imageFile.name}</p>
        )}

        <p className="vision-upload-hint">
          Choose an image from your computer. Maximum size: 5 MB.
        </p>

        <button
          className="vision-add-button"
          onClick={addVision}
          disabled={saving}
        >
          <Plus size={16} />
          {saving ? "Saving..." : "Add to My Vision Board"}
        </button>
      </section>

      {/* CURRENT MONTH DREAMS */}

      <section className="vision-gallery-section">
        <div className="vision-gallery-heading">
          <Target size={19} />

          <h3>My Dreams & Goals - {formatMonth(currentMonth)}</h3>
        </div>

        {loading && visions.length === 0 ? (
          <div className="page-loader-wrapper">
            <span className="page-loader"></span>
          </div>
        ) : currentMonthVisions.length === 0 ? (
          <div className="vision-empty">
            <Image size={28} />
            <p>No dreams added this month yet.</p>
          </div>
        ) : (
          <div className="vision-grid">
            {currentMonthVisions.map((vision) => (
              <VisionCard
                key={vision.id}
                vision={vision}
                onDelete={deleteVision}
              />
            ))}
          </div>
        )}
      </section>

      {/* PREVIOUS ENTRIES */}

      <section className="vision-previous-section">
        <div className="vision-previous-heading">
          <div>
            <h3>My Previous Entries</h3>
            <p>Select a month to view your older dreams and goals.</p>
          </div>
        </div>

        {loading && visions.length === 0 ? (
          <div className="page-loader-wrapper">
            <span className="page-loader"></span>
          </div>
        ) : previousMonths.length === 0 ? (
          <div className="vision-empty">
            <CalendarDays size={28} />
            <p>Your previous monthly entries will appear here.</p>
          </div>
        ) : (
          <>
            {/* MONTH BUTTONS */}

            <div className="vision-month-buttons">
              {previousMonths.map((month) => {
                const count = datedVisions.filter(
                  (vision) => getMonthKey(vision.createdAt) === month,
                ).length;

                return (
                  <button
                    key={month}
                    className={`vision-month-button ${
                      activePreviousMonth === month ? "active" : ""
                    }`}
                    onClick={() => setSelectedMonth(month)}
                  >
                    <CalendarDays size={14} />

                    <span>{formatMonth(month)}</span>

                    <span className="vision-month-count">{count}</span>
                  </button>
                );
              })}
            </div>

            {/* SELECTED MONTH RESULTS */}

            <div className="vision-previous-results">
              {!activePreviousMonth ? (
                <div className="vision-empty">
                  <CalendarDays size={28} />
                  <p>Select a month to see your previous entries.</p>
                </div>
              ) : (
                <>
                  <h4>{formatMonth(activePreviousMonth)}</h4>

                  {filteredPreviousVisions.length === 0 ? (
                    <div className="vision-empty">
                      No dreams found for this month.
                    </div>
                  ) : (
                    <div className="vision-grid">
                      {filteredPreviousVisions.map((vision) => (
                        <VisionCard
                          key={vision.id}
                          vision={vision}
                          onDelete={deleteVision}
                        />
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </>
        )}
      </section>

      {/* OLDER DREAMS WITHOUT DATES */}

      {!loading && undatedVisions.length > 0 && (
        <section className="vision-undated-section">
          <div className="vision-gallery-heading">
            <CalendarDays size={19} />

            <h3>Older Dreams - Date Not Available</h3>
          </div>

          <div className="vision-grid">
            {undatedVisions.map((vision) => (
              <VisionCard
                key={vision.id}
                vision={vision}
                onDelete={deleteVision}
              />
            ))}
          </div>
        </section>
      )}

      {/* LOAD ERROR */}

      {visionsLoadError && visions.length === 0 && (
        <p className="vision-message" role="alert">
          Unable to load your saved dreams. Please refresh the page.
        </p>
      )}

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

export default VisionBoardPage;
