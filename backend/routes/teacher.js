// backend/routes/teacher.js

const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { allowRole } = require('../middleware/rbac');
const multer = require('multer');
const path = require("path");

// ----------------------
// Multer Disk Storage
// ----------------------
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + "-" + file.originalname)
});
const upload = multer({ storage });

// ----------------------
// Controllers
// ----------------------
const teacherController = require('../controllers/teacherController');   // <-- FIXED

const {
  uploadMarks,
  uploadMarksFromCSV,
  getCorrections,
  resolveCorrection,
  getUploadedFiles,
  deleteUploadedFile,
  getFileData,
  markAttendance,  
  viewAttendance                 
} = teacherController;

// ----------------------
// Routes
// ----------------------

// Upload Excel
router.post(
  "/upload-marks",
  auth,
  allowRole("teacher"),
  upload.single("file"),
  uploadMarks
);

// Upload CSV
router.post(
  "/upload-csv",
  auth,
  allowRole("teacher"),
  upload.single("file"),
  uploadMarksFromCSV
);

// Get uploaded files
router.get(
  "/uploaded-files",
  auth,
  allowRole("teacher"),
  getUploadedFiles
);

// DELETE uploaded file
router.delete(
  "/uploaded-file/:fileName",
  auth,
  allowRole("teacher"),
  deleteUploadedFile
);

// GET file content (preview)
router.get(
  "/file-data/:fileName",
  auth,
  allowRole("teacher"),
  getFileData
);

// ----------------------
// CORRECTION ROUTES
// ----------------------

// Get correction requests for teacher
router.get(
  "/corrections",
  auth,
  allowRole("teacher"),
  getCorrections
);

// Resolve correction request
router.put(
  "/corrections/:id",
  auth,
  allowRole("teacher"),
  resolveCorrection
);

// ----------------------
// ATTENDANCE ROUTE
// ----------------------

router.post(
  '/attendance',
  auth,
  allowRole('teacher'),
  markAttendance
);


router.get('/view-attendance', auth, viewAttendance);


module.exports = router;


