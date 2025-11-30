// backend\models\Attendence.js

const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
    studentEmail: { type: String, required: true },
    date: { type: Date, required: true },
    status: { type: String, enum: ['present','absent'], required: true },
    subject: { type: String, required: true },
    markedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Attendance', AttendanceSchema);
