import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  FaChartPie,
  FaFileAlt,
  FaUserGraduate,
  FaExclamationTriangle,
  FaCog,
  FaHistory,
  FaSchool,
} from 'react-icons/fa';

const Sidebar = ({ isOpen, onClose }) => {
  const navItems = [
    { path: '/', label: 'Dashboard', icon: <FaChartPie /> },
    { path: '/reports', label: 'Daily & Monthly Reports', icon: <FaFileAlt /> },
    { path: '/student-report', label: 'Student Reports', icon: <FaUserGraduate /> },
    { path: '/defaulters', label: 'Defaulter List', icon: <FaExclamationTriangle /> },
    { path: '/settings', label: 'Threshold Settings', icon: <FaCog /> },
    { path: '/audit-logs', label: 'Audit Logs', icon: <FaHistory /> },
  ];

  return (
    <>
      {isOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-lg-none"
          style={{ zIndex: 1035 }}
          onClick={onClose}
        />
      )}
      <aside className={`sidebar d-flex flex-column ${isOpen ? 'show' : ''}`}>
        <div className="p-3 d-flex align-items-center gap-2 border-bottom border-white border-opacity-25">
          <FaSchool size={26} />
          <div>
            <div className="fw-bold lh-sm">School Attendance</div>
            <small className="text-white-50">Analytics & Reports</small>
          </div>
        </div>

        <nav className="nav flex-column mt-3 flex-grow-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-top border-white border-opacity-25 text-white-50 small">
          Member 4 Module &bull; v1.0
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
