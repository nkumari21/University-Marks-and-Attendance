// src/pages/ApplyCorrection.js
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api";
import { useState } from "react";

export default function ApplyCorrection() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [newMarks, setNewMarks] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!newMarks || !reason) {
      return alert("Please fill in both requested marks and reason");
    }

    const marksNum = Number(newMarks);
    if (isNaN(marksNum)) {
      return alert("Please enter valid marks");
    }

    if (marksNum <= state.marks) {
      return alert("Requested marks should be higher than current marks");
    }

    setLoading(true);
    try {
      await api.post("/student/apply-correction", {
        markId: state._id,
        requestedMarks: marksNum,
        reason
      });
      alert("✅ Correction request sent successfully!");
      navigate("/student/marks"); // Redirect back to marks page
    } catch (err) {
      alert(err.response?.data?.message || "Error sending request");
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    navigate("/student/marks");
  };

  return (
    <div style={styles.container}>
      {/* Header with Back Button */}
      <div style={styles.header}>
        <button onClick={goBack} style={styles.backButton}>
          ← Back to Marks
        </button>
        <h2 style={styles.title}>Apply for Correction</h2>
      </div>

      {/* Current Marks Info */}
      <div style={styles.currentInfo}>
        <div style={styles.infoCard}>
          <h3 style={styles.infoTitle}>Current Marks</h3>
          <div style={styles.marksDetails}>
            <div style={styles.detailItem}>
              <span style={styles.label}>Subject:</span>
              <span style={styles.value}>{state.subject}</span>
            </div>
            <div style={styles.detailItem}>
              <span style={styles.label}>Current Marks:</span>
              <span style={styles.marksValue}>{state.marks}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Correction Form */}
      <div style={styles.formContainer}>
        <div style={styles.formGroup}>
          <label style={styles.label}>Requested Marks *</label>
          <input
            type="number"
            placeholder="Enter requested marks"
            value={newMarks}
            onChange={(e) => setNewMarks(e.target.value)}
            style={styles.input}
            min={state.marks + 1}
            max={100}
          />
          <small style={styles.helperText}>
            Must be higher than current marks ({state.marks}%)
          </small>
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Reason for Correction *</label>
          <textarea
            placeholder="Explain why you need marks correction..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            style={styles.textarea}
            rows="4"
          />
          <small style={styles.helperText}>
            Please provide a valid reason for your request
          </small>
        </div>

        {/* Buttons */}
        <div style={styles.buttons}>
          <button
            onClick={goBack}
            style={styles.cancelButton}
          >
            Cancel
          </button>
          <button
            onClick={submit}
            disabled={loading || !newMarks || !reason}
            style={{
              ...styles.submitButton,
              ...((loading || !newMarks || !reason) && styles.submitButtonDisabled)
            }}
          >
            {loading ? "Submitting..." : "Submit Request"}
          </button>
        </div>
      </div>

      {/* Info Box */}
      <div style={styles.infoBox}>
        <h4 style={styles.infoBoxTitle}>📝 Note:</h4>
        <ul style={styles.infoList}>
          <li>Your request will be reviewed by the teacher</li>
          <li>Provide clear and honest reasons for better consideration</li>
          <li>You can only submit one correction request per subject</li>
        </ul>
      </div>
    </div>
  );
}

// Simple Professional Styles
const styles = {
  container: {
    padding: '30px 20px',
    maxWidth: '600px',
    margin: '0 auto',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    backgroundColor: '#f8f9fa',
    minHeight: '100vh'
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    marginBottom: '30px',
    borderBottom: '1px solid #dee2e6',
    paddingBottom: '20px'
  },
  backButton: {
    background: '#6c757d',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px'
  },
  title: {
    margin: 0,
    color: '#333',
    fontSize: '1.8rem'
  },
  currentInfo: {
    marginBottom: '30px'
  },
  infoCard: {
    background: 'white',
    padding: '20px',
    borderRadius: '8px',
    border: '1px solid #dee2e6',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  },
  infoTitle: {
    margin: '0 0 15px 0',
    color: '#333',
    fontSize: '1.2rem'
  },
  marksDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  detailItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  label: {
    color: '#666',
    fontWeight: '500'
  },
  value: {
    color: '#333',
    fontWeight: '500'
  },
  marksValue: {
    color: '#007bff',
    fontWeight: 'bold',
    fontSize: '1.1rem'
  },
  formContainer: {
    background: 'white',
    padding: '25px',
    borderRadius: '8px',
    border: '1px solid #dee2e6',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    marginBottom: '20px'
  },
  formGroup: {
    marginBottom: '25px'
  },
  input: {
    width: '100%',
    padding: '12px',
    border: '1px solid #ced4da',
    borderRadius: '4px',
    fontSize: '16px',
    boxSizing: 'border-box',
    marginTop: '5px'
  },
  textarea: {
    width: '100%',
    padding: '12px',
    border: '1px solid #ced4da',
    borderRadius: '4px',
    fontSize: '16px',
    boxSizing: 'border-box',
    marginTop: '5px',
    resize: 'vertical',
    fontFamily: 'inherit'
  },
  helperText: {
    color: '#6c757d',
    fontSize: '12px',
    marginTop: '5px',
    display: 'block'
  },
  buttons: {
    display: 'flex',
    gap: '15px',
    justifyContent: 'flex-end',
    marginTop: '25px'
  },
  cancelButton: {
    background: '#6c757d',
    color: 'white',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px'
  },
  submitButton: {
    background: '#007bff',
    color: 'white',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500'
  },
  submitButtonDisabled: {
    background: '#6c757d',
    cursor: 'not-allowed',
    opacity: '0.6'
  },
  infoBox: {
    background: '#e7f3ff',
    padding: '20px',
    borderRadius: '8px',
    border: '1px solid #b3d9ff'
  },
  infoBoxTitle: {
    margin: '0 0 10px 0',
    color: '#0066cc',
    fontSize: '1rem'
  },
  infoList: {
    margin: 0,
    paddingLeft: '20px',
    color: '#004085'
  }
};