const mongoose = require('mongoose');

// Course Schema for One-to-Many relationship with Teacher and Many-to-Many with Students
const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    minlength: 5,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    maxlength: 1000
  },
  teacherId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Teacher',
    required: true
  },
  credits: {
    type: Number,
    required: true,
    min: 1,
    max: 6,
    default: 3
  },
  semester: {
    type: String,
    enum: ['Fall', 'Spring', 'Summer'],
    required: true
  },
  year: {
    type: Number,
    required: true,
    min: 2020,
    max: 2030
  },
  capacity: {
    type: Number,
    required: true,
    min: 5,
    max: 200,
    default: 30
  },
  schedule: {
    days: {
      type: [String],
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      required: true
    },
    time: {
      start: String,
      end: String
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual field to get the associated teacher
courseSchema.virtual('teacher', {
  ref: 'Teacher',
  localField: 'teacherId',
  foreignField: '_id',
  justOne: true
});

// Virtual field to get enrolled students through enrollments
courseSchema.virtual('enrollments', {
  ref: 'Enrollment',
  localField: '_id',
  foreignField: 'courseId'
});

// Virtual field to get enrolled students count
courseSchema.virtual('enrollmentCount', {
  ref: 'Enrollment',
  localField: '_id',
  foreignField: 'courseId',
  count: true
});

// Index for better query performance
courseSchema.index({ teacherId: 1 });
courseSchema.index({ semester: 1, year: 1 });
courseSchema.index({ title: 1 });

// Compound index for semester and year queries
courseSchema.index({ semester: 1, year: 1, teacherId: 1 });

// Instance method to get course with teacher
courseSchema.methods.getWithTeacher = async function() {
  return await this.populate('teacher');
};

// Instance method to get enrolled students
courseSchema.methods.getEnrolledStudents = async function() {
  const enrollments = await mongoose.model('Enrollment')
    .find({ courseId: this._id })
    .populate('studentId');
  return enrollments.map(enrollment => enrollment.studentId);
};

// Static method to find courses by teacher
courseSchema.statics.findByTeacher = function(teacherId) {
  return this.find({ teacherId });
};

// Static method to find courses by semester and year
courseSchema.statics.findBySemester = function(semester, year) {
  return this.find({ semester, year });
};

// Pre-save middleware to validate schedule
courseSchema.pre('save', function(next) {
  if (this.schedule && this.schedule.days.length === 0) {
    return next(new Error('At least one day must be selected for the schedule'));
  }
  next();
});

module.exports = mongoose.model('Course', courseSchema);
