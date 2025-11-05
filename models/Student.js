const mongoose = require('mongoose');

// Student Schema for One-to-One relationship with Profile
const studentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 50
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  age: {
    type: Number,
    required: true,
    min: 16,
    max: 100
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual field to get the student's profile
studentSchema.virtual('profile', {
  ref: 'Profile',
  localField: '_id',
  foreignField: 'studentId',
  justOne: true
});

// Virtual field to get student's enrollments
studentSchema.virtual('enrollments', {
  ref: 'Enrollment',
  localField: '_id',
  foreignField: 'studentId'
});

// Index for better query performance
studentSchema.index({ email: 1 });
studentSchema.index({ name: 1 });

// Instance method to get student with profile
studentSchema.methods.getWithProfile = async function() {
  return await this.populate('profile');
};

// Static method to find student by email
studentSchema.statics.findByEmail = function(email) {
  return this.findOne({ email: email.toLowerCase() });
};

// Pre-save middleware to ensure email is lowercase
studentSchema.pre('save', function(next) {
  if (this.email) {
    this.email = this.email.toLowerCase();
  }
  next();
});

module.exports = mongoose.model('Student', studentSchema);
