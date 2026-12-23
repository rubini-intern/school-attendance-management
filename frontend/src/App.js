import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import DashboardPage from './pages/DashboardPage';
import ReportsPage from './pages/ReportsPage';
import StudentReportPage from './pages/StudentReportPage';
import DefaultersPage from './pages/DefaultersPage';
import SettingsPage from './pages/SettingsPage';
import AuditLogsPage from './pages/AuditLogsPage';

const pageTitles = {
  '/': 'Admin Dashboard & Analytics',
  '/reports': 'Daily & Monthly Attendance Reports',
  '/student-report': 'Individual Student Report',
  '/defaulters': 'Attendance Defaulter List',
  '/settings': 'Attendance Threshold Settings',
  '/audit-logs': 'System Audit Log Viewer',
};

const AppLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const title = pageTitles[location.pathname] || 'School Attendance System';

  return (
    <div className="app-wrapper">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-content">
        <Topbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} title={title} />
        <main className="p-3 p-md-4 flex-grow-1">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/student-report" element={<StudentReportPage />} />
            <Route path="/defaulters" element={<DefaultersPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/audit-logs" element={<AuditLogsPage />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AppLayout />
    </Router>
  );
}

export default App;
