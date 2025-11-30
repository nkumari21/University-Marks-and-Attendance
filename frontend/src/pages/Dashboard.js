// frontend\src\pages\Dashboard.js

import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const role = localStorage.getItem("role");
  const navigate = useNavigate();

  return (
    <div style={{ padding: 40 }}>
      <h2>Dashboard</h2>

      {/* Student Section */}
      {role === "student" && (
        <>
          <button onClick={() => navigate("/student/marks")}>
            📄 View Marks
          </button>

          <br /><br />

          <button onClick={() => navigate("/student/attendance")}>
            📅 View Attendance
          </button>
        </>
      )}

      {/* Teacher Section */}
      {role === "teacher" && (
        <>
          <button onClick={() => navigate("/teacher/upload")}>
            ⬆️ Upload Marks
          </button>

          <br /><br />

          <button onClick={() => navigate("/teacher/attendance")}>
            📝 Mark Attendance
          </button>
        </>
      )}
    </div>
  );
}
