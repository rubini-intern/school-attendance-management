import React, { useState } from 'react';
import { FaSearch, FaPrint, FaUserGraduate } from 'react-icons/fa';
import { fetchStudentReport } from '../services/api';

const StudentReportPage = () => {
  const [query, setQuery] = useState('');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) {
      setError('Please enter a student name or register number.');
      return;
    }
    try {
      setLoading(true);
      setError('');
      const res = await fetchStudentReport(query.trim());
      setReport(res.data.data);
    } catch (err) {
      setReport(null);
      setError(err.response?.data?.message || 'Student not found.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="card card-panel p-3 mb-4 no-print">
        <form onSubmit={handleSearch} className="row g-2 align-items-center">
          <div className="col-md-8">
            <input
              type="text"
              className="form-control"
              placeholder="Search by student name (e.g. Aarav) or register number (e.g. REG2026001)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="col-md-4 d-flex gap-2">
            <button type="submit" className="btn btn-primary flex-grow-1" disabled={loading}>
              <FaSearch className="me-1" /> {loading ? 'Searching...' : 'Search Student'}
            </button>
            {report && (
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => window.print()}
              >
                <FaPrint className="me-1" /> Print
              </button>
            )}
          </div>
        </form>
      </div>

      {error && <div className="alert alert-warning">{error}</div>}

      {report && (
        <div>
          <div className="card card-panel p-4 mb-4">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
              <div className="d-flex align-items-center gap-3">
                <div className="stat-icon bg-primary bg-opacity-10 text-primary">
                  <FaUserGraduate />
                </div>
                <div>
                  <h5 className="fw-bold mb-0">{report.student.name}</h5>
                  <div className="text-muted small">
                    Register No: <strong>{report.student.registerNumber}</strong> &bull; Grade{' '}
                    {report.student.grade}-{report.student.section} &bull;{' '}
                    {report.student.department}
                  </div>
                </div>
              </div>

              <div className="text-end">
                <div className="text-muted small">Overall Attendance</div>
                <h3
                  className={`fw-bold mb-0 ${
                    report.summary.percentage >= 75 ? 'text-primary' : 'text-danger'
                  }`}
                >
                  {report.summary.percentage}%
                </h3>
              </div>
            </div>

            <div className="row g-3 mt-3 pt-3 border-top">
              <div className="col-4 text-center">
                <div className="text-muted small">Total Classes</div>
                <div className="fw-bold fs-5">{report.summary.totalClasses}</div>
              </div>
              <div className="col-4 text-center">
                <div className="text-muted small">Present</div>
                <div className="fw-bold fs-5 text-success">{report.summary.presentCount}</div>
              </div>
              <div className="col-4 text-center">
                <div className="text-muted small">Absent</div>
                <div className="fw-bold fs-5 text-danger">{report.summary.absentCount}</div>
              </div>
            </div>
          </div>

          <div className="card card-panel p-3">
            <h6 className="fw-bold text-primary mb-3">Attendance History</h6>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {report.history.length === 0 ? (
                    <tr>
                      <td colSpan="3" className="text-center text-muted py-3">
                        No attendance history found.
                      </td>
                    </tr>
                  ) : (
                    report.history.map((rec) => (
                      <tr key={rec._id}>
                        <td>{new Date(rec.date).toLocaleDateString()}</td>
                        <td>
                          <span
                            className={`badge ${
                              rec.status === 'Present' ? 'bg-success' : 'bg-danger'
                            }`}
                          >
                            {rec.status}
                          </span>
                        </td>
                        <td className="text-muted small">{rec.remarks || '-'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentReportPage;
