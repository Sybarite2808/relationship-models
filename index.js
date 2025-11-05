const Database = require('./utils/database');
const StudentController = require('./controllers/studentController');
const TeacherController = require('./controllers/teacherController');
const EnrollmentController = require('./controllers/enrollmentController');

class RelationshipModelsApp {
  constructor() {
    this.db = new Database();
  }

  async init() {
    console.log('🚀 MongoDB Relationship Models Application');
    console.log('==========================================\n');
    
    try {
      await this.seedData();
      await this.demonstrateRelationships();
      await this.performPerformanceTests();
    } catch (error) {
      console.error('❌ Application error:', error);
    }
  }

  async seedData() {
    console.log('🌱 Seeding sample data...\n');

    try {
      // Clear existing data
      await this.db.clearDatabase();

      // Create Teachers
      const teacher1 = await TeacherController.createTeacher({
        name: 'Dr. Sarah Johnson',
        subject: 'Computer Science',
        email: 'sarah.johnson@university.edu',
        department: 'Computer Science',
        experience: 10
      });

      const teacher2 = await TeacherController.createTeacher({
        name: 'Prof. Michael Chen',
        subject: 'Mathematics',
        email: 'michael.chen@university.edu',
        department: 'Mathematics',
        experience: 15
      });

      // Create Courses (One-to-Many: Teacher -> Courses)
      const { courses: courses1 } = await TeacherController.createTeacherWithCourses(
        {
          name: 'Dr. Emily Davis',
          subject: 'Computer Science',
          email: 'emily.davis@university.edu',
          department: 'Computer Science',
          experience: 8
        },
        [
          {
            title: 'Data Structures and Algorithms',
            description: 'Comprehensive course on data structures and algorithmic thinking',
            credits: 4,
            semester: 'Fall',
            year: 2024,
            capacity: 50,
            schedule: {
              days: ['Monday', 'Wednesday', 'Friday'],
              time: { start: '10:00', end: '11:00' }
            }
          },
          {
            title: 'Database Systems',
            description: 'Introduction to database design and management systems',
            credits: 3,
            semester: 'Spring',
            year: 2024,
            capacity: 40,
            schedule: {
              days: ['Tuesday', 'Thursday'],
              time: { start: '14:00', end: '15:30' }
            }
          }
        ]
      );

      // Create more courses for existing teachers
      const course1 = await require('./models/Course').create({
        title: 'Advanced Web Development',
        description: 'Modern web development with React, Node.js, and MongoDB',
        teacherId: teacher1._id,
        credits: 4,
        semester: 'Fall',
        year: 2024,
        capacity: 30,
        schedule: {
          days: ['Monday', 'Wednesday'],
          time: { start: '13:00', end: '14:30' }
        }
      });

      const course2 = await require('./models/Course').create({
        title: 'Linear Algebra',
        description: 'Mathematical foundations of linear algebra and vector spaces',
        teacherId: teacher2._id,
        credits: 3,
        semester: 'Fall',
        year: 2024,
        capacity: 60,
        schedule: {
          days: ['Tuesday', 'Thursday'],
          time: { start: '11:00', end: '12:30' }
        }
      });

      // Create Students with Profiles (One-to-One)
      const studentsData = [
        {
          student: { name: 'John Smith', email: 'john.smith@student.edu', age: 20 },
          profile: {
            bio: 'Computer Science major interested in AI and machine learning',
            hobbies: ['programming', 'gaming', 'reading'],
            socialMedia: { github: 'johnsmith', linkedin: 'john-smith' }
          }
        },
        {
          student: { name: 'Emma Wilson', email: 'emma.wilson@student.edu', age: 19 },
          profile: {
            bio: 'Mathematics and Computer Science double major',
            hobbies: ['mathematics', 'coding', 'chess'],
            socialMedia: { github: 'emmawilson', twitter: 'emma_math' }
          }
        },
        {
          student: { name: 'Alex Rodriguez', email: 'alex.rodriguez@student.edu', age: 21 },
          profile: {
            bio: 'Senior CS student specializing in web development',
            hobbies: ['web development', 'photography', 'hiking'],
            socialMedia: { github: 'alexrodriguez', linkedin: 'alex-rodriguez-dev' }
          }
        },
        {
          student: { name: 'Sophie Chen', email: 'sophie.chen@student.edu', age: 20 },
          profile: {
            bio: 'Computer Science student with interest in data science',
            hobbies: ['data analysis', 'machine learning', 'tennis'],
            socialMedia: { github: 'sophiechen', linkedin: 'sophie-chen-ds' }
          }
        },
        {
          student: { name: 'David Kim', email: 'david.kim@student.edu', age: 22 },
          profile: {
            bio: 'Graduate student researching database optimization',
            hobbies: ['research', 'database systems', 'soccer'],
            socialMedia: { github: 'davidkim', linkedin: 'david-kim-db' }
          }
        }
      ];

      const students = [];
      for (const data of studentsData) {
        const result = await StudentController.createStudentWithProfile(
          data.student,
          data.profile
        );
        students.push(result.student);
      }

      // Create Enrollments (Many-to-Many: Students <-> Courses)
      const allCourses = [course1, course2, ...courses1];
      
      // Enroll students in various courses
      const enrollments = [
        { studentId: students[0]._id, courseId: courses1[0]._id }, // John -> Data Structures
        { studentId: students[0]._id, courseId: course1._id },      // John -> Web Dev
        { studentId: students[1]._id, courseId: courses1[0]._id },  // Emma -> Data Structures
        { studentId: students[1]._id, courseId: course2._id },      // Emma -> Linear Algebra
        { studentId: students[2]._id, courseId: course1._id },      // Alex -> Web Dev
        { studentId: students[2]._id, courseId: courses1[1]._id },  // Alex -> Database Systems
        { studentId: students[3]._id, courseId: courses1[0]._id },  // Sophie -> Data Structures
        { studentId: students[3]._id, courseId: courses1[1]._id },  // Sophie -> Database Systems
        { studentId: students[4]._id, courseId: courses1[1]._id },  // David -> Database Systems
        { studentId: students[4]._id, courseId: course2._id },      // David -> Linear Algebra
      ];

      for (const enrollment of enrollments) {
        await EnrollmentController.enrollStudent(enrollment.studentId, enrollment.courseId);
      }

      // Add some grades to completed enrollments
      const allEnrollments = await require('./models/Enrollment').find({});
      if (allEnrollments.length > 0) {
        await EnrollmentController.addGrades(allEnrollments[0]._id, 85, 92, 'A-');
        await EnrollmentController.addGrades(allEnrollments[1]._id, 78, 84, 'B+');
        await EnrollmentController.addGrades(allEnrollments[2]._id, 92, 96, 'A');
      }

      console.log('✅ Sample data seeded successfully!\n');
      
      return {
        teachers: [teacher1, teacher2],
        courses: allCourses,
        students,
        enrollments: allEnrollments
      };

    } catch (error) {
      console.error('❌ Error seeding data:', error.message);
      throw error;
    }
  }

