import React, { useEffect, useState } from 'react';
import {
  FaUsers,
  FaUserCheck,
  FaUserTimes,
  FaPercentage,
} from 'react-icons/fa';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  LineChart,
  Line,
} from 'recharts';
import { fetchDashboardStats } from '../services/api';

const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadStats = async () => {
      try {
        setLoading(true);
        const res = await fetchDashboardStats();
        setStats(res.data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard statistics.');
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center py-5">
        <div className="spinner-border text-primary" role="status" />
      </div>
    );
  }

  if (error) {
    return <div className="alert alert-danger">{error}</div>;
  }

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-1">{stats.institutionName}</h4>
          <p className="text-muted mb-0">
            Configured Attendance Threshold: <strong>{stats.threshold}%</strong>
            {stats.latestDate && (
              <> &bull; Latest Record: {new Date(stats.latestDate).toLocaleDateString()}</>
            )}
          </p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3">
          <div className="card stat-card p-3">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted small fw-medium">Total Students</div>
                <h3 className="fw-bold mb-0 mt-1">{stats.totalStudents}</h3>
              </div>
              <div className="stat-icon bg-primary bg-opacity-10 text-primary">
                <FaUsers />
              </div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="card stat-card p-3">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted small fw-medium">Present (Latest)</div>
                <h3 className="fw-bold mb-0 mt-1 text-success">{stats.todayPresent}</h3>
              </div>
              <div className="stat-icon bg-success bg-opacity-10 text-success">
                <FaUserCheck />
              </div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="card stat-card p-3">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted small fw-medium">Absent (Latest)</div>
                <h3 className="fw-bold mb-0 mt-1 text-danger">{stats.todayAbsent}</h3>
              </div>
              <div className="stat-icon bg-danger bg-opacity-10 text-danger">
                <FaUserTimes />
              </div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="card stat-card p-3">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted small fw-medium">Overall Attendance</div>
                <h3 className="fw-bold mb-0 mt-1 text-primary">{stats.overallPercentage}%</h3>
              </div>
              <div className="stat-icon bg-info bg-opacity-10 text-info">
                <FaPercentage />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="row g-4 mb-4">
        <div className="col-lg-7">
          <div className="card card-panel p-3 h-100">
            <h6 className="fw-bold text-primary mb-3">Daily Present vs Absent Trend</h6>
            <div style={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <BarChart data={stats.dailyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="present" name="Present" fill="#0d6efd" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="absent" name="Absent" fill="#dc3545" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card card-panel p-3 h-100">
            <h6 className="fw-bold text-primary mb-3">Monthly Attendance Percentage</h6>
            <div style={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <LineChart data={stats.monthlySummary}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="percentage"
                    name="Attendance %"
                    stroke="#0d6efd"
                    strokeWidth={3}
                    dot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Sessions */}
      <div className="card card-panel p-3">
        <h6 className="fw-bold text-primary mb-3">Recent Attendance Sessions</h6>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Date</th>
                <th>Subject</th>
                <th>Taken By</th>
                <th>Present</th>
                <th>Absent</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentSessions.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center text-muted py-3">
                    No attendance sessions recorded yet.
                  </td>
                </tr>
              ) : (
                stats.recentSessions.map((session) => (
                  <tr key={session._id}>
                    <td>{new Date(session.date).toLocaleDateString()}</td>
                    <td>{session.subject}</td>
                    <td>{session.takenBy}</td>
                    <td>
                      <span className="badge bg-success-subtle text-success">
                        {session.presentCount}
                      </span>
                    </td>
                    <td>
                      <span className="badge bg-danger-subtle text-danger">
                        {session.absentCount}
                      </span>
                    </td>
                    <td>{session.totalStudents}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
