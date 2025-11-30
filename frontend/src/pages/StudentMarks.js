// src/pages/StudentMarks.js - SIMPLE RECTANGULAR CARDS
import { useEffect, useState } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";

export default function StudentMarks() {
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchMarks();
  }, []);

  const fetchMarks = async () => {
    try {
      setLoading(true);
      const res = await api.get("/student/marks");
      setMarks(res.data);
    } catch (err) {
      alert(err.response?.data?.message || "Error fetching marks");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p>Loading your marks...</p>
      </div>
    );
  }
   const goToAttendance = () => {
    navigate("/student/attendance");
  };

  return (
    <div style={styles.container}>

      <div style={styles.header}>
        <h1 style={styles.title}>Your Marks</h1>
        <button 
          onClick={goToAttendance}
          style={styles.attendanceButton}
        >
          📅 View Attendance
        </button>
      </div>
      
      {/* Simple Header */}
      

      {/* Simple Cards */}
      <div style={styles.content}>
        {marks.length === 0 ? (
          <div style={styles.emptyState}>
            <p>No marks available yet.</p>
          </div>
        ) : (
          <div style={styles.cardsContainer}>
            {marks.map((m) => (
              <div key={m._id} style={styles.card}>
                {/* Subject and Marks */}
                <div style={styles.cardMain}>
                  <div style={styles.subjectSection}>
                    <h3 style={styles.subject}>{m.subject}</h3>
                    <div style={styles.marks}>{m.marks}%</div>
                  </div>

                  {/* Status */}
                  <div style={styles.status}>
                    Status: <span style={m.marks >= 40 ? styles.pass : styles.fail}>
                      {m.marks >= 40 ? 'Pass' : 'Fail'}
                    </span>
                  </div>
                </div>

                {/* Action Button */}
                <div style={styles.actions}>
                  <button
                    onClick={() => navigate("/student/correction", { state: m })}
                    style={styles.correctionButton}
                  >
                    Apply for Correction
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Simple Styles
const styles = {
  container: {
    padding: '20px',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    backgroundColor: '#f5f5f5',
    minHeight: '100vh'
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    backgroundColor: '#f5f5f5'
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid #ddd',
    borderTop: '4px solid #007bff',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    marginBottom: '20px'
  },
  header: {
    marginBottom: '30px',
    textAlign: 'center'
  },
  title: {
    fontSize: '2rem',
    color: '#333',
    margin: 0
  },
  content: {
    maxWidth: '800px',
    margin: '0 auto'
  },
  emptyState: {
    textAlign: 'center',
    padding: '40px',
    color: '#666',
    backgroundColor: 'white',
    borderRadius: '8px',
    border: '1px solid #ddd'
  },
  cardsContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px'
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '20px',
    border: '1px solid #ddd',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
  },
  cardMain: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '15px'
  },
  subjectSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px'
  },
  subject: {
    fontSize: '1.2rem',
    color: '#333',
    margin: 0,
    fontWeight: '500'
  },
  marks: {
    fontSize: '1.5rem',
    color: '#007bff',
    fontWeight: 'bold'
  },
  status: {
    color: '#666',
    fontSize: '1rem'
  },
  pass: {
    color: '#28a745',
    fontWeight: '500'
  },
  fail: {
    color: '#dc3545',
    fontWeight: '500'
  },
  actions: {
    textAlign: 'right'
  },
  correctionButton: {
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.9rem'
  }
};

// Add CSS animation
const styleSheet = document.styleSheets[0];
const keyframes = `
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
`;
styleSheet.insertRule(keyframes, styleSheet.cssRules.length);