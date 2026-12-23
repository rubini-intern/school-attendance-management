const mongoose = require('mongoose');

const attendanceSessionSchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: true,
      index: true,
    },
    grade: {
      type: String,
      required: true,
      trim: true,
    },
    section: {
      type: String,
      required: true,
      trim: true,
    },
    subject: {
      type: String,
      trim: true,
      default: 'Daily Roll Call',
    },
    takenBy: {
      type: String,
      required: true,
      trim: true,
    },
    totalStudents: {
      type: Number,
      default: 0,
    },
    presentCount: {
      type: Number,
      default: 0,
    },
    absentCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    collection: 'AttendanceSessions',
  }
);

module.exports = mongoose.model('AttendanceSession', attendanceSessionSchema);
