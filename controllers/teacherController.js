const Teacher = require('../models/Teacher');
const Course = require('../models/Course');

class TeacherController {
  
  // Create a new teacher
  static async createTeacher(data) {
    try {
      console.time('createTeacher');
      const teacher = new Teacher(data);
      await teacher.save();
      console.timeEnd('createTeacher');
      console.log(`✅ Teacher created: ${teacher.name} (${teacher.subject})`);
      return teacher;
    } catch (error) {
      console.error('❌ Error creating teacher:', error.message);
      throw error;
    }
  }

  // Create teacher with courses (One-to-Many relationship)
  static async createTeacherWithCourses(teacherData, coursesData) {
    try {
      console.time('createTeacherWithCourses');
      
      // Create teacher first
      const teacher = await this.createTeacher(teacherData);
      
      // Create courses with reference to teacher
      const courses = [];
      for (const courseData of coursesData) {
        const course = new Course({
          ...courseData,
          teacherId: teacher._id
        });
        await course.save();
        courses.push(course);
      }
      
      console.timeEnd('createTeacherWithCourses');
      console.log(`✅ Teacher with ${courses.length} courses created: ${teacher.name}`);
      
      return { teacher, courses };
    } catch (error) {
      console.error('❌ Error creating teacher with courses:', error.message);
      throw error;
    }
  }

  // Get all teachers
  static async getAllTeachers(options = {}) {
    try {
      console.time('getAllTeachers');
      
      let query = Teacher.find({});
      
      if (options.lean) {
        query = query.lean();
      }
      
      if (options.select) {
        query = query.select(options.select);
      }
      
      if (options.withCourses) {
        query = query.populate('courses');
      }
      
      const teachers = await query;
      console.timeEnd('getAllTeachers');
      
      return teachers;
    } catch (error) {
      console.error('❌ Error fetching teachers:', error.message);
      throw error;
    }
  }

  // Get teacher by ID with courses (One-to-Many relationship)
  static async getTeacherWithCourses(teacherId, options = {}) {
    try {
      console.time('getTeacherWithCourses');
      
      let query = Teacher.findById(teacherId);
      
      if (options.lean) {
        query = query.lean();
      }
      
      if (options.select) {
        query = query.select(options.select);
      }
      
      // Populate courses
      query = query.populate('courses');
      
      const teacher = await query;
      console.timeEnd('getTeacherWithCourses');
      
      if (!teacher) {
        throw new Error('Teacher not found');
      }
      
      return teacher;
    } catch (error) {
      console.error('❌ Error fetching teacher with courses:', error.message);
      throw error;
    }
  }

  // Get teachers by subject
  static async getTeachersBySubject(subject, options = {}) {
    try {
      console.time('getTeachersBySubject');
      
      let query = Teacher.findBySubject(subject);
      
      if (options.lean) {
        query = query.lean();
      }
      
      if (options.withCourses) {
        query = query.populate('courses');
      }
      
      const teachers = await query;
      console.timeEnd('getTeachersBySubject');
      
      return teachers;
    } catch (error) {
      console.error('❌ Error fetching teachers by subject:', error.message);
      throw error;
    }
  }

  // Update teacher
  static async updateTeacher(teacherId, updateData) {
    try {
      console.time('updateTeacher');
      
      const teacher = await Teacher.findByIdAndUpdate(
        teacherId,
        updateData,
        { new: true, runValidators: true }
      );
      
      console.timeEnd('updateTeacher');
      
      if (!teacher) {
        throw new Error('Teacher not found');
      }
      
      console.log(`✅ Teacher updated: ${teacher.name}`);
      return teacher;
    } catch (error) {
      console.error('❌ Error updating teacher:', error.message);
      throw error;
    }
  }

  // Delete teacher and associated courses
  static async deleteTeacher(teacherId) {
    try {
      console.time('deleteTeacher');
      
      // Delete teacher's courses first
      await Course.deleteMany({ teacherId });
      
      // Delete teacher
      const teacher = await Teacher.findByIdAndDelete(teacherId);
      
      console.timeEnd('deleteTeacher');
      
      if (!teacher) {
        throw new Error('Teacher not found');
      }
      
      console.log(`✅ Teacher and associated courses deleted: ${teacher.name}`);
      return teacher;
    } catch (error) {
      console.error('❌ Error deleting teacher:', error.message);
      throw error;
    }
  }

