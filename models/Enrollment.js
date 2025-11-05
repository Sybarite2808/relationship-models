const mongoose = require('mongoose');

// Enrollment Schema - Junction table for Many-to-Many relationship between Students and Courses
const enrollmentSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  enrollmentDate: {
    type: Date,
    default: Date.now,
    required: true
  },
  status: {
    type: String,
    enum: ['enrolled', 'dropped', 'completed', 'pending'],
    default: 'enrolled'
  },
  grade: {
    type: String,
    enum: ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'F', null],
    default: null
  },
  midtermScore: {
    type: Number,
    min: 0,
    max: 100,
    default: null
  },
  finalScore: {
    type: Number,
    min: 0,
    max: 100,
    default: null
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound index to ensure a student can't enroll in the same course twice
enrollmentSchema.index({ studentId: 1, courseId: 1 }, { unique: true });

// Individual indexes for better query performance
enrollmentSchema.index({ studentId: 1 });
enrollmentSchema.index({ courseId: 1 });
enrollmentSchema.index({ status: 1 });
enrollmentSchema.index({ enrollmentDate: 1 });

// Virtual field to get the associated student
enrollmentSchema.virtual('student', {
  ref: 'Student',
  localField: 'studentId',
  foreignField: '_id',
  justOne: true
});

// Virtual field to get the associated course
enrollmentSchema.virtual('course', {
  ref: 'Course',
  localField: 'courseId',
  foreignField: '_id',
  justOne: true
});

// Virtual field to calculate overall score
enrollmentSchema.virtual('overallScore').get(function() {
  if (this.midtermScore !== null && this.finalScore !== null) {
    return Math.round((this.midtermScore * 0.4) + (this.finalScore * 0.6));
  }
  return null;
});

// Instance method to get enrollment with student and course details
enrollmentSchema.methods.getFullDetails = async function() {
  return await this.populate(['student', 'course']);
};

// Static method to find enrollments by student
enrollmentSchema.statics.findByStudent = function(studentId) {
  return this.find({ studentId }).populate('course');
};

// Static method to find enrollments by course
enrollmentSchema.statics.findByCourse = function(courseId) {
  return this.find({ courseId }).populate('student');
};

// Static method to find active enrollments
enrollmentSchema.statics.findActiveEnrollments = function() {
  return this.find({ status: 'enrolled' });
};

// Static method to get student's course count
enrollmentSchema.statics.getStudentCourseCount = function(studentId) {
  return this.countDocuments({ studentId, status: 'enrolled' });
};

// Static method to get course enrollment count
enrollmentSchema.statics.getCourseEnrollmentCount = function(courseId) {
  return this.countDocuments({ courseId, status: 'enrolled' });
};

// Pre-save middleware to validate enrollment
enrollmentSchema.pre('save', function(next) {
  // Check if trying to set grade without scores
  if (this.grade && (!this.midtermScore || !this.finalScore)) {
    return next(new Error('Both midterm and final scores are required to assign a grade'));
  }
  next();
});

// Post-save middleware to log enrollment
enrollmentSchema.post('save', function(doc) {
  console.log(`📚 New enrollment created: Student ${doc.studentId} enrolled in course ${doc.courseId}`);
});

module.exports = mongoose.model('Enrollment', enrollmentSchema);
