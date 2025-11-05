const mongoose = require('mongoose');

// Profile Schema for One-to-One relationship with Student
const profileSchema = new mongoose.Schema({
  bio: {
    type: String,
    required: true,
    maxlength: 500,
    trim: true
  },
  hobbies: {
    type: [String],
    validate: {
      validator: function(hobbies) {
        return hobbies && hobbies.length > 0;
      },
      message: 'At least one hobby is required'
    }
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true,
    unique: true // Ensures one-to-one relationship
  },
  socialMedia: {
    twitter: String,
    linkedin: String,
    github: String
  },
  avatar: {
    type: String,
    default: null
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual field to get the associated student
profileSchema.virtual('student', {
  ref: 'Student',
  localField: 'studentId',
  foreignField: '_id',
  justOne: true
});

// Index for better query performance
profileSchema.index({ studentId: 1 });

// Instance method to get profile with student
profileSchema.methods.getWithStudent = async function() {
  return await this.populate('student');
};

// Static method to find profile by student ID
profileSchema.statics.findByStudentId = function(studentId) {
  return this.findOne({ studentId });
};

// Pre-save middleware to validate hobbies
profileSchema.pre('save', function(next) {
  if (this.hobbies && this.hobbies.length > 0) {
    // Remove empty strings and duplicates
    this.hobbies = [...new Set(this.hobbies.filter(hobby => hobby.trim()))];
  }
  next();
});

module.exports = mongoose.model('Profile', profileSchema);
