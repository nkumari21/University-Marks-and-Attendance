// frontend\src\pages\TeacherAttendance.js

import { useState } from "react";
import api from "../api";

export default function TeacherAttendance() {
  const [form, setForm] = useState({
    email: "",
    subject: "",
    date: "",
    status: "present",
  });

  const submit = async () => {
    if (!form.email || !form.subject || !form.date) {
      return alert("Please fill all details");
    }

    try {
      await api.post("/teacher/attendance", {
        studentEmail: form.email,
        subject: form.subject,
        date: form.date,
        status: form.status
      });

      alert("Attendance marked successfully!");
      setForm({ email: "", subject: "", date: "", status: "present" });
    } catch (err) {
      alert(err.response?.data?.message || "Error marking attendance");
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Mark Attendance</h2>

      <input
        placeholder="Student Email"
        style={styles.input}
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
      />

      <input
        placeholder="Subject"
        style={styles.input}
        value={form.subject}
        onChange={(e) => setForm({ ...form, subject: e.target.value })}
      />

      <input
        type="date"
        style={styles.input}
        value={form.date}
        onChange={(e) => setForm({ ...form, date: e.target.value })}
      />

      <select
        style={styles.input}
        value={form.status}
        onChange={(e) => setForm({ ...form, status: e.target.value })}
      >
        <option value="present">Present</option>
        <option value="absent">Absent</option>
      </select>

      <button style={styles.button} onClick={submit}>
        Mark Attendance
      </button>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "400px",
    margin: "40px auto",
    padding: "20px",
    background: "white",
    borderRadius: "10px",
    boxShadow: "0 0 10px rgba(0,0,0,0.1)",
    fontFamily: "Segoe UI"
  },
  title: {
    textAlign: "center",
    marginBottom: "20px"
  },
  input: {
    width: "100%",
    padding: "10px",
    marginBottom: "15px",
    borderRadius: "6px",
    border: "1px solid #ccc"
  },
  button: {
    width: "100%",
    padding: "12px",
    background: "#4CAF50",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600"
  }
};
