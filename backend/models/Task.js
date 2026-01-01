const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  judul: {
    type: String,
    required: [true, 'Judul is required'],
    trim: true
  },
  deskripsi: {
    type: String,
    trim: true,
    default: ''
  },
  mataKuliah: {
    type: String,
    required: [true, 'Mata kuliah is required'],
    trim: true
  },
  deadline: {
    type: Date,
    required: [true, 'Deadline is required']
  },
  status: {
    type: String,
    enum: ['pending', 'completed'],
    default: 'pending'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  notificationSent: {
    day3: {
      type: Boolean,
      default: false
    },
    day1: {
      type: Boolean,
      default: false
    },
    dayOf: {
      type: Boolean,
      default: false
    }
  }
}, {
  timestamps: true
});

// Index for faster queries
taskSchema.index({ userId: 1, deadline: 1 });

module.exports = mongoose.model('Task', taskSchema);
