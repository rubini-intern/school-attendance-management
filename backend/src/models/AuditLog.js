const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    module: {
      type: String,
      required: true,
      trim: true,
      default: 'Dashboard & Reports',
    },
    performedBy: {
      type: String,
      required: true,
      trim: true,
    },
    userRole: {
      type: String,
      trim: true,
      default: 'Admin',
    },
    details: {
      type: String,
      required: true,
    },
    ipAddress: {
      type: String,
      default: '127.0.0.1',
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
    collection: 'AuditLogs',
  }
);

module.exports = mongoose.model('AuditLog', auditLogSchema);
