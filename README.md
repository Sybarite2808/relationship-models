# MongoDB Relationship Models

This project demonstrates different types of relationships in MongoDB using Mongoose:
- **One-to-One Relationship**: Student ↔ Profile
- **One-to-Many Relationship**: Teacher → Courses
- **Many-to-Many Relationship**: Students ↔ Courses (via Enrollment)

## Features

- ✅ One-to-One relationship implementation
- ✅ One-to-Many relationship implementation  
- ✅ Many-to-Many relationship implementation
- ✅ CRUD operations for all entities
- ✅ Performance optimization with indexes
- ✅ Query optimization with `.select()` and `.lean()`
- ✅ Performance measurement and comparison

## Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repo-url>
   cd relationship-models
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```
   MONGODB_URI=mongodb://localhost:27017/relationship-models
   PORT=3000
   ```

4. **Start MongoDB**
   Make sure MongoDB is running on your local machine or update the connection string in `.env`

5. **Run the application**
   ```bash
   npm start
   # or for development with auto-reload
   npm run dev
   ```

## Project Structure

```
relationship-models/
├── models/
│   ├── Student.js          # Student schema (One-to-One with Profile)
│   ├── Profile.js          # Profile schema  
│   ├── Teacher.js          # Teacher schema (One-to-Many with Course)
│   ├── Course.js           # Course schema
│   └── Enrollment.js       # Junction table for Many-to-Many
├── controllers/
│   ├── studentController.js
│   ├── teacherController.js
│   └── enrollmentController.js
├── utils/
│   └── database.js         # Database connection
├── test/
│   └── test.js            # Test queries and performance comparison
├── index.js               # Main application file
└── README.md
```

## Relationships Implemented

### 1. One-to-One: Student ↔ Profile
Each student has exactly one profile, and each profile belongs to exactly one student.

**Models:**
- `Student`: name, email, age
- `Profile`: bio, hobbies, studentId (reference)

### 2. One-to-Many: Teacher → Courses  
A teacher can have many courses, but each course belongs to one teacher.

**Models:**
- `Teacher`: name, subject
- `Course`: title, description, teacherId (reference)

### 3. Many-to-Many: Students ↔ Courses
Students can enroll in multiple courses, and each course can have multiple students.

**Models:**
- `Enrollment`: studentId, courseId, enrollmentDate

## Performance Optimizations

1. **Indexes**: Applied to frequently queried fields
   - `studentId` in Profile and Enrollment
   - `teacherId` in Course
   - `courseId` in Enrollment

2. **Query Optimizations**:
   - `.select()` to fetch only required fields
   - `.lean()` for read queries to reduce Mongoose overhead
   - Performance measurement with `console.time()`

3. **Population vs Manual Queries**:
   - Comparison between `.populate()` and manual queries
   - Performance analysis included in test results

## Usage Examples

### Create Student with Profile
```javascript
// Create student
const student = await Student.create({
  name: "John Doe",
  email: "john@example.com", 
  age: 20
});

// Create profile
const profile = await Profile.create({
  bio: "Computer Science student",
  hobbies: ["coding", "reading"],
  studentId: student._id
});
```

### Fetch Teacher with Courses
```javascript
const teacher = await Teacher.findById(teacherId);
const courses = await Course.find({ teacherId: teacher._id });
```

### Enroll Student in Course
```javascript
const enrollment = await Enrollment.create({
  studentId: studentId,
  courseId: courseId,
  enrollmentDate: new Date()
});
```

## Performance Testing

Run the test suite to see performance comparisons:
```bash
npm test
```

The test will show execution times for:
- Queries without optimization
- Queries with indexes and `.lean()`
- Population vs manual queries

## Key Learning Points

1. **Referencing vs Embedding**: When to use each approach
2. **Index Performance**: How indexes improve query speed
3. **Mongoose Optimization**: Benefits of `.lean()` and `.select()`
4. **Population Costs**: Understanding the overhead of `.populate()`

## Technologies Used

- **Node.js**: Runtime environment
- **MongoDB**: NoSQL database
- **Mongoose**: ODM for MongoDB
- **dotenv**: Environment variable management

---

**Author**: RUSHIKESHI  
**License**: MIT
