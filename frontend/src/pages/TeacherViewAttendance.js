import { useState, useEffect } from "react";
import api from "../api";

export default function TeacherViewAttendance() {
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState({});
  const [filterOptions, setFilterOptions] = useState({
    students: [],
    subjects: []
  });
  const [filters, setFilters] = useState({
    studentEmail: 'all',
    subject: 'all',
    startDate: '',
    endDate: ''
  });
  const [loading, setLoading] = useState(false);

  // Fetch attendance data with filters
  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.studentEmail !== 'all') params.append('studentEmail', filters.studentEmail);
      if (filters.subject !== 'all') params.append('subject', filters.subject);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);

      const res = await api.get(`/teacher/view-attendance?${params}`);
      setRecords(res.data.attendance);
      setSummary(res.data.summary);
      setFilterOptions(res.data.filterOptions || { students: [], subjects: [] });
    } catch (err) {
      console.error("Attendance fetch error:", err);
      alert("Error fetching attendance records");
    } finally {
      setLoading(false);
    }
  };

  // Fetch initial data and filter options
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
      studentEmail: 'all',
      subject: 'all',
      startDate: '',
      endDate: ''
    });
  };

  // Export to CSV function
  const exportToCSV = () => {
    if (records.length === 0) return;

    const headers = ['Student Email', 'Subject', 'Date', 'Status', 'Marked By'];
    const csvData = records.map(record => [
      record.studentEmail,
      record.subject,
      new Date(record.date).toLocaleDateString(),
      record.status,
      record.markedBy?.name || 'Teacher'
    ]);

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `attendance-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h2 style={styles.heading}>Student Attendance Records</h2>
        <p style={styles.subHeading}>View and manage all student attendance</p>
      </div>

      {/* Summary Cards */}
      {summary.totalRecords > 0 && (
        <div style={styles.summaryContainer}>
          <div style={styles.summaryCard}>
            <div style={styles.summaryIcon}>📊</div>
            <div style={styles.summaryText}>
              <div style={styles.summaryNumber}>{summary.totalRecords}</div>
              <div style={styles.summaryLabel}>Total Records</div>
            </div>
          </div>
          <div style={styles.summaryCard}>
            <div style={styles.summaryIcon}>✅</div>
            <div style={styles.summaryText}>
              <div style={styles.summaryNumber}>{summary.presentCount}</div>
              <div style={styles.summaryLabel}>Present</div>
            </div>
          </div>
          <div style={styles.summaryCard}>
            <div style={styles.summaryIcon}>❌</div>
            <div style={styles.summaryText}>
              <div style={styles.summaryNumber}>{summary.absentCount}</div>
              <div style={styles.summaryLabel}>Absent</div>
            </div>
          </div>
          <div style={styles.summaryCard}>
            <div style={styles.summaryIcon}>📈</div>
            <div style={styles.summaryText}>
              <div style={styles.summaryNumber}>{summary.presentPercentage}%</div>
              <div style={styles.summaryLabel}>Overall Presence</div>
            </div>
          </div>
        </div>
      )}

      {/* Filters Section */}
      <div style={styles.filterContainer}>
        <h3 style={styles.filterHeading}>Filters</h3>
        <div style={styles.filterGrid}>
          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>Student:</label>
            <select 
              value={filters.studentEmail}
              onChange={(e) => handleFilterChange('studentEmail', e.target.value)}
              style={styles.select}
            >
              <option value="all">All Students</option>
              {filterOptions.students?.map(student => (
                <option key={student} value={student}>{student}</option>
              ))}
            </select>
          </div>

          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>Subject:</label>
            <select 
              value={filters.subject}
              onChange={(e) => handleFilterChange('subject', e.target.value)}
              style={styles.select}
            >
              <option value="all">All Subjects</option>
              {filterOptions.subjects?.map(subject => (
                <option key={subject} value={subject}>{subject}</option>
              ))}
            </select>
          </div>

          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>From Date:</label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => handleFilterChange('startDate', e.target.value)}
              style={styles.input}
            />
          </div>

          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>To Date:</label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => handleFilterChange('endDate', e.target.value)}
              style={styles.input}
            />
          </div>
        </div>

        <div style={styles.filterActions}>
          <button onClick={clearFilters} style={styles.secondaryButton}>
            Clear Filters
          </button>
          <button onClick={exportToCSV} style={styles.exportButton} disabled={records.length === 0}>
            📥 Export CSV
          </button>
        </div>
      </div>

      {/* Attendance Records Table */}
      <div style={styles.tableContainer}>
        {loading ? (
          <div style={styles.loading}>
            <div style={styles.spinner}></div>
            Loading attendance records...
          </div>
        ) : records.length === 0 ? (
          <div style={styles.noRecords}>
            <div style={styles.noRecordsIcon}>📊</div>
            <h3>No attendance records found</h3>
            <p>Try adjusting your filters or mark some attendance first.</p>
          </div>
        ) : (
          <>
            <div style={styles.tableHeader}>
              <span>Showing {records.length} records</span>
            </div>
            <div style={styles.tableWrapper}>
              <table style={styles.table}>
                <thead>
                  <tr style={styles.tableHeaderRow}>
                    <th style={styles.th}>Student Email</th>
                    <th style={styles.th}>Subject</th>
                    <th style={styles.th}>Date</th>
                    <th style={styles.th}>Status</th>
                    <th style={styles.th}>Marked By</th>
                    <th style={styles.th}>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((record) => (
                    <tr key={record._id} style={styles.tableRow}>
                      <td style={styles.td}>{record.studentEmail}</td>
                      <td style={styles.td}>
                        <span style={styles.subjectBadge}>{record.subject}</span>
                      </td>
                      <td style={styles.td}>
                        {new Date(record.date).toLocaleDateString('en-IN')}
                      </td>
                      <td style={styles.td}>
                        <span style={{
                          ...styles.statusBadge,
                          ...(record.status === 'present' ? styles.presentBadge : styles.absentBadge)
                        }}>
                          {record.status.toUpperCase()}
                        </span>
                      </td>
                      <td style={styles.td}>{record.markedBy?.name || 'Teacher'}</td>
                      <td style={styles.td}>
                        {new Date(record.date).toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: "30px",
    fontFamily: "Segoe UI, sans-serif",
    background: "#f8f9fa",
    minHeight: "100vh"
  },
  header: {
    marginBottom: "30px",
    textAlign: "center"
  },
  heading: {
    fontSize: "32px",
    marginBottom: "8px",
    color: "#333",
    fontWeight: "600"
  },
  subHeading: {
    fontSize: "16px",
    color: "#666",
    margin: "0"
  },
  summaryContainer: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "20px",
    marginBottom: "30px"
  },
  summaryCard: {
    background: "white",
    padding: "25px 20px",
    borderRadius: "12px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
    display: "flex",
    alignItems: "center",
    gap: "15px",
    border: "1px solid #e0e0e0"
  },
  summaryIcon: {
    fontSize: "32px"
  },
  summaryText: {
    flex: "1"
  },
  summaryNumber: {
    fontSize: "28px",
    fontWeight: "bold",
    color: "#333",
    lineHeight: "1.2"
  },
  summaryLabel: {
    fontSize: "14px",
    color: "#666",
    marginTop: "4px"
  },
  filterContainer: {
    background: "white",
    padding: "25px",
    borderRadius: "12px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
    marginBottom: "30px",
    border: "1px solid #e0e0e0"
  },
  filterHeading: {
    margin: "0 0 20px 0",
    color: "#333",
    fontSize: "20px"
  },
  filterGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "20px",
    marginBottom: "20px"
  },
  filterGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "8px"
  },
  filterLabel: {
    fontWeight: "600",
    color: "#333",
    fontSize: "14px"
  },
  select: {
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #ddd",
    fontSize: "14px",
    background: "white"
  },
  input: {
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #ddd",
    fontSize: "14px"
  },
  filterActions: {
    display: "flex",
    gap: "12px",
    justifyContent: "flex-end"
  },
  secondaryButton: {
    padding: "10px 20px",
    background: "#6c757d",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600"
  },
  exportButton: {
    padding: "10px 20px",
    background: "#28a745",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600",
    display: "flex",
    alignItems: "center",
    gap: "8px"
  },
  tableContainer: {
    background: "white",
    borderRadius: "12px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
    overflow: "hidden",
    border: "1px solid #e0e0e0"
  },
  loading: {
    padding: "40px",
    textAlign: "center",
    color: "#666",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "15px"
  },
  spinner: {
    width: "40px",
    height: "40px",
    border: "4px solid #f3f3f3",
    borderTop: "4px solid #007bff",
    borderRadius: "50%",
    animation: "spin 1s linear infinite"
  },
  noRecords: {
    padding: "60px 40px",
    textAlign: "center",
    color: "#666"
  },
  noRecordsIcon: {
    fontSize: "64px",
    marginBottom: "20px"
  },
  tableHeader: {
    padding: "15px 20px",
    background: "#f8f9fa",
    borderBottom: "1px solid #e0e0e0",
    fontWeight: "600",
    color: "#333"
  },
  tableWrapper: {
    overflowX: "auto"
  },
  table: {
    width: "100%",
    borderCollapse: "collapse"
  },
  tableHeaderRow: {
    background: "linear-gradient(135deg, #667eea, #764ba2)"
  },
  th: {
    padding: "15px 12px",
    textAlign: "left",
    fontWeight: "600",
    color: "white",
    fontSize: "14px",
    borderBottom: "1px solid #e0e0e0"
  },
  tableRow: {
    borderBottom: "1px solid #f0f0f0",
    transition: "background 0.2s ease"
  },
}