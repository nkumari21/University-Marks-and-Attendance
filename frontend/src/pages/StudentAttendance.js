// frontend\src\pages\StudentAttendance.js
import { useState, useEffect } from "react";
import api from "../api";

export default function StudentAttendance() {
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState({});
  const [subjects, setSubjects] = useState([]);
  const [filters, setFilters] = useState({
    subject: 'all',
    startDate: '',
    endDate: ''
  });
  const [loading, setLoading] = useState(false);

  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.subject !== 'all') params.append('subject', filters.subject);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);

      const res = await api.get(`/student/attendance?${params}`);
      setRecords(res.data.attendance);
      setSummary(res.data.summary);
      setSubjects(res.data.filterOptions?.subjects || []);
    } catch (err) {
      console.error("Attendance fetch error:", err);
      alert("Error fetching attendance");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, [filters]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      subject: 'all',
      startDate: '',
      endDate: ''
    });
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Your Attendance</h2>

      {/* Summary Card */}
      {summary.totalRecords > 0 && (
        <div style={styles.summaryCard}>
          <h3>Attendance Summary</h3>
          <div style={styles.summaryGrid}>
            <div style={styles.summaryItem}>
              <span style={styles.summaryLabel}>Total Classes:</span>
              <span style={styles.summaryValue}>{summary.totalRecords}</span>
            </div>
            <div style={styles.summaryItem}>
              <span style={styles.summaryLabel}>Present:</span>
              <span style={{...styles.summaryValue, color: 'green'}}>{summary.presentCount}</span>
            </div>
            <div style={styles.summaryItem}>
              <span style={styles.summaryLabel}>Absent:</span>
              <span style={{...styles.summaryValue, color: 'red'}}>{summary.absentCount}</span>
            </div>
            <div style={styles.summaryItem}>
              <span style={styles.summaryLabel}>Percentage:</span>
              <span style={styles.summaryValue}>{summary.presentPercentage}%</span>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div style={styles.filterContainer}>
        <h4>Filters</h4>
        <div style={styles.filterGrid}>
          <div>
            <label>Subject: </label>
            <select 
              value={filters.subject}
              onChange={(e) => handleFilterChange('subject', e.target.value)}
              style={styles.select}
            >
              <option value="all">All Subjects</option>
              {subjects.map(subject => (
                <option key={subject} value={subject}>{subject}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label>From: </label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => handleFilterChange('startDate', e.target.value)}
              style={styles.input}
            />
          </div>
          
          <div>
            <label>To: </label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => handleFilterChange('endDate', e.target.value)}
              style={styles.input}
            />
          </div>
          
          <button onClick={clearFilters} style={styles.clearButton}>
            Clear Filters
          </button>
        </div>
      </div>

      {/* Attendance Records */}
      {loading ? (
        <p>Loading attendance records...</p>
      ) : records.length === 0 ? (
        <p style={styles.noRecords}>No attendance records available.</p>
      ) : (
        <div style={styles.list}>
          {records.map((r) => (
            <div key={r._id} style={styles.card}>
              <div style={styles.cardHeader}>
                <strong>{r.subject}</strong>
                <span style={{
                  ...styles.status,
                  color: r.status === "present" ? "green" : "red",
                  background: r.status === "present" ? "#e6ffe6" : "#ffe6e6"
                }}>
                  {r.status.toUpperCase()}
                </span>
              </div>
              <div style={styles.cardBody}>
                <div>
                  <strong>Date:</strong> {new Date(r.date).toLocaleDateString()}
                </div>
                <div>
                  <strong>Marked by:</strong> {r.markedBy?.name || 'Teacher'}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    padding: "20px",
    fontFamily: "Segoe UI, sans-serif",
    maxWidth: "1000px",
    margin: "0 auto"
  },
  heading: {
    fontSize: "28px",
    marginBottom: "20px",
    color: "#333",
    textAlign: "center"
  },
  summaryCard: {
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    color: "white",
    padding: "20px",
    borderRadius: "12px",
    marginBottom: "25px",
    boxShadow: "0 4px 15px rgba(0,0,0,0.1)"
  },
  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
    gap: "15px",
    marginTop: "15px"
  },
  summaryItem: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "10px",
    background: "rgba(255,255,255,0.2)",
    borderRadius: "8px"
  },
  summaryLabel: {
    fontSize: "14px",
    opacity: "0.9",
    marginBottom: "5px"
  },
  summaryValue: {
    fontSize: "20px",
    fontWeight: "bold"
  },
  filterContainer: {
    background: "#f8f9fa",
    padding: "20px",
    borderRadius: "10px",
    marginBottom: "25px",
    border: "1px solid #e0e0e0"
  },
  filterGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "15px",
    alignItems: "end"
  },
  select: {
    padding: "8px 12px",
    borderRadius: "6px",
    border: "1px solid #ddd",
    marginLeft: "8px",
    width: "150px"
  },
  input: {
    padding: "8px 12px",
    borderRadius: "6px",
    border: "1px solid #ddd",
    marginLeft: "8px"
  },
  clearButton: {
    padding: "8px 16px",
    background: "#6c757d",
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer"
  },
  list: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
    gap: "15px"
  },
  card: {
    padding: "20px",
    background: "white",
    borderRadius: "10px",
    border: "1px solid #e0e0e0",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
    transition: "transform 0.2s ease"
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "15px",
    paddingBottom: "10px",
    borderBottom: "1px solid #f0f0f0"
  },
  cardBody: {
    display: "flex",
    flexDirection: "column",
    gap: "8px"
  },
  status: {
    padding: "4px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "bold"
  },
  noRecords: {
    textAlign: "center",
    color: "#666",
    fontSize: "16px",
    padding: "40px"
  }
};