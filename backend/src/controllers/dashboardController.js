const Student = require('../models/Student');
const AttendanceRecord = require('../models/AttendanceRecord');
const AttendanceSession = require('../models/AttendanceSession');
const Institution = require('../models/Institution');

/**
 * GET /api/dashboard/stats
 * Returns overall dashboard statistics, daily/monthly summaries, and chart data.
 */
exports.getDashboardStats = async (req, res, next) => {
  try {
    const totalStudents = await Student.countDocuments({ status: 'Active' });
    const institution = await Institution.findOne();
    const threshold = institution ? institution.attendanceThreshold : 75;

    // Find the most recent date with attendance records
    const latestRecord = await AttendanceRecord.findOne().sort({ date: -1 });
    let todayPresent = 0;
    let todayAbsent = 0;
    let latestDate = null;

    if (latestRecord) {
      latestDate = new Date(latestRecord.date);
      const startOfDay = new Date(latestDate);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(latestDate);
      endOfDay.setHours(23, 59, 59, 999);

      const dayCounts = await AttendanceRecord.aggregate([
        { $match: { date: { $gte: startOfDay, $lte: endOfDay } } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]);

      dayCounts.forEach((item) => {
        if (item._id === 'Present' || item._id === 'Late') {
          todayPresent += item.count;
        } else if (item._id === 'Absent') {
          todayAbsent += item.count;
        }
      });
    }

    // Overall attendance percentage across all records
    const overallCounts = await AttendanceRecord.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    let totalPresentAll = 0;
    let totalRecordsAll = 0;
    overallCounts.forEach((item) => {
      totalRecordsAll += item.count;
      if (item._id === 'Present' || item._id === 'Late') {
        totalPresentAll += item.count;
      }
    });

    const overallPercentage =
      totalRecordsAll > 0 ? Number(((totalPresentAll / totalRecordsAll) * 100).toFixed(2)) : 0;

    // Daily trend for the last 14 days with data
    const dailyTrend = await AttendanceRecord.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          present: {
            $sum: { $cond: [{ $in: ['$status', ['Present', 'Late']] }, 1, 0] },
          },
          absent: {
            $sum: { $cond: [{ $eq: ['$status', 'Absent'] }, 1, 0] },
          },
          total: { $sum: 1 },
        },
      },
      { $sort: { _id: -1 } },
      { $limit: 14 },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          date: '$_id',
          present: 1,
          absent: 1,
          total: 1,
          percentage: {
            $round: [{ $multiply: [{ $divide: ['$present', '$total'] }, 100] }, 1],
          },
        },
      },
    ]);

    // Monthly summary
    const monthlySummary = await AttendanceRecord.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$date' } },
          present: {
            $sum: { $cond: [{ $in: ['$status', ['Present', 'Late']] }, 1, 0] },
          },
          absent: {
            $sum: { $cond: [{ $eq: ['$status', 'Absent'] }, 1, 0] },
          },
          total: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          month: '$_id',
          present: 1,
          absent: 1,
          total: 1,
          percentage: {
            $round: [{ $multiply: [{ $divide: ['$present', '$total'] }, 100] }, 1],
          },
        },
      },
    ]);

    // Recent sessions
    const recentSessions = await AttendanceSession.find()
      .sort({ date: -1 })
      .limit(5)
      .lean();

    res.json({
      success: true,
      data: {
        institutionName: institution ? institution.name : 'School Attendance System',
        threshold,
        totalStudents,
        todayPresent,
        todayAbsent,
        latestDate,
        overallPercentage,
        dailyTrend,
        monthlySummary,
        recentSessions,
      },
    });
  } catch (error) {
    next(error);
  }
};
