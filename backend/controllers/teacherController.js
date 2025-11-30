// controllers/teacherController.js

const Mark = require('../models/Mark');
const Correction = require('../models/Correction');
const Attendance = require('../models/Attendance');
const { parseExcelFile } = require('../utils/excelParser');
const csv = require("csv-parser");
const fs = require("fs");
const path = require("path");

/* ---------------------------------------------------
   UPLOAD MARKS FROM EXCEL
-----------------------------------------------------*/
exports.uploadMarks = async (req, res) => {
  try {
    if (!req.file)
      return res.status(400).json({ message: "No file uploaded" });

    const filePath = req.file.path;
    const fileName = req.file.filename;

    const rows = parseExcelFile(filePath);
    const docs = [];

    rows.forEach(r => {
      if (!r.name || !r.subject || r.marks == null) return;

      docs.push({
        studentName: r.name,
        subject: r.subject,
        marks: Number(r.marks),
        roll: r.roll || "",
        uploadedBy: req.user._id,
        fileName,
        uploadedAt: new Date()
      });
    });

    await Mark.insertMany(docs);

    res.json({
      message: "Excel uploaded",
      inserted: docs.length
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Excel upload failed" });
  }
};


/* ---------------------------------------------------
   UPLOAD MARKS FROM CSV (AUTOMATIC COLUMN DETECT)
-----------------------------------------------------*/
exports.uploadMarksFromCSV = async (req, res) => {
  try {
    if (!req.file)
      return res.status(400).json({ message: "No CSV uploaded" });

    const filePath = req.file.path;
    const fileName = req.file.filename;

    const results = [];
    let processedRows = 0;
    let validRows = 0;
    let columnMapping = {};

    fs.createReadStream(filePath)
      .pipe(csv())
      .on("data", (row) => {
        processedRows++;

        // Auto detect columns
        if (processedRows === 1) {
          const columns = Object.keys(row);

          columnMapping.name = columns.find(col =>
            col.toLowerCase().includes('name')
          );

          columnMapping.subject = columns.find(col =>
            col.toLowerCase().includes('subject')
          );

          columnMapping.marks = columns.find(col =>
            col.toLowerCase().includes('mark') ||
            col.toLowerCase().includes('score')
          );

          columnMapping.roll = columns.find(col =>
            col.toLowerCase().includes('roll') ||
            col.toLowerCase().includes('email')
          );
        }

        const name = row[columnMapping.name];
        const subject = row[columnMapping.subject];
        const marks = row[columnMapping.marks];
        const roll = row[columnMapping.roll];

        if (!name || !subject || marks == null) return;

        const marksNum = Number(marks);
        if (isNaN(marksNum)) return;

        results.push({
          studentName: name.toString().trim(),
          subject,
          marks: marksNum,
          roll: roll ? roll.toString().trim() : "",
          uploadedBy: req.user._id,
          fileName,
          uploadedAt: new Date()
        });

        validRows++;
      })
      .on("end", async () => {
        if (results.length > 0) {
          await Mark.insertMany(results);
        }

        res.json({
          message: results.length > 0 ? "CSV upload successful" : "No valid data found",
          inserted: results.length,
          totalRows: processedRows,
          fileName
        });
      })
      .on("error", (error) => {
        res.status(500).json({
          message: "CSV parsing failed",
          error: error.message
        });
      });

  } catch (err) {
    res.status(500).json({
      message: "CSV upload failed",
      error: err.message
    });
  }
};



/* ---------------------------------------------------
   UPLOADED FILE LIST
-----------------------------------------------------*/
exports.getUploadedFiles = async (req, res) => {
  try {
    const files = await Mark.aggregate([
      { $match: { uploadedBy: req.user._id } },
      {
        $group: {
          _id: "$fileName",
          fileName: { $first: "$fileName" },
          count: { $sum: 1 },
          latestUpload: { $max: "$uploadedAt" }
        }
      },
      { $sort: { latestUpload: -1 } }
    ]);

    res.json(files);
  } catch (err) {
    res.status(500).json({ message: "Error fetching files" });
  }
};



/* ---------------------------------------------------
   DELETE UPLOADED FILE
-----------------------------------------------------*/
exports.deleteUploadedFile = async (req, res) => {
  try {
    const { fileName } = req.params;
    await Mark.deleteMany({ fileName, uploadedBy: req.user._id });

    const filePath = path.join(__dirname, "..", "uploads", fileName);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    res.json({ message: "File deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete file" });
  }
};



/* ---------------------------------------------------
   FILE PREVIEW (CSV → HTML TABLE)
-----------------------------------------------------*/
exports.getFileData = async (req, res) => {
  try {
    const { fileName } = req.params;
    const filePath = path.join(__dirname, "..", "uploads", fileName);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: "File not found" });
    }

    const ext = path.extname(fileName).toLowerCase();

    if (ext === ".csv") {
      const results = [];

      fs.createReadStream(filePath)
        .pipe(csv())
        .on("data", (data) => results.push(data))
        .on("end", () => {
          let html = `<html><body><h1>${fileName}</h1><table border="1" cellpadding="8"><tr>`;

          const headers = Object.keys(results[0] || {});
          headers.forEach(h => html += `<th>${h}</th>`);
          html += `</tr>`;

          results.forEach(row => {
            html += `<tr>`;
            headers.forEach(h => {
              html += `<td>${row[h] ?? ""}</td>`;
            });
            html += `</tr>`;
          });

          html += `</table></body></html>`;

          res.setHeader("Content-Type", "text/html");
          return res.send(html);
        });

    } else {
      return res.download(filePath);
    }

  } catch (err) {
    res.status(500).json({ message: "Error reading file" });
  }
};



