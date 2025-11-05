# MongoDB Relationship Models - Setup Guide

## 🚀 Quick Start Guide

Follow these steps to get the MongoDB Relationship Models project up and running on your local machine.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
- **MongoDB** (v4.0 or higher) - [Installation Guide](https://docs.mongodb.com/manual/installation/)
- **Git** - [Download here](https://git-scm.com/downloads)

## 🔧 Installation Steps

### Step 1: Clone the Repository
```bash
git clone <your-repository-url>
cd relationship-models
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Start MongoDB
Make sure MongoDB is running on your system:

**For macOS (using Homebrew):**
```bash
brew services start mongodb-community
```

**For Windows:**
```bash
net start MongoDB
```

**For Linux:**
```bash
sudo systemctl start mongod
```

### Step 4: Configure Environment Variables
Create a `.env` file in the root directory:
```bash
cp .env.example .env
```

Edit the `.env` file if needed:
```
MONGODB_URI=mongodb://localhost:27017/relationship-models
PORT=3000
```

### Step 5: Run the Application
```bash
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

### Step 6: Run Tests (Optional)
```bash
npm test
```

## 🎯 What the Application Does

When you run the application, it will:

1. **Connect to MongoDB** and create the database
2. **Seed sample data** including:
   - Students with profiles (One-to-One)
   - Teachers with courses (One-to-Many)
   - Student enrollments (Many-to-Many)
3. **Demonstrate relationships** with query examples
4. **Run performance tests** comparing different optimization techniques
5. **Display statistics** about the created data

## 📊 Expected Output

You should see output similar to this:

```
🚀 MongoDB Relationship Models Application
==========================================

✅ MongoDB connected successfully
📊 Database: relationship-models

🌱 Seeding sample data...

✅ Teacher created: Dr. Sarah Johnson (Computer Science)
✅ Student with profile created: John Smith
📚 New enrollment created: Student 60f... enrolled in course 60f...
✅ Sample data seeded successfully!

📚 Demonstrating Relationships...

1️⃣  ONE-TO-ONE: Student <-> Profile
==================================
Student: John Smith
Profile Bio: Computer Science major interested in AI and machine learning
Hobbies: programming, gaming, reading

2️⃣  ONE-TO-MANY: Teacher -> Courses
=================================
Teacher: Dr. Sarah Johnson (Computer Science)
Courses (1):
  1. Advanced Web Development (4 credits)

3️⃣  MANY-TO-MANY: Students <-> Courses
====================================
Student: John Smith
Enrolled Courses (2):
  1. Data Structures and Algorithms
     Teacher: Dr. Emily Davis
     Status: enrolled
  2. Advanced Web Development
     Teacher: Dr. Sarah Johnson
     Status: enrolled

⚡ Performance Testing...

🔍 Performance Comparison: Student Queries
==========================================
Regular Query: 23.456ms
Lean Query: 12.123ms
Select Fields Query: 8.789ms
Manual Query: 15.456ms
✅ Performance comparison completed

📊 Database Statistics
====================
Total Students: 5
Students with Profiles: 5
Total Teachers: 3
Total Courses: 4
Total Enrollments: 10
Active Enrollments: 10

✅ Application completed successfully!
```

## 🧪 Testing

The project includes comprehensive tests covering:

- **Relationship Testing**: Validates all three relationship types
- **CRUD Operations**: Tests create, read, update, delete operations
- **Performance Testing**: Compares query optimization techniques
- **Error Handling**: Validates proper error responses

Run tests with:
```bash
npm test
```

## 📁 Project Structure Explained

```
relationship-models/
├── models/                 # Mongoose schemas
│   ├── Student.js         # Student model (One-to-One with Profile)
│   ├── Profile.js         # Profile model
│   ├── Teacher.js         # Teacher model (One-to-Many with Course)
│   ├── Course.js          # Course model
│   └── Enrollment.js      # Junction model (Many-to-Many)
├── controllers/           # Business logic
│   ├── studentController.js
│   ├── teacherController.js
│   └── enrollmentController.js
├── utils/                 # Utilities
│   └── database.js        # Database connection
├── test/                  # Test suite
│   └── test.js
├── index.js              # Main application
├── package.json          # Dependencies and scripts
└── README.md             # Documentation
```

## 🔍 Understanding the Code

### **One-to-One Relationship (Student ↔ Profile)**
- Each student has exactly one profile
- Profile schema references student via `studentId`
- Unique constraint ensures one-to-one relationship

### **One-to-Many Relationship (Teacher → Courses)**
- Each teacher can have multiple courses
- Course schema references teacher via `teacherId`
- Virtual population shows teacher's courses

### **Many-to-Many Relationship (Students ↔ Courses)**
- Junction table `Enrollment` connects students and courses
- Compound index prevents duplicate enrollments
- Additional fields store enrollment metadata (grades, status, etc.)

## 🚀 Next Steps

1. **Explore the Code**: Look at the model definitions and controller methods
2. **Modify Data**: Try adding your own students, teachers, and courses
3. **Run Performance Tests**: Compare different query optimization techniques
4. **Extend Functionality**: Add new features like course prerequisites, grading systems, etc.

## 🐛 Troubleshooting

### **MongoDB Connection Issues**
- Ensure MongoDB is running: `mongod --version`
- Check the connection string in `.env`
- Verify MongoDB service is started

### **Permission Errors**
- On macOS/Linux, you might need to use `sudo` for MongoDB commands
- Ensure proper file permissions: `chmod +x run_tests.sh`

### **Port Already in Use**
- Change the PORT in `.env` file
- Or stop other applications using port 3000

### **Module Not Found**
- Run `npm install` again
- Delete `node_modules` and `package-lock.json`, then `npm install`

## 📚 Additional Resources

- [Mongoose Documentation](https://mongoosejs.com/docs/)
- [MongoDB Manual](https://docs.mongodb.com/manual/)
- [Node.js Documentation](https://nodejs.org/docs/)
- [JavaScript Async/Await Guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function)

---

**Need Help?** Check the console output for detailed error messages, or review the test suite for examples of proper usage.
