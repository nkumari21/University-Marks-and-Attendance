//models/correction.js


const mongoose = require('mongoose');

const CorrectionSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  markId: { type: mongoose.Schema.Types.ObjectId, ref: 'Mark' },
  requestedMarks: { type: Number },
  reason: { type: String },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  createdAt: { type: Date, default: Date.now },
  resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  resolvedAt: { type: Date }
});

module.exports = mongoose.model('Correction', CorrectionSchema);