/* ---------------------------------------------------
   GET CORRECTION REQUESTS
-----------------------------------------------------*/
exports.getCorrections = async (req, res) => {
  try {
    const corrections = await Correction.aggregate([
      {
        $lookup: {
          from: "marks",
          localField: "markId",
          foreignField: "_id",
          as: "markDetails"
        }
      },
      { $unwind: "$markDetails" },
      {
        $match: {
          "markDetails.uploadedBy": req.user._id,
          status: "pending"
        }
      }
    ]);

    res.json(corrections);
  } catch (err) {
    res.status(500).json({ message: "Error fetching correction requests" });
  }
};



/* ---------------------------------------------------
   RESOLVE CORRECTION REQUEST
-----------------------------------------------------*/
exports.resolveCorrection = async (req, res) => {
  try {
    const { id } = req.params;
    const { action } = req.body;

    const correction = await Correction.findById(id).populate("markId");
    if (!correction) return res.status(404).json({ message: "Not found" });

    if (action === "approve") {
      await Mark.findByIdAndUpdate(correction.markId._id, {
        marks: correction.requestedMarks
      });
    }

    correction.status = action;
    correction.resolvedAt = new Date();
    correction.resolvedBy = req.user._id;
    await correction.save();

    res.json({ message: "Correction processed" });

  } catch (err) {
    res.status(500).json({ message: "Error resolving correction" });
  }
};



/* ---------------------------------------------------
   MARK ATTENDANCE
-----------------------------------------------------*/
exports.markAttendance = async (req, res) => {
  try {
    const { studentEmail, subject, date, status } = req.body;

    if (!studentEmail || !subject || !date || !status) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const record = new Attendance({
      studentEmail,
      subject,
      date,
      status,
      markedBy: req.user._id
    });

    await record.save();
    res.json({ message: "Attendance marked" });

  } catch (err) {
    res.status(500).json({ message: "Error marking attendance" });
  }
};


/* ---------------------------------------------------
   VIEW ATTENDANCE (FOR TEACHERS & STUDENTS) - UPDATED
-----------------------------------------------------*/
exports.viewAttendance = async (req, res) => {
  try {
    const { studentEmail, subject, startDate, endDate } = req.query;
    const user = req.user;
    
    let filter = {};

    // If user is student, show only their attendance
    if (user.role === 'student') {
      filter.studentEmail = user.email;
    }
    // If user is teacher, they can filter by student or subject
    else if (user.role === 'teacher') {
      if (studentEmail && studentEmail !== 'all') {
        filter.studentEmail = studentEmail;
      }
      if (subject && subject !== 'all') {
        filter.subject = subject;
      }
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

    // Calculate attendance summary
    const totalRecords = attendance.length;
    const presentCount = attendance.filter(a => a.status === 'present').length;
    const absentCount = attendance.filter(a => a.status === 'absent').length;
    const presentPercentage = totalRecords > 0 ? ((presentCount / totalRecords) * 100).toFixed(2) : 0;

    // Get unique students and subjects for teacher filters
    let filterOptions = {};
    if (user.role === 'teacher') {
      const uniqueStudents = await Attendance.distinct('studentEmail');
      const uniqueSubjects = await Attendance.distinct('subject');
      filterOptions = {
        students: uniqueStudents,
        subjects: uniqueSubjects
      };
    }

    res.json({
      attendance,
      summary: {
        totalRecords,
        presentCount,
        absentCount,
        presentPercentage
      },
      userRole: user.role,
      filterOptions
    });

  } catch (err) {
    console.error("Attendance View Error:", err);
    res.status(500).json({ message: "Error fetching attendance records" });
  }
};