//models/Mark.js

const mongoose = require('mongoose');

const MarkSchema = new mongoose.Schema({
  studentName: String,
  roll: String,
  subject: String,
  marks: Number,
  fileName: String,
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  uploadedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Mark", MarkSchema);
