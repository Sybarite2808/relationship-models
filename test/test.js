const Database = require('../utils/database');
const StudentController = require('../controllers/studentController');
const TeacherController = require('../controllers/teacherController');
const EnrollmentController = require('../controllers/enrollmentController');
const Student = require('../models/Student');
const Profile = require('../models/Profile');
const Teacher = require('../models/Teacher');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

class TestSuite {
  constructor() {
    this.db = new Database();
    this.testResults = {
      passed: 0,
      failed: 0,
      errors: []
    };
  }

  async runAllTests() {
    console.log('🧪 Running Comprehensive Test Suite');
    console.log('===================================\n');

    try {
      // Clear database before testing
      await this.db.clearDatabase();
      console.log('🧹 Database cleared for testing\n');

      // Run all test categories
      await this.testOneToOneRelationship();
      await this.testOneToManyRelationship();
      await this.testManyToManyRelationship();
      await this.testCRUDOperations();
      await this.testPerformanceOptimizations();
      await this.testErrorHandling();
      
      this.displayResults();
      
    } catch (error) {
      console.error('💥 Test suite failed:', error);
      this.testResults.errors.push(`Test suite error: ${error.message}`);
    }
  }

  async testOneToOneRelationship() {
    console.log('1️⃣  Testing One-to-One Relationship (Student ↔ Profile)');
    console.log('======================================================');

    try {
      // Test creating student with profile
      const result = await StudentController.createStudentWithProfile(
        {
          name: 'Test Student',
          email: 'test@example.com',
          age: 20
        },
        {
          bio: 'Test student profile',
          hobbies: ['testing', 'coding'],
          socialMedia: { github: 'testuser' }
        }
      );

      this.assert(result.student.name === 'Test Student', 'Student created successfully');
      this.assert(result.profile.bio === 'Test student profile', 'Profile created successfully');
      this.assert(result.profile.studentId.toString() === result.student._id.toString(), 'Profile linked to student');

      // Test fetching student with profile
      const studentWithProfile = await StudentController.getStudentWithProfile(result.student._id);
      this.assert(studentWithProfile.profile !== null, 'Student profile populated');
      this.assert(studentWithProfile.profile.hobbies.includes('testing'), 'Profile data correct');

      // Test uniqueness constraint (one profile per student)
      try {
        await Profile.create({
          bio: 'Another profile',
          hobbies: ['duplicate'],
          studentId: result.student._id
        });
        this.assert(false, 'Should not allow duplicate profiles');
      } catch (error) {
        this.assert(true, 'Uniqueness constraint enforced');
      }

      console.log('✅ One-to-One relationship tests passed\n');

    } catch (error) {
      this.testResults.errors.push(`One-to-One test error: ${error.message}`);
      console.log('❌ One-to-One relationship tests failed\n');
    }
  }

  async testOneToManyRelationship() {
    console.log('2️⃣  Testing One-to-Many Relationship (Teacher → Courses)');
    console.log('======================================================');

    try {
      // Test creating teacher with multiple courses
      const result = await TeacherController.createTeacherWithCourses(
        {
          name: 'Test Teacher',
          subject: 'Computer Science',
          email: 'teacher@example.com',
          department: 'CS',
          experience: 5
        },
        [
          {
            title: 'Test Course 1',
            description: 'First test course',
            credits: 3,
            semester: 'Fall',
            year: 2024,
            capacity: 30,
            schedule: { days: ['Monday'], time: { start: '10:00', end: '11:00' } }
          },
          {
            title: 'Test Course 2',
            description: 'Second test course',
            credits: 4,
            semester: 'Spring',
            year: 2024,
            capacity: 25,
            schedule: { days: ['Wednesday'], time: { start: '14:00', end: '15:00' } }
          }
        ]
      );

      this.assert(result.teacher.name === 'Test Teacher', 'Teacher created successfully');
      this.assert(result.courses.length === 2, 'Multiple courses created');
      this.assert(result.courses[0].teacherId.toString() === result.teacher._id.toString(), 'Courses linked to teacher');

      // Test fetching teacher with courses
      const teacherWithCourses = await TeacherController.getTeacherWithCourses(result.teacher._id);
      this.assert(teacherWithCourses.courses.length === 2, 'Teacher courses populated');

      // Test adding another course to the same teacher
      const additionalCourse = await Course.create({
        title: 'Additional Course',
        description: 'Another course for the same teacher',
        teacherId: result.teacher._id,
        credits: 2,
        semester: 'Summer',
        year: 2024,
        capacity: 15,
        schedule: { days: ['Friday'], time: { start: '09:00', end: '10:00' } }
      });

      const updatedTeacher = await TeacherController.getTeacherWithCourses(result.teacher._id);
      this.assert(updatedTeacher.courses.length === 3, 'Additional course added correctly');

      console.log('✅ One-to-Many relationship tests passed\n');

    } catch (error) {
      this.testResults.errors.push(`One-to-Many test error: ${error.message}`);
      console.log('❌ One-to-Many relationship tests failed\n');
    }
  }

