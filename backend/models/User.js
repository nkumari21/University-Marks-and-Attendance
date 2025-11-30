// backend\models\User.js

const mongoose = require('mongoose');

// models/User.js
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ['student', 'teacher'],
    required: true,
    default: 'student'
  }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
