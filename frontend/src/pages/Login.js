
// src/Login.js
import { useState } from "react";
import api from "../api";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const login = async () => {
    if (!form.email || !form.password) {
      return alert("Please fill in all fields");
    }

    setLoading(true);
    try {
      const res = await api.post("/auth/login", form);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.user.role);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      // Role-based redirection
      if (res.data.user.role === 'teacher') {
        navigate("/teacher/upload");
      } else if (res.data.user.role === 'student') {
        navigate("/student/marks");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Network or server error");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      login();
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h2 style={styles.title}>Welcome Back! 👋</h2>
          <p style={styles.subtitle}>Sign in to your account</p>
        </div>

        <div style={styles.form}>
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

          <button
            onClick={login}
            disabled={loading}
            style={{
              ...styles.loginButton,
              ...(loading ? styles.loadingButton : {})
            }}
          >
            {loading ? '🔐 Signing In...' : '🚀 Sign In'}
          </button>

          <div style={styles.divider}>
            <span style={styles.dividerText}>or</span>
          </div>

          <div style={styles.registerSection}>
            <p style={styles.registerText}>
              Don't have an account? {' '}
              <Link to="/register" style={styles.registerLink}>
                Create one here
              </Link>
            </p>
          </div>

          {/* Demo Accounts Info */}
          <div style={styles.demoSection}>
            <p style={styles.demoTitle}>Demo Accounts:</p>
            <div style={styles.demoAccounts}>
              <div style={styles.demoAccount}>
                <strong>Teacher:</strong> teacher@example.com / password
              </div>
              <div style={styles.demoAccount}>
                <strong>Student:</strong> student@example.com / password
              </div>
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
    maxWidth: '400px'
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
  loginButton: {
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
  registerSection: {
    textAlign: 'center',
    marginBottom: '20px'
  },
  registerText: {
    color: '#7f8c8d',
    margin: 0
  },
  registerLink: {
    color: '#667eea',
    textDecoration: 'none',
    fontWeight: '600'
  },
  demoSection: {
    background: '#f8f9fa',
    padding: '15px',
    borderRadius: '10px',
    border: '1px solid #e9ecef'
  },
  demoTitle: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#495057',
    margin: '0 0 10px 0'
  },
  demoAccounts: {
    fontSize: '12px',
    color: '#6c757d'
  },
  demoAccount: {
    marginBottom: '5px'
  }
};