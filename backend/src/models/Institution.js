const mongoose = require('mongoose');

const institutionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      default: 'Greenfield Academy',
    },
    code: {
      type: String,
      required: true,
      trim: true,
      default: 'GFA-001',
    },
    academicYear: {
      type: String,
      default: '2026-2027',
    },
    attendanceThreshold: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      default: 75,
    },
    workingDaysPerMonth: {
      type: Number,
      default: 22,
    },
    updatedBy: {
      type: String,
      default: 'System Admin',
    },
  },
  {
    timestamps: true,
    collection: 'Institution',
  }
);

module.exports = mongoose.model('Institution', institutionSchema);
