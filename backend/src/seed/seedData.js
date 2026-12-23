require('dotenv').config();
const dns = require('dns');
const mongoose = require('mongoose');

dns.setServers(['8.8.8.8', '1.1.1.1']);
const Student = require('../models/Student');
const AttendanceSession = require('../models/AttendanceSession');
const AttendanceRecord = require('../models/AttendanceRecord');
const AuditLog = require('../models/AuditLog');
const Institution = require('../models/Institution');

const MONGODB_URI =
  process.env.MONGO_URL ||
  process.env.MONGODB_URI ||
  'mongodb://localhost:27017/schoolattendance';

const sampleStudents = [
  { registerNumber: 'REG2026001', name: 'Aarav Sharma', email: 'aarav@school.edu', grade: '10', section: 'A', department: 'Science' },
  { registerNumber: 'REG2026002', name: 'Diya Patel', email: 'diya@school.edu', grade: '10', section: 'A', department: 'Science' },
  { registerNumber: 'REG2026003', name: 'Rohan Verma', email: 'rohan@school.edu', grade: '10', section: 'A', department: 'Science' },
  { registerNumber: 'REG2026004', name: 'Sneha Nair', email: 'sneha@school.edu', grade: '10', section: 'A', department: 'Science' },
  { registerNumber: 'REG2026005', name: 'Kabir Mehta', email: 'kabir@school.edu', grade: '10', section: 'B', department: 'Science' },
  { registerNumber: 'REG2026006', name: 'Ananya Iyer', email: 'ananya@school.edu', grade: '10', section: 'B', department: 'Science' },
  { registerNumber: 'REG2026007', name: 'Vikram Singh', email: 'vikram@school.edu', grade: '10', section: 'B', department: 'Science' },
  { registerNumber: 'REG2026008', name: 'Meera Krishnan', email: 'meera@school.edu', grade: '10', section: 'B', department: 'Science' },
  { registerNumber: 'REG2026009', name: 'Arjun Reddy', email: 'arjun@school.edu', grade: '11', section: 'A', department: 'Commerce' },
  { registerNumber: 'REG2026010', name: 'Priya Das', email: 'priya@school.edu', grade: '11', section: 'A', department: 'Commerce' },
  { registerNumber: 'REG2026011', name: 'Siddharth Rao', email: 'siddharth@school.edu', grade: '11', section: 'A', department: 'Commerce' },
  { registerNumber: 'REG2026012', name: 'Neha Kulkarni', email: 'neha@school.edu', grade: '11', section: 'A', department: 'Commerce' },
  { registerNumber: 'REG2026013', name: 'Aditya Joshi', email: 'aditya@school.edu', grade: '11', section: 'B', department: 'Arts' },
  { registerNumber: 'REG2026014', name: 'Kavya Menon', email: 'kavya@school.edu', grade: '11', section: 'B', department: 'Arts' },
  { registerNumber: 'REG2026015', name: 'Rahul Gupta', email: 'rahul@school.edu', grade: '11', section: 'B', department: 'Arts' },
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data
    await Promise.all([
      Institution.deleteMany({}),
      Student.deleteMany({}),
      AttendanceSession.deleteMany({}),
      AttendanceRecord.deleteMany({}),
      AuditLog.deleteMany({}),
    ]);

    // 1. Seed Institution
    await Institution.create({
      name: 'Greenfield Academy',
      code: 'GFA-2026',
      academicYear: '2026-2027',
      attendanceThreshold: 75,
      workingDaysPerMonth: 22,
      updatedBy: 'System Admin',
    });

    // 2. Seed Students
    const createdStudents = await Student.insertMany(sampleStudents);

    // 3. Seed 15 recent school days of AttendanceSessions & AttendanceRecords
    const today = new Date();
    const recordsToInsert = [];

    // Make a few students intentionally low-attendance (defaulters)
    const lowAttendanceIds = new Set([
      createdStudents[2]._id.toString(), // Rohan Verma
      createdStudents[6]._id.toString(), // Vikram Singh
      createdStudents[10]._id.toString(), // Siddharth Rao
      createdStudents[14]._id.toString(), // Rahul Gupta
    ]);

    for (let dayOffset = 14; dayOffset >= 0; dayOffset--) {
      const sessionDate = new Date(today);
      sessionDate.setDate(today.getDate() - dayOffset);
      sessionDate.setUTCHours(9, 0, 0, 0);

      // Skip Sundays
      if (sessionDate.getUTCDay() === 0) continue;

      const session = await AttendanceSession.create({
        date: sessionDate,
        grade: 'All',
        section: 'All',
        subject: 'Daily Roll Call',
        takenBy: 'Prof. Rajesh Kumar',
        totalStudents: createdStudents.length,
        presentCount: 0,
        absentCount: 0,
      });

      let presentCount = 0;
      let absentCount = 0;

      createdStudents.forEach((student, idx) => {
        const isDefaulter = lowAttendanceIds.has(student._id.toString());
        let status = 'Present';
        if (isDefaulter) {
          status = (dayOffset + idx) % 2 === 0 ? 'Absent' : 'Present';
        } else {
          status = (dayOffset + idx) % 11 === 0 ? 'Absent' : 'Present';
        }

        if (status === 'Present') presentCount++;
        else absentCount++;

        recordsToInsert.push({
          sessionId: session._id,
          studentId: student._id,
          registerNumber: student.registerNumber,
          date: sessionDate,
          status,
          remarks: status === 'Absent' ? 'Unexcused absence' : '',
        });
      });

      session.presentCount = presentCount;
      session.absentCount = absentCount;
      await session.save();
    }

    await AttendanceRecord.insertMany(recordsToInsert);

    // 4. Seed AuditLogs
    await AuditLog.insertMany([
      {
        action: 'SYSTEM_INIT',
        module: 'Institution',
        performedBy: 'System Admin',
        userRole: 'SuperAdmin',
        details: 'Initialized Greenfield Academy attendance settings with 75% threshold',
        timestamp: new Date(Date.now() - 86400000 * 5),
      },
      {
        action: 'MARK_ATTENDANCE',
        module: 'AttendanceSessions',
        performedBy: 'Prof. Rajesh Kumar',
        userRole: 'Faculty',
        details: 'Completed daily roll call for Grades 10 and 11',
        timestamp: new Date(Date.now() - 86400000 * 2),
      },
      {
        action: 'EXPORT_REPORT',
        module: 'Reports',
        performedBy: 'Admin',
        userRole: 'Admin',
        details: 'Exported monthly attendance report as CSV',
        timestamp: new Date(Date.now() - 86400000),
      },
    ]);

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();
