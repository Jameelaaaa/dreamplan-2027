// import { Target, CheckCircle2 } from "lucide-react";
// import "./DailyProgress.css";

// function DailyProgress({ completed, total }) {
//   const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

//   return (
//     <section className="progress-card">
//       <div className="progress-heading">
//         <div>
//           <span className="card-subtitle">YOUR DAILY GOALS</span>
//           <h3>Daily Progress</h3>
//         </div>

//         <div className="progress-icon">
//           <Target size={20} />
//         </div>
//       </div>

//       <div className="progress-number">
//         <h2>{percentage}%</h2>
//         <span>Completed</span>
//       </div>

//       <div className="progress-track">
//         <div
//           className="progress-fill"
//           style={{ width: `${percentage}%` }}
//         ></div>
//       </div>

//       <div className="progress-footer">
//         <CheckCircle2 size={15} />
//         <span>
//           {completed} of {total} tasks completed
//         </span>
//       </div>
//     </section>
//   );
// }

// export default DailyProgress;

import { Target, CheckCircle2 } from "lucide-react";
import "./DailyProgress.css";

function DailyProgress({ completed, total }) {
  // Avoid dividing by zero when there are no tasks today
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  // Friendly message for an empty day
  const summary =
    total === 0
      ? "No tasks for today yet"
      : `${completed} of ${total} ${total === 1 ? "task" : "tasks"} completed`;

  return (
    <section className="progress-card">
      <div className="progress-heading">
        <div>
          <span className="card-subtitle">YOUR DAILY GOALS</span>
          <h3>Daily Progress</h3>
        </div>

        <div className="progress-icon">
          <Target size={20} />
        </div>
      </div>

      <div className="progress-number">
        <h2>{percentage}%</h2>
        <span>Completed</span>
      </div>

      {/* The aria values let screen readers announce the progress */}
      <div
        className="progress-track"
        role="progressbar"
        aria-label="Daily progress"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="progress-fill" style={{ width: `${percentage}%` }} />
      </div>

      <div className="progress-footer">
        <CheckCircle2 size={15} />
        <span>{summary}</span>
      </div>
    </section>
  );
}

export default DailyProgress;
