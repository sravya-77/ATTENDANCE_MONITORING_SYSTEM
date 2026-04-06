const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Subject = require('./models/Subject');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB...');

  await User.deleteMany({});
  await Subject.deleteMany({});

  // Use plain password — the User model's pre('save') hook will hash it automatically
  const PASSWORD = '123456';

  const admin = await User.create({
    name: 'Admin User', email: 'admin@gmail.com', password: PASSWORD,
    role: 'admin', department: 'Administration',
  });

  const faculty1 = await User.create({
    name: 'Dr. Rajesh Kumar', email: 'faculty@gmail.com', password: PASSWORD,
    role: 'faculty', employeeId: 'FAC001', department: 'Information Technology',
  });

  const faculty2 = await User.create({
    name: 'Prof. Sunita Reddy', email: 'faculty@gmail.com', password: PASSWORD,
    role: 'faculty', employeeId: 'FAC002', department: 'Information Technology',
  });

  // Create students one by one so the pre('save') hook fires for each
  const studentData = [
    { name: 'Arjun',  email: 'student@gmail.com', rollNo: 'IT001' },
    { name: 'adhya',   email: 'adhya@gmail.com',   rollNo: 'IT002' },
    { name: 'aarya', email: 'aarya@gmail.com',    rollNo: 'IT003' },
    { name: 'Tommy',  email: 'tommy@gmail.com',  rollNo: 'IT004' },
    { name: 'Sravya',   email: 'sravya@gmail.com',  rollNo: 'IT005' },
  ];
  const students = [];
  for (const s of studentData) {
    const u = await User.create({ ...s, password: PASSWORD, role: 'student', department: 'Information Technology', semester: 3 });
    students.push(u);
  }

  const sub1 = await Subject.create({ name: 'Java', code: 'IT001', department: 'Information Tecchnology', semester: 4, faculty: faculty1._id, totalClasses: 20 });
  const sub2 = await Subject.create({ name: 'Database Management', code: 'CS302', department: 'Information Technology', semester: 3, faculty: faculty1._id, totalClasses: 18 });
  const sub3 = await Subject.create({ name: 'Operating Systems', code: 'CS303', department: 'Information Technology', semester: 3, faculty: faculty2._id, totalClasses: 15 });

  const Attendance = require('./models/Attendance');
  const statuses = ['present', 'present', 'present', 'present', 'absent'];
  for (const student of students) {
    for (const sub of [sub1, sub2, sub3]) {
      for (let i = 0; i < sub.totalClasses; i++) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        await Attendance.create({
          subject: sub._id, student: student._id,
          markedBy: sub.faculty,
          date: d,
          status: statuses[Math.floor(Math.random() * statuses.length)],
        });
      }
    }
  }

  console.log('\n✅ Database seeded successfully!\n');
  console.log('Demo login credentials:');
  console.log('  Admin:   admin@gmail.com/123456');
  console.log('  Faculty: faculty@gmail.com/123456');
  console.log('  Student: student@gmail.com/123456\n');
  process.exit(0);
};

seed().catch(e => { console.error(e); process.exit(1); });
