const Student = require('../models/Student');
const Profile = require('../models/Profile');
const Enrollment = require('../models/Enrollment');

class StudentController {
  
  // Create a new student
  static async createStudent(data) {
    try {
      console.time('createStudent');
      const student = new Student(data);
      await student.save();
      console.timeEnd('createStudent');
      console.log(`✅ Student created: ${student.name}`);
      return student;
    } catch (error) {
      console.error('❌ Error creating student:', error.message);
      throw error;
    }
  }

  // Create student with profile (One-to-One relationship)
  static async createStudentWithProfile(studentData, profileData) {
    try {
      console.time('createStudentWithProfile');
      
      // Create student first
      const student = await this.createStudent(studentData);
      
      // Create profile with reference to student
      const profile = new Profile({
        ...profileData,
        studentId: student._id
      });
      await profile.save();
      
      console.timeEnd('createStudentWithProfile');
      console.log(`✅ Student with profile created: ${student.name}`);
      
      return { student, profile };
    } catch (error) {
      console.error('❌ Error creating student with profile:', error.message);
      throw error;
    }
  }

  // Get all students
  static async getAllStudents(options = {}) {
    try {
      console.time('getAllStudents');
      
      let query = Student.find({});
      
      if (options.lean) {
        query = query.lean();
      }
      
      if (options.select) {
        query = query.select(options.select);
      }
      
      if (options.withProfile) {
        query = query.populate('profile');
      }
      
      const students = await query;
      console.timeEnd('getAllStudents');
      
      return students;
    } catch (error) {
      console.error('❌ Error fetching students:', error.message);
      throw error;
    }
  }

  // Get student by ID with profile (One-to-One relationship)
  static async getStudentWithProfile(studentId, options = {}) {
    try {
      console.time('getStudentWithProfile');
      
      let query = Student.findById(studentId);
      
      if (options.lean) {
        query = query.lean();
      }
      
      if (options.select) {
        query = query.select(options.select);
      }
      
      // Populate profile
      query = query.populate('profile');
      
      const student = await query;
      console.timeEnd('getStudentWithProfile');
      
      if (!student) {
        throw new Error('Student not found');
      }
      
      return student;
    } catch (error) {
      console.error('❌ Error fetching student with profile:', error.message);
      throw error;
    }
  }

  // Get student's enrolled courses (Many-to-Many relationship)
  static async getStudentCourses(studentId, options = {}) {
    try {
      console.time('getStudentCourses');
      
      let query = Enrollment.find({ studentId, status: 'enrolled' });
      
      if (options.lean) {
        query = query.lean();
      }
      
      // Populate course details
      query = query.populate({
        path: 'course',
        populate: {
          path: 'teacher',
          select: 'name subject'
        }
      });
      
      const enrollments = await query;
      console.timeEnd('getStudentCourses');
      
      return enrollments;
    } catch (error) {
      console.error('❌ Error fetching student courses:', error.message);
      throw error;
    }
  }

  // Update student
  static async updateStudent(studentId, updateData) {
    try {
      console.time('updateStudent');
      
      const student = await Student.findByIdAndUpdate(
        studentId,
        updateData,
        { new: true, runValidators: true }
      );
      
      console.timeEnd('updateStudent');
      
      if (!student) {
        throw new Error('Student not found');
      }
      
      console.log(`✅ Student updated: ${student.name}`);
      return student;
    } catch (error) {
      console.error('❌ Error updating student:', error.message);
      throw error;
    }
  }

  // Delete student and associated profile
  static async deleteStudent(studentId) {
    try {
      console.time('deleteStudent');
      
      // Delete student's profile first
      await Profile.findOneAndDelete({ studentId });
      
      // Delete student's enrollments
      await Enrollment.deleteMany({ studentId });
      
      // Delete student
      const student = await Student.findByIdAndDelete(studentId);
      
      console.timeEnd('deleteStudent');
      
      if (!student) {
        throw new Error('Student not found');
      }
      
      console.log(`✅ Student and associated data deleted: ${student.name}`);
      return student;
    } catch (error) {
      console.error('❌ Error deleting student:', error.message);
      throw error;
    }
  }

  // Find student by email
  static async findByEmail(email) {
    try {
      console.time('findStudentByEmail');
      const student = await Student.findByEmail(email).populate('profile');
      console.timeEnd('findStudentByEmail');
      return student;
    } catch (error) {
      console.error('❌ Error finding student by email:', error.message);
      throw error;
    }
  }

  // Get student statistics
  static async getStudentStats() {
    try {
      console.time('getStudentStats');
      
      const totalStudents = await Student.countDocuments();
      const studentsWithProfiles = await Profile.countDocuments();
      const totalEnrollments = await Enrollment.countDocuments({ status: 'enrolled' });
      
      // Age distribution
      const ageStats = await Student.aggregate([
        {
          $group: {
            _id: null,
            averageAge: { $avg: '$age' },
            minAge: { $min: '$age' },
            maxAge: { $max: '$age' }
          }
        }
      ]);
      
      console.timeEnd('getStudentStats');
      
      return {
        totalStudents,
        studentsWithProfiles,
        totalEnrollments,
        ageStatistics: ageStats[0] || {}
      };
    } catch (error) {
      console.error('❌ Error getting student stats:', error.message);
      throw error;
    }
  }

  // Performance comparison method
  static async performanceComparison(studentId) {
    console.log('\n🔍 Performance Comparison: Student Queries');
    console.log('==========================================');
    
    // Test 1: Regular query
    console.time('Regular Query');
    await Student.findById(studentId).populate('profile');
    console.timeEnd('Regular Query');
    
    // Test 2: Lean query
    console.time('Lean Query');
    await Student.findById(studentId).populate('profile').lean();
    console.timeEnd('Lean Query');
    
    // Test 3: Select specific fields
    console.time('Select Fields Query');
    await Student.findById(studentId)
      .select('name email')
      .populate('profile', 'bio hobbies')
      .lean();
    console.timeEnd('Select Fields Query');
    
    // Test 4: Manual query (no populate)
    console.time('Manual Query');
    const student = await Student.findById(studentId).lean();
    const profile = await Profile.findOne({ studentId: student._id }).lean();
    console.timeEnd('Manual Query');
    
    console.log('✅ Performance comparison completed\n');
  }
}

module.exports = StudentController;
