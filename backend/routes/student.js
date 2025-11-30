// backend/routes/student.js

const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");

// import controller
const {
  viewMarks,
  getStudentCorrections,
  applyCorrection,
  getAttendance,
} = require("../controllers/studentController");

// Student Routes
router.get("/marks", auth, viewMarks);
router.get("/corrections", auth, getStudentCorrections);
router.post("/corrections", auth, applyCorrection);
// router.get("/attendance", auth, getAttendance);

router.get('/attendance', auth, getAttendance);

module.exports = router;
