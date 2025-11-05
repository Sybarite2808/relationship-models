const Enrollment = require('../models/Enrollment');
const Student = require('../models/Student');
const Course = require('../models/Course');

class EnrollmentController {

  // Enroll a student in a course (Many-to-Many relationship)
  static async enrollStudent(studentId, courseId) {
    try {
      console.time('enrollStudent');
      
      // Check if student exists
      const student = await Student.findById(studentId);
      if (!student) {
        throw new Error('Student not found');
      }
      
      // Check if course exists
      const course = await Course.findById(courseId);
      if (!course) {
        throw new Error('Course not found');
      }
      
      // Check if student is already enrolled
      const existingEnrollment = await Enrollment.findOne({
        studentId,
        courseId,
        status: 'enrolled'
      });
      
      if (existingEnrollment) {
        throw new Error('Student is already enrolled in this course');
      }
      
      // Check course capacity
      const currentEnrollments = await Enrollment.countDocuments({
        courseId,
        status: 'enrolled'
      });
      
      if (currentEnrollments >= course.capacity) {
        throw new Error('Course is at full capacity');
      }
      
      // Create enrollment
      const enrollment = new Enrollment({
        studentId,
        courseId,
        enrollmentDate: new Date()
      });
      
      await enrollment.save();
      console.timeEnd('enrollStudent');
      
      console.log(`✅ Student enrolled: ${student.name} → ${course.title}`);
      return enrollment;
    } catch (error) {
      console.error('❌ Error enrolling student:', error.message);
      throw error;
    }
  }

