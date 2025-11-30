// src/pages/TeacherCorrections.js - COMPACT VERSION
import { useEffect, useState } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";

export default function TeacherCorrections() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchCorrections = async () => {
    try {
      setLoading(true);
      const res = await api.get("/teacher/corrections");
      setList(res.data);
    } catch (err) {
      console.error("Error:", err);
      alert(err.response?.data?.message || "Error fetching correction requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCorrections();
  }, []);

  const resolveCorrection = async (id, action) => {
    if (!window.confirm(`Are you sure you want to ${action} this request?`)) {
      return;
    }

    try {
      await api.put(`/teacher/corrections/${id}`, { action });
      alert(`✅ Request ${action}d successfully!`);
      fetchCorrections();
    } catch (err) {
      alert(err.response?.data?.message || "Error updating request");
    }
  };

  const goToUpload = () => {
    navigate("/teacher/upload");
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p>Loading correction requests...</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Compact Header */}
      <div style={styles.header}>
        <div style={styles.headerMain}>
          <div>
            <h1 style={styles.title}>📝 Correction Requests</h1>
            <p style={styles.subtitle}>
              {list.length} pending request{list.length !== 1 ? 's' : ''}
            </p>
          </div>
          <button
            onClick={goToUpload}
            style={styles.closeButton}
          >
            📁 Upload Files
          </button>
        </div>
      </div>

      {/* Compact Requests List */}
      <div style={styles.content}>
        {list.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>🎉</div>
            <h3 style={styles.emptyTitle}>All Caught Up!</h3>
            <p style={styles.emptyText}>No pending correction requests</p>
            <button
              onClick={goToUpload}
              style={styles.emptyButton}
            >
              📁 Upload Files
            </button>
          </div>
        ) : (
          <div style={styles.requestsGrid}>
            {list.map((c) => (
              <div key={c._id} style={styles.requestCard}>
                {/* Compact Header */}
                <div style={styles.cardHeader}>
                  <div style={styles.subject}>{c.subject}</div>
                  <div style={styles.student}>👤 {c.studentName}</div>
                </div>

                {/* Compact Marks Row */}
                <div style={styles.marksRow}>
                  <div style={styles.markItem}>
                    <span style={styles.markLabel}>Current:</span>
                    <span style={styles.currentMark}>{c.currentMarks}</span>
                  </div>
                  <div style={styles.arrow}>→</div>
                  <div style={styles.markItem}>
                    <span style={styles.markLabel}>Requested:</span>
                    <span style={styles.requestedMark}>{c.requestedMarks}</span>
                  </div>
                  <div style={styles.difference}>
                    <span style={styles.differenceLabel}>Diff:</span>
                    <span style={{
                      ...styles.differenceValue,
                      color: c.requestedMarks > c.currentMarks ? '#28a745' : '#dc3545'
                    }}>
                      {c.requestedMarks > c.currentMarks ? '+' : ''}{c.requestedMarks - c.currentMarks}
                    </span>
                  </div>
                </div>

                {/* Compact Reason */}
                <div style={styles.reason}>
                  <strong>Reason:</strong> {c.reason}
                </div>

                {/* Date */}
                <div style={styles.date}>
                  {new Date(c.createdAt).toLocaleDateString()} • {new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>

                {/* Compact Actions */}
                <div style={styles.actions}>
                  <button
                    onClick={() => resolveCorrection(c._id, "approve")}
                    style={styles.approveButton}
                  >
                    ✅ Approve
                  </button>
                  <button
                    onClick={() => resolveCorrection(c._id, "reject")}
                    style={styles.rejectButton}
                  >
                    ❌ Reject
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

// Compact CSS Styles
const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: '20px',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white'
  },
  spinner: {
    width: '30px',
    height: '30px',
    border: '3px solid rgba(255,255,255,0.3)',
    borderTop: '3px solid white',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    marginBottom: '15px'
  },
  header: {
    background: 'rgba(255,255,255,0.95)',
    borderRadius: '12px',
    padding: '20px',
    marginBottom: '20px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
  },
  headerMain: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  title: {
    fontSize: '1.8rem',
    fontWeight: '600',
    color: '#2c3e50',
    margin: '0 0 5px 0'
  },
  subtitle: {
    fontSize: '1rem',
    color: '#7f8c8d',
    margin: 0
  },
  closeButton: {
    background: 'linear-gradient(135deg, #4CAF50, #45a049)',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    transition: 'all 0.3s ease'
  },
  content: {
    maxWidth: '1000px',
    margin: '0 auto'
  },
  emptyState: {
    background: 'rgba(255,255,255,0.95)',
    borderRadius: '12px',
    padding: '40px 30px',
    textAlign: 'center',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
  },
  emptyIcon: {
    fontSize: '3rem',
    marginBottom: '15px'
  },
  emptyTitle: {
    fontSize: '1.4rem',
    color: '#2c3e50',
    marginBottom: '8px'
  },
  emptyText: {
    fontSize: '1rem',
    color: '#7f8c8d',
    marginBottom: '20px'
  },
  emptyButton: {
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600'
  },
  requestsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
    gap: '15px'
  },
  requestCard: {
    background: 'rgba(255,255,255,0.95)',
    borderRadius: '10px',
    padding: '20px',
    boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
    border: '1px solid #e9ecef',
    transition: 'all 0.2s ease'
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px'
  },
  subject: {
    background: 'linear-gradient(135deg, #ff6b6b, #ff8e53)',
    color: 'white',
    padding: '4px 12px',
    borderRadius: '15px',
    fontSize: '12px',
    fontWeight: '600'
  },
  student: {
    fontSize: '14px',
    color: '#2c3e50',
    fontWeight: '500'
  },
  marksRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    background: '#f8f9fa',
    padding: '12px',
    borderRadius: '8px',
    marginBottom: '12px',
    fontSize: '13px'
  },
  markItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '2px'
  },
  markLabel: {
    color: '#7f8c8d',
    fontSize: '11px',
    textTransform: 'uppercase'
  },
  currentMark: {
    fontWeight: 'bold',
    color: '#dc3545',
    fontSize: '14px'
  },
  requestedMark: {
    fontWeight: 'bold',
    color: '#28a745',
    fontSize: '14px'
  },
  arrow: {
    color: '#7f8c8d',
    fontWeight: 'bold',
    fontSize: '12px'
  },
  difference: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '2px'
  },
  differenceLabel: {
    color: '#7f8c8d',
    fontSize: '11px',
    textTransform: 'uppercase'
  },
  differenceValue: {
    fontWeight: 'bold',
    fontSize: '13px'
  },
  reason: {
    fontSize: '13px',
    color: '#2c3e50',
    marginBottom: '10px',
    lineHeight: '1.4'
  },
  date: {
    fontSize: '11px',
    color: '#7f8c8d',
    textAlign: 'right',
    marginBottom: '12px'
  },
  actions: {
    display: 'flex',
    gap: '8px'
  },
  approveButton: {
    flex: '1',
    background: 'linear-gradient(135deg, #28a745, #218838)',
    color: 'white',
    border: 'none',
    padding: '8px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: '600'
  },
  rejectButton: {
    flex: '1',
    background: 'linear-gradient(135deg, #dc3545, #c82333)',
    color: 'white',
    border: 'none',
    padding: '8px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: '600'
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