  async demonstrateRelationships() {
    console.log('📚 Demonstrating Relationships...\n');

    try {
      // 1. One-to-One Relationship: Student <-> Profile
      console.log('1️⃣  ONE-TO-ONE: Student <-> Profile');
      console.log('==================================');
      
      const students = await StudentController.getAllStudents();
      if (students.length > 0) {
        const studentWithProfile = await StudentController.getStudentWithProfile(students[0]._id);
        console.log(`Student: ${studentWithProfile.name}`);
        console.log(`Profile Bio: ${studentWithProfile.profile?.bio || 'No profile'}`);
        console.log(`Hobbies: ${studentWithProfile.profile?.hobbies?.join(', ') || 'None'}\n`);
      }

      // 2. One-to-Many Relationship: Teacher -> Courses
      console.log('2️⃣  ONE-TO-MANY: Teacher -> Courses');
      console.log('=================================');
      
      const teachers = await TeacherController.getAllTeachers();
      if (teachers.length > 0) {
        const teacherWithCourses = await TeacherController.getTeacherWithCourses(teachers[0]._id);
        console.log(`Teacher: ${teacherWithCourses.name} (${teacherWithCourses.subject})`);
        console.log(`Courses (${teacherWithCourses.courses?.length || 0}):`);
        teacherWithCourses.courses?.forEach((course, index) => {
          console.log(`  ${index + 1}. ${course.title} (${course.credits} credits)`);
        });
        console.log('');
      }

      // 3. Many-to-Many Relationship: Students <-> Courses
      console.log('3️⃣  MANY-TO-MANY: Students <-> Courses');
      console.log('====================================');
      
      if (students.length > 0) {
        const studentCourses = await EnrollmentController.getStudentCourses(students[0]._id);
        console.log(`Student: ${students[0].name}`);
        console.log(`Enrolled Courses (${studentCourses.length}):`);
        studentCourses.forEach((enrollment, index) => {
          console.log(`  ${index + 1}. ${enrollment.course.title}`);
          console.log(`     Teacher: ${enrollment.course.teacher.name}`);
          console.log(`     Status: ${enrollment.status}`);
          if (enrollment.grade) {
            console.log(`     Grade: ${enrollment.grade}`);
          }
        });
        console.log('');
      }

      // 4. Reverse lookup: Course -> Students
      const courses = await require('./models/Course').find({}).limit(1);
      if (courses.length > 0) {
        const courseStudents = await EnrollmentController.getCourseStudents(courses[0]._id);
        console.log(`Course: ${courses[0].title}`);
        console.log(`Enrolled Students (${courseStudents.length}):`);
        courseStudents.forEach((enrollment, index) => {
          console.log(`  ${index + 1}. ${enrollment.student.name} (${enrollment.student.email})`);
          console.log(`     Status: ${enrollment.status}`);
        });
        console.log('');
      }

    } catch (error) {
      console.error('❌ Error demonstrating relationships:', error.message);
    }
  }

