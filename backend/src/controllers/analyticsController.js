const Student = require('../models/Student');
const AttendanceRecord = require('../models/AttendanceRecord');
const Institution = require('../models/Institution');

/**
 * Helper to compute attendance percentage for all active students
 */
const computeStudentPercentages = async ({ grade, section, search } = {}) => {
  const studentFilter = { status: 'Active' };
  if (grade) studentFilter.grade = grade;
  if (section) studentFilter.section = section;
  if (search) {
    studentFilter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { registerNumber: { $regex: search, $options: 'i' } },
    ];
  }

  const students = await Student.find(studentFilter).lean();
  const studentIds = students.map((s) => s._id);

  const stats = await AttendanceRecord.aggregate([
    { $match: { studentId: { $in: studentIds } } },
    {
      $group: {
        _id: '$studentId',
        totalClasses: { $sum: 1 },
        presentCount: {
          $sum: { $cond: [{ $in: ['$status', ['Present', 'Late']] }, 1, 0] },
        },
        absentCount: {
          $sum: { $cond: [{ $eq: ['$status', 'Absent'] }, 1, 0] },
        },
        excusedCount: {
          $sum: { $cond: [{ $eq: ['$status', 'Excused'] }, 1, 0] },
        },
      },
    },
  ]);

  const statsMap = new Map();
  stats.forEach((s) => statsMap.set(String(s._id), s));

  return students.map((student) => {
    const rec = statsMap.get(String(student._id)) || {
      totalClasses: 0,
      presentCount: 0,
      absentCount: 0,
      excusedCount: 0,
    };
    const percentage =
      rec.totalClasses > 0
        ? Number(((rec.presentCount / rec.totalClasses) * 100).toFixed(2))
        : 0;

    return {
      studentId: student._id,
      registerNumber: student.registerNumber,
      name: student.name,
      grade: student.grade,
      section: student.section,
      department: student.department,
      totalClasses: rec.totalClasses,
      presentCount: rec.presentCount,
      absentCount: rec.absentCount,
      excusedCount: rec.excusedCount,
      percentage,
    };
  });
};

/**
 * GET /api/analytics/percentages
 */
exports.getAttendancePercentages = async (req, res, next) => {
  try {
    const { grade, section, search } = req.query;
    const results = await computeStudentPercentages({ grade, section, search });
    res.json({
      success: true,
      count: results.length,
      data: results,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/analytics/defaulters
 */
exports.getDefaulters = async (req, res, next) => {
  try {
    const { grade, section, search, threshold: customThreshold } = req.query;
    const institution = await Institution.findOne();
    const threshold =
      customThreshold !== undefined
        ? Number(customThreshold)
        : institution
        ? institution.attendanceThreshold
        : 75;

    if (Number.isNaN(threshold) || threshold < 0 || threshold > 100) {
      return res.status(400).json({
        success: false,
        message: 'Threshold must be a number between 0 and 100.',
      });
    }

    const allStudents = await computeStudentPercentages({ grade, section, search });
    const defaulters = allStudents
      .filter((s) => s.totalClasses > 0 && s.percentage < threshold)
      .sort((a, b) => a.percentage - b.percentage);

    res.json({
      success: true,
      threshold,
      count: defaulters.length,
      data: defaulters,
    });
  } catch (error) {
    next(error);
  }
};