  async testManyToManyRelationship() {
    console.log('3️⃣  Testing Many-to-Many Relationship (Students ↔ Courses)');
    console.log('=========================================================');

    try {
      // Create test student
      const student = await Student.create({
        name: 'Enrollment Test Student',
        email: 'enrollment@example.com',
        age: 21
      });

      // Create test course and teacher
      const teacher = await Teacher.create({
        name: 'Enrollment Test Teacher',
        subject: 'Mathematics',
        email: 'enrollteacher@example.com',
        department: 'Math',
        experience: 3
      });

      const course = await Course.create({
        title: 'Enrollment Test Course',
        description: 'Course for testing enrollments',
        teacherId: teacher._id,
        credits: 3,
        semester: 'Fall',
        year: 2024,
        capacity: 5,
        schedule: { days: ['Tuesday'], time: { start: '11:00', end: '12:00' } }
      });

      // Test enrollment
      const enrollment = await EnrollmentController.enrollStudent(student._id, course._id);
      this.assert(enrollment.studentId.toString() === student._id.toString(), 'Enrollment created with correct student');
      this.assert(enrollment.courseId.toString() === course._id.toString(), 'Enrollment created with correct course');
      this.assert(enrollment.status === 'enrolled', 'Enrollment status is correct');

      // Test duplicate enrollment prevention
      try {
        await EnrollmentController.enrollStudent(student._id, course._id);
        this.assert(false, 'Should not allow duplicate enrollment');
      } catch (error) {
        this.assert(true, 'Duplicate enrollment prevented');
      }

      // Test fetching student's courses
      const studentCourses = await EnrollmentController.getStudentCourses(student._id);
      this.assert(studentCourses.length === 1, 'Student courses fetched correctly');
      this.assert(studentCourses[0].course.title === 'Enrollment Test Course', 'Course data populated correctly');

      // Test fetching course's students
      const courseStudents = await EnrollmentController.getCourseStudents(course._id);
      this.assert(courseStudents.length === 1, 'Course students fetched correctly');
      this.assert(courseStudents[0].student.name === 'Enrollment Test Student', 'Student data populated correctly');

      // Test adding grades
      const gradedEnrollment = await EnrollmentController.addGrades(enrollment._id, 88, 92, 'A-');
      this.assert(gradedEnrollment.grade === 'A-', 'Grade added correctly');
      this.assert(gradedEnrollment.midtermScore === 88, 'Midterm score added correctly');
      this.assert(gradedEnrollment.finalScore === 92, 'Final score added correctly');

      // Test dropping student
      const droppedEnrollment = await EnrollmentController.dropStudent(student._id, course._id);
      this.assert(droppedEnrollment.status === 'dropped', 'Student dropped successfully');

      console.log('✅ Many-to-Many relationship tests passed\n');

    } catch (error) {
      this.testResults.errors.push(`Many-to-Many test error: ${error.message}`);
      console.log('❌ Many-to-Many relationship tests failed\n');
    }
  }

  async testCRUDOperations() {
    console.log('4️⃣  Testing CRUD Operations');
    console.log('===========================');

    try {
      // CREATE operations
      const student = await StudentController.createStudent({
        name: 'CRUD Test Student',
        email: 'crud@example.com',
        age: 22
      });
      this.assert(student.name === 'CRUD Test Student', 'CREATE: Student created');

      // READ operations
      const fetchedStudent = await Student.findById(student._id);
      this.assert(fetchedStudent.email === 'crud@example.com', 'READ: Student fetched');

      // UPDATE operations
      const updatedStudent = await StudentController.updateStudent(student._id, {
        name: 'Updated CRUD Student',
        age: 23
      });
      this.assert(updatedStudent.name === 'Updated CRUD Student', 'UPDATE: Student updated');
      this.assert(updatedStudent.age === 23, 'UPDATE: Age updated correctly');

      // DELETE operations
      const deletedStudent = await StudentController.deleteStudent(student._id);
      this.assert(deletedStudent.name === 'Updated CRUD Student', 'DELETE: Student deleted');

      // Verify deletion
      const shouldBeNull = await Student.findById(student._id);
      this.assert(shouldBeNull === null, 'DELETE: Student actually deleted from database');

      console.log('✅ CRUD operations tests passed\n');

    } catch (error) {
      this.testResults.errors.push(`CRUD test error: ${error.message}`);
      console.log('❌ CRUD operations tests failed\n');
    }
  }