  async performPerformanceTests() {
    console.log('⚡ Performance Testing...\n');

    try {
      // Get sample data for testing
      const students = await StudentController.getAllStudents();
      const teachers = await TeacherController.getAllTeachers();

      if (students.length > 0) {
        await StudentController.performanceComparison(students[0]._id);
      }

      if (teachers.length > 0) {
        await TeacherController.performanceComparison(teachers[0]._id);
      }

      if (students.length > 0) {
        await EnrollmentController.performanceComparison(students[0]._id);
      }

      // Display statistics
      console.log('📊 Database Statistics');
      console.log('====================');
      
      const studentStats = await StudentController.getStudentStats();
      const teacherStats = await TeacherController.getTeacherStats();
      const enrollmentStats = await EnrollmentController.getEnrollmentStats();

      console.log(`Total Students: ${studentStats.totalStudents}`);
      console.log(`Students with Profiles: ${studentStats.studentsWithProfiles}`);
      console.log(`Total Teachers: ${teacherStats.totalTeachers}`);
      console.log(`Total Courses: ${teacherStats.totalCourses}`);
      console.log(`Total Enrollments: ${enrollmentStats.totalEnrollments}`);
      console.log(`Active Enrollments: ${enrollmentStats.activeEnrollments}`);
      
      console.log('\n📈 Popular Courses:');
      const popularCourses = await EnrollmentController.getPopularCourses(5);
      popularCourses.forEach((course, index) => {
        console.log(`${index + 1}. ${course.course.title} (${course.enrollmentCount} students)`);
        console.log(`   Teacher: ${course.teacher.name}`);
      });

    } catch (error) {
      console.error('❌ Error in performance testing:', error.message);
    }
  }

  async shutdown() {
    console.log('\n🔄 Shutting down application...');
    await this.db.disconnect();
    console.log('👋 Goodbye!');
  }
}

// Run the application
if (require.main === module) {
  const app = new RelationshipModelsApp();
  
  app.init()
    .then(() => {
      console.log('\n✅ Application completed successfully!');
      return app.shutdown();
    })
    .catch((error) => {
      console.error('💥 Application failed:', error);
      process.exit(1);
    });
}

module.exports = RelationshipModelsApp;
