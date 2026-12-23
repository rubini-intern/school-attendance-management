import React, { useEffect, useState, useCallback } from 'react';
import { FaExclamationTriangle, FaPrint } from 'react-icons/fa';
import { fetchDefaulters } from '../services/api';

const DefaultersPage = () => {
  const [defaulters, setDefaulters] = useState([]);
  const [threshold, setThreshold] = useState(75);
  const [search, setSearch] = useState('');
  const [grade, setGrade] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDefaulters = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await fetchDefaulters({ search, grade });
      setDefaulters(res.data.data);
      setThreshold(res.data.threshold);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load defaulter list.');
    } finally {
      setLoading(false);
    }
  }, [search, grade]);

  useEffect(() => {
    loadDefaulters();
  }, [loadDefaulters]);

  return (
    <div>
      <div className="card card-panel p-3 mb-4 no-print">
        <div className="row g-2 align-items-center">
          <div className="col-md-5">
            <input
              type="text"
              className="form-control"
              placeholder="Filter by name or register number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="col-md-3">
            <select
              className="form-select"
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
            >
              <option value="">All Grades</option>
              <option value="10">Grade 10</option>
              <option value="11">Grade 11</option>
            </select>
          </div>
          <div className="col-md-4 d-flex justify-content-md-end gap-2">
            <button className="btn btn-outline-secondary" onClick={() => window.print()}>
              <FaPrint className="me-1" /> Print List
            </button>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card card-panel p-3">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="fw-bold text-danger mb-0 d-flex align-items-center gap-2">
            <FaExclamationTriangle /> Students Below {threshold}% Attendance Threshold
          </h6>
          <span className="badge bg-danger">{defaulters.length} Defaulters</span>
        </div>

        {loading ? (
          <div className="text-center py-4">
            <div className="spinner-border text-primary" />
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Register No</th>
                  <th>Student Name</th>
                  <th>Grade & Section</th>
                  <th>Total Classes</th>
                  <th>Present</th>
                  <th>Absent</th>
                  <th>Attendance %</th>
                </tr>
              </thead>
              <tbody>
                {defaulters.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center text-muted py-4">
                      No students are currently below the {threshold}% threshold.
                    </td>
                  </tr>
                ) : (
                  defaulters.map((student) => (
                    <tr key={student.studentId}>
                      <td className="fw-medium">{student.registerNumber}</td>
                      <td>{student.name}</td>
                      <td>
                        Grade {student.grade}-{student.section}
                      </td>
                      <td>{student.totalClasses}</td>
                      <td className="text-success">{student.presentCount}</td>
                      <td className="text-danger">{student.absentCount}</td>
                      <td>
                        <span className="badge bg-danger">{student.percentage}%</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DefaultersPage;