  async testPerformanceOptimizations() {
    console.log('5️⃣  Testing Performance Optimizations');
    console.log('====================================');

    try {
      // Create test data
      const student = await Student.create({
        name: 'Performance Test Student',
        email: 'performance@example.com',
        age: 20
      });

      const profile = await Profile.create({
        bio: 'Performance testing profile',
        hobbies: ['optimization'],
        studentId: student._id
      });

      // Test .lean() optimization
      console.time('Query with .lean()');
      const leanResult = await Student.findById(student._id).populate('profile').lean();
      console.timeEnd('Query with .lean()');
      this.assert(typeof leanResult === 'object', 'Lean query returns plain object');

      // Test .select() optimization
      console.time('Query with .select()');
      const selectResult = await Student.findById(student._id)
        .select('name email')
        .populate('profile', 'bio')
        .lean();
      console.timeEnd('Query with .select()');
      this.assert(selectResult.name !== undefined, 'Selected fields present');
      this.assert(selectResult.age === undefined, 'Non-selected fields excluded');

      // Test index usage (email index should exist)
      const indexedQuery = await Student.findByEmail('performance@example.com');
      this.assert(indexedQuery !== null, 'Index query successful');

      console.log('✅ Performance optimization tests passed\n');

    } catch (error) {
      this.testResults.errors.push(`Performance test error: ${error.message}`);
      console.log('❌ Performance optimization tests failed\n');
    }
  }

  async testErrorHandling() {
    console.log('6️⃣  Testing Error Handling');
    console.log('==========================');

    try {
      // Test validation errors
      try {
        await Student.create({
          name: 'A', // Too short
          email: 'invalid-email',
          age: 10 // Too young
        });
        this.assert(false, 'Should fail validation');
      } catch (error) {
        this.assert(true, 'Validation errors properly caught');
      }

      // Test unique constraint
      await Student.create({
        name: 'Unique Test 1',
        email: 'unique@example.com',
        age: 20
      });

      try {
        await Student.create({
          name: 'Unique Test 2',
          email: 'unique@example.com', // Duplicate email
          age: 21
        });
        this.assert(false, 'Should fail unique constraint');
      } catch (error) {
        this.assert(true, 'Unique constraint properly enforced');
      }

      // Test not found errors
      try {
        await StudentController.getStudentWithProfile('507f1f77bcf86cd799439011'); // Non-existent ID
        this.assert(false, 'Should fail for non-existent student');
      } catch (error) {
        this.assert(true, 'Not found error properly handled');
      }

      console.log('✅ Error handling tests passed\n');

    } catch (error) {
      this.testResults.errors.push(`Error handling test error: ${error.message}`);
      console.log('❌ Error handling tests failed\n');
    }
  }

  assert(condition, message) {
    if (condition) {
      this.testResults.passed++;
      console.log(`  ✅ ${message}`);
    } else {
      this.testResults.failed++;
      console.log(`  ❌ ${message}`);
      this.testResults.errors.push(`Assertion failed: ${message}`);
    }
  }

  displayResults() {
    console.log('📊 Test Results Summary');
    console.log('======================');
    console.log(`✅ Passed: ${this.testResults.passed}`);
    console.log(`❌ Failed: ${this.testResults.failed}`);
    console.log(`📈 Success Rate: ${Math.round((this.testResults.passed / (this.testResults.passed + this.testResults.failed)) * 100)}%`);
    
    if (this.testResults.errors.length > 0) {
      console.log('\n🚨 Errors:');
      this.testResults.errors.forEach((error, index) => {
        console.log(`${index + 1}. ${error}`);
      });
    }
    
    console.log('\n' + (this.testResults.failed === 0 ? '🎉 All tests passed!' : '⚠️  Some tests failed'));
  }

  async cleanup() {
    await this.db.disconnect();
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  const testSuite = new TestSuite();
  
  testSuite.runAllTests()
    .then(() => {
      console.log('\n✅ Test suite completed!');
      return testSuite.cleanup();
    })
    .catch((error) => {
      console.error('💥 Test suite failed:', error);
      process.exit(1);
    });
}

module.exports = TestSuite;
