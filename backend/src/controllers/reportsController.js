const ExcelJS = require('exceljs');
const Student = require('../models/Student');
const AttendanceRecord = require('../models/AttendanceRecord');
const AuditLog = require('../models/AuditLog');

/**
 * GET /api/reports/daily?date=YYYY-MM-DD&grade=&section=
 */
exports.getDailyReport = async (req, res, next) => {
  try {
    const { date, grade, section } = req.query;
    if (!date) {
      return res.status(400).json({
        success: false,
        message: 'Date query parameter (YYYY-MM-DD) is required.',
      });
    }

    const targetDate = new Date(date);
    if (Number.isNaN(targetDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date format. Use YYYY-MM-DD.',
      });
    }

    const startOfDay = new Date(targetDate);
    startOfDay.setUTCHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setUTCHours(23, 59, 59, 999);

    const records = await AttendanceRecord.find({
      date: { $gte: startOfDay, $lte: endOfDay },
    })
      .populate('studentId', 'name registerNumber grade section department')
      .lean();

    const filtered = records.filter((r) => {
      if (!r.studentId) return false;
      if (grade && r.studentId.grade !== grade) return false;
      if (section && r.studentId.section !== section) return false;
      return true;
    });

    const summary = {
      total: filtered.length,
      present: filtered.filter((r) => r.status === 'Present' || r.status === 'Late').length,
      absent: filtered.filter((r) => r.status === 'Absent').length,
      excused: filtered.filter((r) => r.status === 'Excused').length,
    };

    const rows = filtered.map((r) => ({
      registerNumber: r.studentId.registerNumber,
      name: r.studentId.name,
      grade: r.studentId.grade,
      section: r.studentId.section,
      status: r.status,
      remarks: r.remarks || '',
      date: r.date,
    }));

    res.json({
      success: true,
      date,
      summary,
      data: rows,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/reports/monthly?month=YYYY-MM&grade=&section=
 */
exports.getMonthlyReport = async (req, res, next) => {
  try {
    const { month, grade, section } = req.query;
    if (!month || !/^\d{4}-\d{2}$/.test(month)) {
      return res.status(400).json({
        success: false,
        message: 'Month query parameter in YYYY-MM format is required.',
      });
    }

    const [year, mon] = month.split('-').map(Number);
    const startDate = new Date(Date.UTC(year, mon - 1, 1, 0, 0, 0));
    const endDate = new Date(Date.UTC(year, mon, 0, 23, 59, 59, 999));

    const studentFilter = { status: 'Active' };
    if (grade) studentFilter.grade = grade;
    if (section) studentFilter.section = section;

    const students = await Student.find(studentFilter).lean();
    const studentIds = students.map((s) => s._id);

    const stats = await AttendanceRecord.aggregate([
      {
        $match: {
          studentId: { $in: studentIds },
          date: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: '$studentId',
          totalDays: { $sum: 1 },
          presentDays: {
            $sum: { $cond: [{ $in: ['$status', ['Present', 'Late']] }, 1, 0] },
          },
          absentDays: {
            $sum: { $cond: [{ $eq: ['$status', 'Absent'] }, 1, 0] },
          },
          excusedDays: {
            $sum: { $cond: [{ $eq: ['$status', 'Excused'] }, 1, 0] },
          },
        },
      },
    ]);

    const statsMap = new Map();
    stats.forEach((s) => statsMap.set(String(s._id), s));

    const rows = students.map((student) => {
      const rec = statsMap.get(String(student._id)) || {
        totalDays: 0,
        presentDays: 0,
        absentDays: 0,
        excusedDays: 0,
      };
      const percentage =
        rec.totalDays > 0 ? Number(((rec.presentDays / rec.totalDays) * 100).toFixed(2)) : 0;

      return {
        registerNumber: student.registerNumber,
        name: student.name,
        grade: student.grade,
        section: student.section,
        totalDays: rec.totalDays,
        presentDays: rec.presentDays,
        absentDays: rec.absentDays,
        excusedDays: rec.excusedDays,
        percentage,
      };
    });

    res.json({
      success: true,
      month,
      count: rows.length,
      data: rows,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/reports/student?query=
 * Search by student name or registerNumber and return full attendance history.
 */
exports.getStudentReport = async (req, res, next) => {
  try {
    const { query } = req.query;
    if (!query || !query.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Search query (student name or register number) is required.',
      });
    }

    const trimmed = query.trim();
    const student = await Student.findOne({
      $or: [
        { registerNumber: { $regex: `^${trimmed}$`, $options: 'i' } },
        { registerNumber: { $regex: trimmed, $options: 'i' } },
        { name: { $regex: trimmed, $options: 'i' } },
      ],
    }).lean();

    if (!student) {
      return res.status(404).json({
        success: false,
        message: `No student found matching "${trimmed}".`,
      });
    }

    const records = await AttendanceRecord.find({ studentId: student._id })
      .sort({ date: -1 })
      .lean();

    const totalClasses = records.length;
    const presentCount = records.filter(
      (r) => r.status === 'Present' || r.status === 'Late'
    ).length;
    const absentCount = records.filter((r) => r.status === 'Absent').length;
    const excusedCount = records.filter((r) => r.status === 'Excused').length;
    const percentage =
      totalClasses > 0 ? Number(((presentCount / totalClasses) * 100).toFixed(2)) : 0;

    res.json({
      success: true,
      data: {
        student,
        summary: {
          totalClasses,
          presentCount,
          absentCount,
          excusedCount,
          percentage,
        },
        history: records,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/reports/export?format=csv|excel&type=daily|monthly&date=&month=&grade=&section=
 */
exports.exportReport = async (req, res, next) => {
  try {
    const { format = 'csv', type = 'monthly', date, month, grade, section } = req.query;

    let rows = [];
    let columns = [];
    let filename = `attendance_${type}_report`;

    if (type === 'daily') {
      if (!date) {
        return res.status(400).json({ success: false, message: 'Date is required for daily export.' });
      }
      const targetDate = new Date(date);
      const startOfDay = new Date(targetDate);
      startOfDay.setUTCHours(0, 0, 0, 0);
      const endOfDay = new Date(targetDate);
      endOfDay.setUTCHours(23, 59, 59, 999);

      const records = await AttendanceRecord.find({
        date: { $gte: startOfDay, $lte: endOfDay },
      })
        .populate('studentId', 'name registerNumber grade section')
        .lean();

      rows = records
        .filter((r) => {
          if (!r.studentId) return false;
          if (grade && r.studentId.grade !== grade) return false;
          if (section && r.studentId.section !== section) return false;
          return true;
        })
        .map((r) => ({
          registerNumber: r.studentId.registerNumber,
          name: r.studentId.name,
          grade: r.studentId.grade,
          section: r.studentId.section,
          status: r.status,
          remarks: r.remarks || '',
        }));

      columns = [
        { header: 'Register No', key: 'registerNumber', width: 15 },
        { header: 'Student Name', key: 'name', width: 25 },
        { header: 'Grade', key: 'grade', width: 10 },
        { header: 'Section', key: 'section', width: 10 },
        { header: 'Status', key: 'status', width: 12 },
        { header: 'Remarks', key: 'remarks', width: 25 },
      ];
      filename = `daily_attendance_${date}`;
    } else {
      const targetMonth = month || new Date().toISOString().slice(0, 7);
      const [year, mon] = targetMonth.split('-').map(Number);
      const startDate = new Date(Date.UTC(year, mon - 1, 1, 0, 0, 0));
      const endDate = new Date(Date.UTC(year, mon, 0, 23, 59, 59, 999));

      const studentFilter = { status: 'Active' };
      if (grade) studentFilter.grade = grade;
      if (section) studentFilter.section = section;

      const students = await Student.find(studentFilter).lean();
      const studentIds = students.map((s) => s._id);

      const stats = await AttendanceRecord.aggregate([
        {
          $match: {
            studentId: { $in: studentIds },
            date: { $gte: startDate, $lte: endDate },
          },
        },
        {
          $group: {
            _id: '$studentId',
            totalDays: { $sum: 1 },
            presentDays: {
              $sum: { $cond: [{ $in: ['$status', ['Present', 'Late']] }, 1, 0] },
            },
            absentDays: {
              $sum: { $cond: [{ $eq: ['$status', 'Absent'] }, 1, 0] },
            },
          },
        },
      ]);

      const statsMap = new Map();
      stats.forEach((s) => statsMap.set(String(s._id), s));

      rows = students.map((student) => {
        const rec = statsMap.get(String(student._id)) || {
          totalDays: 0,
          presentDays: 0,
          absentDays: 0,
        };
        const percentage =
          rec.totalDays > 0 ? Number(((rec.presentDays / rec.totalDays) * 100).toFixed(2)) : 0;

        return {
          registerNumber: student.registerNumber,
          name: student.name,
          grade: student.grade,
          section: student.section,
          totalDays: rec.totalDays,
          presentDays: rec.presentDays,
          absentDays: rec.absentDays,
          percentage: `${percentage}%`,
        };
      });

      columns = [
        { header: 'Register No', key: 'registerNumber', width: 15 },
        { header: 'Student Name', key: 'name', width: 25 },
        { header: 'Grade', key: 'grade', width: 10 },
        { header: 'Section', key: 'section', width: 10 },
        { header: 'Total Days', key: 'totalDays', width: 12 },
        { header: 'Present Days', key: 'presentDays', width: 14 },
        { header: 'Absent Days', key: 'absentDays', width: 13 },
        { header: 'Percentage', key: 'percentage', width: 14 },
      ];
      filename = `monthly_attendance_${targetMonth}`;
    }

    await AuditLog.create({
      action: 'EXPORT_REPORT',
      module: 'Reports',
      performedBy: 'Admin',
      userRole: 'Admin',
      details: `Exported ${type} report as ${format.toUpperCase()} (${rows.length} rows)`,
    });

    if (format === 'excel') {
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet('Attendance Report');
      sheet.columns = columns;
      sheet.addRows(rows);

      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
      res.setHeader('Content-Disposition', `attachment; filename=${filename}.xlsx`);
      await workbook.xlsx.write(res);
      return res.end();
    }

    // Default: CSV
    const headers = columns.map((c) => c.header).join(',');
    const csvLines = rows.map((row) =>
      columns
        .map((c) => {
          const val = row[c.key] !== undefined && row[c.key] !== null ? String(row[c.key]) : '';
          return `"${val.replace(/"/g, '""')}"`;
        })
        .join(',')
    );
    const csvContent = [headers, ...csvLines].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=${filename}.csv`);
    return res.send(csvContent);
  } catch (error) {
    next(error);
  }
};
