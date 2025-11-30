// controllers/studentController.js

const Mark = require("../models/Mark");
const Correction = require("../models/Correction");
const Attendance = require("../models/Attendance");

/* ---------------------------------------------------
   GET MARKS (FOR LOGGED-IN STUDENT)
-----------------------------------------------------*/
exports.viewMarks = async (req, res) => {
  try {
    const email = req.user.email;

    const marks = await Mark.find({ roll: email }).sort({ uploadedAt: -1 });

    res.json(marks);
  } catch (err) {
    console.error("Marks Fetch Error:", err);
    res.status(500).json({ message: "Error fetching marks" });
  }
};

/* ---------------------------------------------------
   VIEW ALL SENT CORRECTION REQUESTS
-----------------------------------------------------*/
exports.getStudentCorrections = async (req, res) => {
  try {
    const requests = await Correction.find({ studentId: req.user._id })
      .populate("markId")
      .sort({ requestedAt: -1 });

    res.json(requests);
  } catch (err) {
    console.error("Student Correction Fetch Error:", err);
    res.status(500).json({ message: "Error fetching correction requests" });
  }
};

/* ---------------------------------------------------
   REQUEST CORRECTION FOR A MARK ENTRY
-----------------------------------------------------*/
exports.applyCorrection = async (req, res) => {
  try {
    const { markId, requestedMarks, reason } = req.body;

    if (!markId || requestedMarks == null || !reason) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const mark = await Mark.findById(markId);
    if (!mark) {
      return res.status(404).json({ message: "Mark entry not found" });
    }

    const newRequest = new Correction({
      studentId: req.user._id,
      markId,
      requestedMarks,
      reason,
      status: "pending",
      requestedAt: new Date(),
    });

    await newRequest.save();

    res.json({ message: "Correction request submitted" });
  } catch (err) {
    console.error("Correction Request Error:", err);
    res.status(500).json({ message: "Error submitting correction request" });
  }
};

/* ---------------------------------------------------
   GET MY ATTENDANCE 
-----------------------------------------------------*/




/* ---------------------------------------------------
   VIEW ATTENDANCE WITH FILTERS (ENHANCED)
-----------------------------------------------------*/
/* ---------------------------------------------------
   GET MY ATTENDANCE (UPDATED)
-----------------------------------------------------*/
exports.getAttendance = async (req, res) => {
  try {
    const email = req.user.email;
    const { subject, startDate, endDate } = req.query;
    
    let filter = { studentEmail: email };

    // Subject filter
    if (subject && subject !== 'all') {
      filter.subject = subject;
    }

    // Date range filter
    if (startDate && endDate) {
      filter.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const attendance = await Attendance.find(filter)
      .populate('markedBy', 'name email')
      .sort({ date: -1, subject: 1 });

    // Calculate attendance summary for student
    const totalRecords = attendance.length;
    const presentCount = attendance.filter(a => a.status === 'present').length;
    const absentCount = attendance.filter(a => a.status === 'absent').length;
    const presentPercentage = totalRecords > 0 ? ((presentCount / totalRecords) * 100).toFixed(2) : 0;

    // Get unique subjects for filter options
    const uniqueSubjects = await Attendance.distinct('subject', { studentEmail: email });

    res.json({
      attendance,
      summary: {
        totalRecords,
        presentCount,
        absentCount,
        presentPercentage
      },
      filterOptions: {
        subjects: uniqueSubjects
      }
    });

  } catch (err) {
    console.error("Attendance Fetch Error:", err);
    res.status(500).json({ message: "Error fetching attendance" });
  }
};