  // Get all courses a student is enrolled in
  static async getStudentCourses(studentId, options = {}) {
    try {
      console.time('getStudentCourses');
      
      let query = Enrollment.findByStudent(studentId);
      
      if (options.status) {
        query = query.where('status').equals(options.status);
      }
      
      if (options.lean) {
        query = query.lean();
      }
      
      // Populate course and teacher details
      query = query.populate({
        path: 'course',
        populate: {
          path: 'teacher',
          select: 'name subject department'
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

  // Get all students enrolled in a course
  static async getCourseStudents(courseId, options = {}) {
    try {
      console.time('getCourseStudents');
      
      let query = Enrollment.findByCourse(courseId);
      
      if (options.status) {
        query = query.where('status').equals(options.status);
      }
      
      if (options.lean) {
        query = query.lean();
      }
      
      // Populate student details
      query = query.populate('student', 'name email age');
      
      const enrollments = await query;
      console.timeEnd('getCourseStudents');
      
      return enrollments;
    } catch (error) {
      console.error('❌ Error fetching course students:', error.message);
      throw error;
    }
  }

  // Update enrollment status
  static async updateEnrollmentStatus(enrollmentId, status) {
    try {
      console.time('updateEnrollmentStatus');
      
      const enrollment = await Enrollment.findByIdAndUpdate(
        enrollmentId,
        { status },
        { new: true, runValidators: true }
      ).populate(['student', 'course']);
      
      console.timeEnd('updateEnrollmentStatus');
      
      if (!enrollment) {
        throw new Error('Enrollment not found');
      }
      
      console.log(`✅ Enrollment status updated: ${enrollment.student.name} → ${enrollment.course.title} (${status})`);
      return enrollment;
    } catch (error) {
      console.error('❌ Error updating enrollment status:', error.message);
      throw error;
    }
  }

  // Add grades to enrollment
  static async addGrades(enrollmentId, midtermScore, finalScore, grade) {
    try {
      console.time('addGrades');
      
      const enrollment = await Enrollment.findByIdAndUpdate(
        enrollmentId,
        {
          midtermScore,
          finalScore,
          grade
        },
        { new: true, runValidators: true }
      ).populate(['student', 'course']);
      
      console.timeEnd('addGrades');
      
      if (!enrollment) {
        throw new Error('Enrollment not found');
      }
      
      console.log(`✅ Grades added: ${enrollment.student.name} → ${enrollment.course.title} (${grade})`);
      return enrollment;
    } catch (error) {
      console.error('❌ Error adding grades:', error.message);
      throw error;
    }
  }

  // Drop a student from a course
  static async dropStudent(studentId, courseId) {
    try {
      console.time('dropStudent');
      
      const enrollment = await Enrollment.findOneAndUpdate(
        { studentId, courseId, status: 'enrolled' },
        { status: 'dropped' },
        { new: true }
      ).populate(['student', 'course']);
      
      console.timeEnd('dropStudent');
      
      if (!enrollment) {
        throw new Error('Active enrollment not found');
      }
      
      console.log(`✅ Student dropped: ${enrollment.student.name} ← ${enrollment.course.title}`);
      return enrollment;
    } catch (error) {
      console.error('❌ Error dropping student:', error.message);
      throw error;
    }
  }

  // Get enrollment statistics
  static async getEnrollmentStats() {
    try {
      console.time('getEnrollmentStats');
      
      const totalEnrollments = await Enrollment.countDocuments();
      const activeEnrollments = await Enrollment.countDocuments({ status: 'enrolled' });
      const completedEnrollments = await Enrollment.countDocuments({ status: 'completed' });
      const droppedEnrollments = await Enrollment.countDocuments({ status: 'dropped' });
      
      // Status distribution
      const statusStats = await Enrollment.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } }
      ]);
      
      // Grade distribution (for completed courses)
      const gradeStats = await Enrollment.aggregate([
        { $match: { grade: { $ne: null } } },
        {
          $group: {
            _id: '$grade',
            count: { $sum: 1 },
            averageMidterm: { $avg: '$midtermScore' },
            averageFinal: { $avg: '$finalScore' }
          }
        },
        { $sort: { _id: 1 } }
      ]);
      
      // Enrollment trends by month
      const enrollmentTrends = await Enrollment.aggregate([
        {
          $group: {
            _id: {
              year: { $year: '$enrollmentDate' },
              month: { $month: '$enrollmentDate' }
            },
            count: { $sum: 1 }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ]);
      
      console.timeEnd('getEnrollmentStats');
      
      return {
        totalEnrollments,
        activeEnrollments,
        completedEnrollments,
        droppedEnrollments,
        statusDistribution: statusStats,
        gradeDistribution: gradeStats,
        enrollmentTrends
      };
    } catch (error) {
      console.error('❌ Error getting enrollment stats:', error.message);
      throw error;
    }
  }

  // Get popular courses (most enrolled)
  static async getPopularCourses(limit = 10) {
    try {
      console.time('getPopularCourses');
      
      const popularCourses = await Enrollment.aggregate([
        { $match: { status: 'enrolled' } },
        {
          $group: {
            _id: '$courseId',
            enrollmentCount: { $sum: 1 }
          }
        },
        { $sort: { enrollmentCount: -1 } },
        { $limit: limit },
        {
          $lookup: {
            from: 'courses',
            localField: '_id',
            foreignField: '_id',
            as: 'course'
          }
        },
        { $unwind: '$course' },
        {
          $lookup: {
            from: 'teachers',
            localField: 'course.teacherId',
            foreignField: '_id',
            as: 'teacher'
          }
        },
        { $unwind: '$teacher' }
      ]);
      
      console.timeEnd('getPopularCourses');
      return popularCourses;
    } catch (error) {
      console.error('❌ Error getting popular courses:', error.message);
      throw error;
    }
  }

  // Get student's academic performance
  static async getStudentPerformance(studentId) {
    try {
      console.time('getStudentPerformance');
      
      const performance = await Enrollment.aggregate([
        { $match: { studentId: require('mongoose').Types.ObjectId(studentId) } },
        {
          $lookup: {
            from: 'courses',
            localField: 'courseId',
            foreignField: '_id',
            as: 'course'
          }
        },
        { $unwind: '$course' },
        {
          $group: {
            _id: '$studentId',
            totalCourses: { $sum: 1 },
            activeCourses: {
              $sum: { $cond: [{ $eq: ['$status', 'enrolled'] }, 1, 0] }
            },
            completedCourses: {
              $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
            },
            droppedCourses: {
              $sum: { $cond: [{ $eq: ['$status', 'dropped'] }, 1, 0] }
            },
            averageMidterm: { $avg: '$midtermScore' },
            averageFinal: { $avg: '$finalScore' },
            totalCredits: { $sum: '$course.credits' }
          }
        }
      ]);
      
      console.timeEnd('getStudentPerformance');
      return performance[0] || null;
    } catch (error) {
      console.error('❌ Error getting student performance:', error.message);
      throw error;
    }
  }

  // Performance comparison method
  static async performanceComparison(studentId) {
    console.log('\n🔍 Performance Comparison: Enrollment Queries');
    console.log('=============================================');
    
    // Test 1: Regular query with populate
    console.time('Regular Query with Populate');
    await Enrollment.find({ studentId }).populate(['student', 'course']);
    console.timeEnd('Regular Query with Populate');
    
    // Test 2: Lean query with populate
    console.time('Lean Query with Populate');
    await Enrollment.find({ studentId }).populate(['student', 'course']).lean();
    console.timeEnd('Lean Query with Populate');
    
    // Test 3: Select specific fields
    console.time('Select Fields Query');
    await Enrollment.find({ studentId })
      .select('status enrollmentDate grade')
      .populate('course', 'title credits')
      .lean();
    console.timeEnd('Select Fields Query');
    
    // Test 4: Aggregation pipeline
    console.time('Aggregation Query');
    await Enrollment.aggregate([
      { $match: { studentId: require('mongoose').Types.ObjectId(studentId) } },
      {
        $lookup: {
          from: 'courses',
          localField: 'courseId',
          foreignField: '_id',
          as: 'course'
        }
      },
      { $unwind: '$course' },
      {
        $lookup: {
          from: 'teachers',
          localField: 'course.teacherId',
          foreignField: '_id',
          as: 'teacher'
        }
      },
      { $unwind: '$teacher' }
    ]);
    console.timeEnd('Aggregation Query');
    
    // Test 5: Manual queries (most efficient)
    console.time('Manual Queries');
    const enrollments = await Enrollment.find({ studentId }).lean();
    const courseIds = enrollments.map(e => e.courseId);
    const courses = await Course.find({ _id: { $in: courseIds } }).lean();
    console.timeEnd('Manual Queries');
    
    console.log('✅ Performance comparison completed\n');
  }
}

module.exports = EnrollmentController;
