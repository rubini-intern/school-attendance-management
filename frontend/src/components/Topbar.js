import React from 'react';
import { FaBars, FaUserShield } from 'react-icons/fa';

const Topbar = ({ onToggleSidebar, title }) => {
  return (
    <header className="topbar">
      <div className="d-flex align-items-center gap-3">
        <button
          className="btn btn-outline-primary d-lg-none"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation"
        >
          <FaBars />
        </button>
        <h5 className="mb-0 fw-semibold text-primary">{title}</h5>
      </div>

      <div className="d-flex align-items-center gap-2 text-muted small">
        <FaUserShield className="text-primary" size={18} />
        <span className="fw-medium text-dark">Administrator</span>
      </div>
    </header>
  );
};

export default Topbar;