  // Find teacher by email
  static async findByEmail(email) {
    try {
      console.time('findTeacherByEmail');
      const teacher = await Teacher.findByEmail(email).populate('courses');
      console.timeEnd('findTeacherByEmail');
      return teacher;
    } catch (error) {
      console.error('❌ Error finding teacher by email:', error.message);
      throw error;
    }
  }

  // Get teacher statistics
  static async getTeacherStats() {
    try {
      console.time('getTeacherStats');
      
      const totalTeachers = await Teacher.countDocuments();
      const totalCourses = await Course.countDocuments();
      
      // Subject distribution
      const subjectStats = await Teacher.aggregate([
        {
          $group: {
            _id: '$subject',
            count: { $sum: 1 },
            avgExperience: { $avg: '$experience' }
          }
        },
        { $sort: { count: -1 } }
      ]);
      
      // Experience statistics
      const experienceStats = await Teacher.aggregate([
        {
          $group: {
            _id: null,
            averageExperience: { $avg: '$experience' },
            minExperience: { $min: '$experience' },
            maxExperience: { $max: '$experience' }
          }
        }
      ]);
      
      // Course load per teacher
      const courseLoadStats = await Course.aggregate([
        {
          $group: {
            _id: '$teacherId',
            courseCount: { $sum: 1 }
          }
        },
        {
          $group: {
            _id: null,
            averageLoad: { $avg: '$courseCount' },
            maxLoad: { $max: '$courseCount' },
            minLoad: { $min: '$courseCount' }
          }
        }
      ]);
      
      console.timeEnd('getTeacherStats');
      
      return {
        totalTeachers,
        totalCourses,
        subjectDistribution: subjectStats,
        experienceStatistics: experienceStats[0] || {},
        courseLoadStatistics: courseLoadStats[0] || {}
      };
    } catch (error) {
      console.error('❌ Error getting teacher stats:', error.message);
      throw error;
    }
  }

  // Get courses by teacher with enrollment info
  static async getTeacherCoursesWithEnrollments(teacherId) {
    try {
      console.time('getTeacherCoursesWithEnrollments');
      
      const courses = await Course.aggregate([
        { $match: { teacherId: require('mongoose').Types.ObjectId(teacherId) } },
        {
          $lookup: {
            from: 'enrollments',
            localField: '_id',
            foreignField: 'courseId',
            as: 'enrollments'
          }
        },
        {
          $addFields: {
            enrollmentCount: { $size: '$enrollments' },
            activeEnrollments: {
              $size: {
                $filter: {
                  input: '$enrollments',
                  cond: { $eq: ['$$this.status', 'enrolled'] }
                }
              }
            }
          }
        },
        {
          $lookup: {
            from: 'teachers',
            localField: 'teacherId',
            foreignField: '_id',
            as: 'teacher'
          }
        },
        { $unwind: '$teacher' }
      ]);
      
      console.timeEnd('getTeacherCoursesWithEnrollments');
      return courses;
    } catch (error) {
      console.error('❌ Error fetching teacher courses with enrollments:', error.message);
      throw error;
    }
  }

  // Performance comparison method
  static async performanceComparison(teacherId) {
    console.log('\n🔍 Performance Comparison: Teacher Queries');
    console.log('==========================================');
    
    // Test 1: Regular query with populate
    console.time('Regular Query with Populate');
    await Teacher.findById(teacherId).populate('courses');
    console.timeEnd('Regular Query with Populate');
    
    // Test 2: Lean query with populate
    console.time('Lean Query with Populate');
    await Teacher.findById(teacherId).populate('courses').lean();
    console.timeEnd('Lean Query with Populate');
    
    // Test 3: Manual query (no populate)
    console.time('Manual Query');
    const teacher = await Teacher.findById(teacherId).lean();
    const courses = await Course.find({ teacherId: teacher._id }).lean();
    console.timeEnd('Manual Query');
    
    // Test 4: Select specific fields
    console.time('Select Fields Query');
    await Teacher.findById(teacherId)
      .select('name subject')
      .populate('courses', 'title credits')
      .lean();
    console.timeEnd('Select Fields Query');
    
    // Test 5: Aggregation pipeline
    console.time('Aggregation Query');
    await Teacher.aggregate([
      { $match: { _id: require('mongoose').Types.ObjectId(teacherId) } },
      {
        $lookup: {
          from: 'courses',
          localField: '_id',
          foreignField: 'teacherId',
          as: 'courses'
        }
      }
    ]);
    console.timeEnd('Aggregation Query');
    
    console.log('✅ Performance comparison completed\n');
  }
}

module.exports = TeacherController;
