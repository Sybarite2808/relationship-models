const mongoose = require('mongoose');

// Teacher Schema for One-to-Many relationship with Course
const teacherSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 50
  },
  subject: {
    type: String,
    required: true,
    enum: [
      'Computer Science',
      'Mathematics',
      'Physics',
      'Chemistry',
      'Biology',
      'English',
      'History',
      'Geography',
      'Art',
      'Music',
      'Physical Education'
    ]
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  department: {
    type: String,
    required: true
  },
  experience: {
    type: Number,
    min: 0,
    max: 50,
    default: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual field to get teacher's courses
teacherSchema.virtual('courses', {
  ref: 'Course',
  localField: '_id',
  foreignField: 'teacherId'
});

// Virtual field to get course count
teacherSchema.virtual('courseCount', {
  ref: 'Course',
  localField: '_id',
  foreignField: 'teacherId',
  count: true
});

// Index for better query performance
teacherSchema.index({ email: 1 });
teacherSchema.index({ subject: 1 });
teacherSchema.index({ department: 1 });

// Instance method to get teacher with courses
teacherSchema.methods.getWithCourses = async function() {
  return await this.populate('courses');
};

// Static method to find teachers by subject
teacherSchema.statics.findBySubject = function(subject) {
  return this.find({ subject });
};

// Static method to find teacher by email
teacherSchema.statics.findByEmail = function(email) {
  return this.findOne({ email: email.toLowerCase() });
};

// Pre-save middleware to ensure email is lowercase
teacherSchema.pre('save', function(next) {
  if (this.email) {
    this.email = this.email.toLowerCase();
  }
  next();
});

module.exports = mongoose.model('Teacher', teacherSchema);
