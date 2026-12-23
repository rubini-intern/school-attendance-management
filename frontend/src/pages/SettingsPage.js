import React, { useEffect, useState } from 'react';
import { FaSave } from 'react-icons/fa';
import { fetchThresholdSettings, updateThresholdSettings } from '../services/api';

const SettingsPage = () => {
  const [threshold, setThreshold] = useState(75);
  const [workingDays, setWorkingDays] = useState(22);
  const [institutionName, setInstitutionName] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    const loadSettings = async () => {
      try {
        setLoading(true);
        const res = await fetchThresholdSettings();
        const data = res.data.data;
        setThreshold(data.attendanceThreshold);
        setWorkingDays(data.workingDaysPerMonth || 22);
        setInstitutionName(data.name);
      } catch (err) {
        setMessage({
          type: 'danger',
          text: err.response?.data?.message || 'Failed to load settings.',
        });
      } finally {
        setLoading(false);
      }
    };
    loadSettings();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (threshold < 0 || threshold > 100) {
      setMessage({ type: 'danger', text: 'Threshold must be between 0 and 100.' });
      return;
    }

    try {
      setSaving(true);
      setMessage({ type: '', text: '' });
      await updateThresholdSettings({
        attendanceThreshold: Number(threshold),
        workingDaysPerMonth: Number(workingDays),
        updatedBy: 'Admin',
      });
      setMessage({
        type: 'success',
        text: 'Attendance threshold settings updated and logged to Audit Logs.',
      });
    } catch (err) {
      setMessage({
        type: 'danger',
        text: err.response?.data?.message || 'Failed to update settings.',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" />
      </div>
    );
  }

  return (
    <div className="row justify-content-center">
      <div className="col-lg-6">
        <div className="card card-panel p-4">
          <h5 className="fw-bold text-primary mb-1">Attendance Threshold Settings</h5>
          <p className="text-muted small mb-4">
            Institution: <strong>{institutionName}</strong>
          </p>

          {message.text && (
            <div className={`alert alert-${message.type}`}>{message.text}</div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label fw-medium">
                Minimum Attendance Threshold (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                className="form-control"
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
                required
              />
              <div className="form-text">
                Students below this percentage will appear on the Defaulter List.
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label fw-medium">Working Days Per Month</label>
              <input
                type="number"
                min="1"
                max="31"
                className="form-control"
                value={workingDays}
                onChange={(e) => setWorkingDays(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary w-100" disabled={saving}>
              <FaSave className="me-2" />
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
