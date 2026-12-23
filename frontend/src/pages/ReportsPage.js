import React, { useState, useEffect, useCallback } from 'react';
import { FaFileCsv, FaFileExcel, FaPrint, FaSearch } from 'react-icons/fa';
import {
  fetchDailyReport,
  fetchMonthlyReport,
  getExportUrl,
} from '../services/api';

const ReportsPage = () => {
  const [reportType, setReportType] = useState('daily');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [grade, setGrade] = useState('');
  const [section, setSection] = useState('');
  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadReport = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      if (reportType === 'daily') {
        const res = await fetchDailyReport({ date, grade, section });
        setRows(res.data.data);
        setSummary(res.data.summary);
      } else {
        const res = await fetchMonthlyReport({ month, grade, section });
        setRows(res.data.data);
        setSummary(null);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load report.');
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [reportType, date, month, grade, section]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const handleExport = (format) => {
    const params = {
      format,
      type: reportType,
      ...(reportType === 'daily' ? { date } : { month }),
      ...(grade && { grade }),
      ...(section && { section }),
    };
    window.open(getExportUrl(params), '_blank');
  };

  return (
    <div>
      {/* Controls */}
      <div className="card card-panel p-3 mb-4 no-print">
        <div className="row g-3 align-items-end">
          <div className="col-md-2">
            <label className="form-label fw-medium">Report Type</label>
            <select
              className="form-select"
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
            >
              <option value="daily">Daily Report</option>
              <option value="monthly">Monthly Report</option>
            </select>
          </div>

          {reportType === 'daily' ? (
            <div className="col-md-2">
              <label className="form-label fw-medium">Date</label>
              <input
                type="date"
                className="form-control"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          ) : (
            <div className="col-md-2">
              <label className="form-label fw-medium">Month</label>
              <input
                type="month"
                className="form-control"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
              />
            </div>
          )}

          <div className="col-md-2">
            <label className="form-label fw-medium">Grade</label>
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

          <div className="col-md-2">
            <label className="form-label fw-medium">Section</label>
            <select
              className="form-select"
              value={section}
              onChange={(e) => setSection(e.target.value)}
            >
              <option value="">All Sections</option>
              <option value="A">Section A</option>
              <option value="B">Section B</option>
            </select>
          </div>

          <div className="col-md-4 d-flex flex-wrap gap-2 justify-content-md-end">
            <button className="btn btn-primary" onClick={loadReport}>
              <FaSearch className="me-1" /> Generate
            </button>
            <button className="btn btn-outline-success" onClick={() => handleExport('csv')}>
              <FaFileCsv className="me-1" /> CSV
            </button>
            <button className="btn btn-outline-success" onClick={() => handleExport('excel')}>
              <FaFileExcel className="me-1" /> Excel
            </button>
            <button className="btn btn-outline-secondary" onClick={() => window.print()}>
              <FaPrint className="me-1" /> Print
            </button>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {/* Daily Summary */}
      {reportType === 'daily' && summary && (
        <div className="row g-3 mb-3">
          <div className="col-4">
            <div className="card card-panel p-3 text-center">
              <div className="text-muted small">Total Recorded</div>
              <h4 className="fw-bold mb-0">{summary.total}</h4>
            </div>
          </div>
          <div className="col-4">
            <div className="card card-panel p-3 text-center">
              <div className="text-muted small">Present</div>
              <h4 className="fw-bold text-success mb-0">{summary.present}</h4>
            </div>
          </div>
          <div className="col-4">
            <div className="card card-panel p-3 text-center">
              <div className="text-muted small">Absent</div>
              <h4 className="fw-bold text-danger mb-0">{summary.absent}</h4>
            </div>
          </div>
        </div>
      )}

      {/* Report Table */}
      <div className="card card-panel p-3">
        <h6 className="fw-bold text-primary mb-3">
          {reportType === 'daily'
            ? `Daily Attendance Report (${date})`
            : `Monthly Attendance Report (${month})`}
        </h6>

        {loading ? (
          <div className="text-center py-4">
            <div className="spinner-border text-primary" />
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                {reportType === 'daily' ? (
                  <tr>
                    <th>Register No</th>
                    <th>Student Name</th>
                    <th>Grade</th>
                    <th>Section</th>
                    <th>Status</th>
                    <th>Remarks</th>
                  </tr>
                ) : (
                  <tr>
                    <th>Register No</th>
                    <th>Student Name</th>
                    <th>Grade</th>
                    <th>Section</th>
                    <th>Total Days</th>
                    <th>Present</th>
                    <th>Absent</th>
                    <th>Percentage</th>
                  </tr>
                )}
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center text-muted py-4">
                      No attendance records found for the selected criteria.
                    </td>
                  </tr>
                ) : reportType === 'daily' ? (
                  rows.map((row, idx) => (
                    <tr key={idx}>
                      <td className="fw-medium">{row.registerNumber}</td>
                      <td>{row.name}</td>
                      <td>{row.grade}</td>
                      <td>{row.section}</td>
                      <td>
                        <span
                          className={`badge ${
                            row.status === 'Present'
                              ? 'bg-success'
                              : row.status === 'Absent'
                              ? 'bg-danger'
                              : 'bg-warning text-dark'
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="text-muted small">{row.remarks || '-'}</td>
                    </tr>
                  ))
                ) : (
                  rows.map((row, idx) => (
                    <tr key={idx}>
                      <td className="fw-medium">{row.registerNumber}</td>
                      <td>{row.name}</td>
                      <td>{row.grade}</td>
                      <td>{row.section}</td>
                      <td>{row.totalDays}</td>
                      <td className="text-success fw-medium">{row.presentDays}</td>
                      <td className="text-danger fw-medium">{row.absentDays}</td>
                      <td>
                        <span
                          className={`badge ${
                            row.percentage >= 75 ? 'bg-primary' : 'bg-danger'
                          }`}
                        >
                          {row.percentage}%
                        </span>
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

export default ReportsPage;
