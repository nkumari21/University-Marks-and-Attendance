// src/Register.js
import { useState } from "react";
import api from "../api";
import { useNavigate, Link } from "react-router-dom";

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "student"
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async () => {
    if (!form.name || !form.email || !form.password) {
      return alert("Please fill in all fields");
    }

    setLoading(true);
    try {
      await api.post("/auth/register", form);
      alert("🎉 Registered successfully! Please login.");
      navigate("/");
    } catch (err) {
      alert(err.response?.data?.message || "Error registering");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      submit();
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h2 style={styles.title}>Create Account 🚀</h2>
          <p style={styles.subtitle}>Join the marks management system</p>
        </div>

        <div style={styles.form}>
          <input
            placeholder="Full Name"
            style={styles.input}
            onChange={(e) => setForm({ ...form, name: e.target.value.trim() })}
            onKeyPress={handleKeyPress}
          /><br />

          <input
            placeholder="Email Address"
            style={styles.input}
            onChange={(e) => setForm({ ...form, email: e.target.value.trim() })}
            onKeyPress={handleKeyPress}
          /><br />

          <input
            placeholder="Password"
            type="password"
            style={styles.input}
            onChange={(e) => setForm({ ...form, password: e.target.value.trim() })}
            onKeyPress={handleKeyPress}
          /><br />

          <div style={styles.roleSection}>
            <label style={styles.roleLabel}>I am a:</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              style={styles.roleSelect}
            >
              <option value="student">🎓 Student</option>
              <option value="teacher">👨‍🏫 Teacher</option>
            </select>
          </div>

          <button
            onClick={submit}
            disabled={loading}
            style={{
              ...styles.registerButton,
              ...(loading ? styles.loadingButton : {})
            }}
          >
            {loading ? '⏳ Creating Account...' : '📝 Create Account'}
          </button>

          <div style={styles.divider}>
            <span style={styles.dividerText}>or</span>
          </div>

          <div style={styles.loginSection}>
            <p style={styles.loginText}>
              Already have an account? {' '}
              <Link to="/" style={styles.loginLink}>
                Sign in here
              </Link>
            </p>
          </div>

          {/* Role Information */}
          <div style={styles.infoSection}>
            <div style={styles.infoItem}>
              <strong>🎓 Student:</strong> View marks and request corrections
            </div>
            <div style={styles.infoItem}>
              <strong>👨‍🏫 Teacher:</strong> Upload marks and manage corrections
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    // background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
  },
  card: {
    background: 'white',
    borderRadius: '20px',
    padding: '40px',
    boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
    width: '100%',
    maxWidth: '450px'
  },
  header: {
    textAlign: 'center',
    marginBottom: '30px'
  },
  title: {
    fontSize: '2rem',
    fontWeight: '600',
    color: '#2c3e50',
    margin: '0 0 10px 0'
  },
  subtitle: {
    fontSize: '1rem',
    color: '#7f8c8d',
    margin: 0
  },
  form: {
    width: '100%'
  },
  input: {
    width: '100%',
    padding: '15px',
    marginBottom: '15px',
    border: '2px solid #ecf0f1',
    borderRadius: '10px',
    fontSize: '16px',
    transition: 'all 0.3s ease',
    boxSizing: 'border-box'
  },
  roleSection: {
    marginBottom: '20px'
  },
  roleLabel: {
    display: 'block',
    marginBottom: '8px',
    fontWeight: '600',
    color: '#2c3e50'
  },
  roleSelect: {
    width: '100%',
    padding: '15px',
    border: '2px solid #ecf0f1',
    borderRadius: '10px',
    fontSize: '16px',
    background: 'white'
  },
  registerButton: {
    width: '100%',
    padding: '15px',
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    marginBottom: '20px'
  },
  loadingButton: {
    opacity: 0.7,
    cursor: 'not-allowed'
  },
  divider: {
    position: 'relative',
    textAlign: 'center',
    margin: '25px 0'
  },
  dividerText: {
    background: 'white',
    padding: '0 15px',
    color: '#7f8c8d',
    fontSize: '14px'
  },
  loginSection: {
    textAlign: 'center',
    marginBottom: '20px'
  },
  loginText: {
    color: '#7f8c8d',
    margin: 0
  },
  loginLink: {
    color: '#667eea',
    textDecoration: 'none',
    fontWeight: '600'
  },
  infoSection: {
    background: '#f8f9fa',
    padding: '15px',
    borderRadius: '10px',
    border: '1px solid #e9ecef'
  },
  infoItem: {
    fontSize: '14px',
    color: '#495057',
    marginBottom: '8px'
  }
};