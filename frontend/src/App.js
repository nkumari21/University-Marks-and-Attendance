// frontend\src\App.js

// App.js
import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import StudentMarks from "./pages/StudentMarks";
import ApplyCorrection from "./pages/ApplyCorrection";
import TeacherUpload from "./pages/TeacherUpload";
import TeacherCorrections from "./pages/TeacherCorrections";
import TeacherAttendance from "./pages/TeacherAttendance";
import StudentAttendance from "./pages/StudentAttendance";
import TeacherViewAttendance from "./pages/TeacherViewAttendance";


function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/student/marks" element={<StudentMarks />} />
      <Route path="/student/correction" element={<ApplyCorrection />} />

      <Route path="/teacher/attendance" element={<TeacherAttendance />} />
      <Route path="/student/attendance" element={<StudentAttendance />} />

      <Route path="/teacher/upload" element={<TeacherUpload />} />
      <Route path="/teacher/corrections" element={<TeacherCorrections />} />

      <Route path="/teacher/attendance" element={<TeacherAttendance />} />

      <Route path="/student/attendance" element={<StudentAttendance />} />
      <Route path="/teacher/view-attendance" element={<TeacherViewAttendance />} /> {/* NEW ROUTE */}

    </Routes>
  );
}

export default App;
