const Institution = require('../models/Institution');
const AuditLog = require('../models/AuditLog');

/**
 * GET /api/settings/threshold
 */
exports.getThresholdSettings = async (req, res, next) => {
  try {
    let institution = await Institution.findOne();
    if (!institution) {
      institution = await Institution.create({
        name: 'Greenfield Academy',
        code: 'GFA-001',
        attendanceThreshold: 75,
      });
    }

    res.json({
      success: true,
      data: institution,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/settings/threshold
 */
exports.updateThresholdSettings = async (req, res, next) => {
  try {
    const { attendanceThreshold, workingDaysPerMonth, updatedBy = 'Admin' } = req.body;

    if (
      attendanceThreshold === undefined ||
      Number.isNaN(Number(attendanceThreshold)) ||
      Number(attendanceThreshold) < 0 ||
      Number(attendanceThreshold) > 100
    ) {
      return res.status(400).json({
        success: false,
        message: 'Attendance threshold must be a number between 0 and 100.',
      });
    }

    let institution = await Institution.findOne();
    const previousThreshold = institution ? institution.attendanceThreshold : 75;

    if (!institution) {
      institution = await Institution.create({
        attendanceThreshold: Number(attendanceThreshold),
        workingDaysPerMonth: workingDaysPerMonth ? Number(workingDaysPerMonth) : 22,
        updatedBy,
      });
    } else {
      institution.attendanceThreshold = Number(attendanceThreshold);
      if (workingDaysPerMonth !== undefined) {
        institution.workingDaysPerMonth = Number(workingDaysPerMonth);
      }
      institution.updatedBy = updatedBy;
      await institution.save();
    }

    await AuditLog.create({
      action: 'UPDATE_THRESHOLD',
      module: 'Settings',
      performedBy: updatedBy,
      userRole: 'Admin',
      details: `Updated attendance threshold from ${previousThreshold}% to ${institution.attendanceThreshold}%`,
    });

    res.json({
      success: true,
      message: 'Attendance threshold updated successfully.',
      data: institution,
    });
  } catch (error) {
    next(error);
  }
};
