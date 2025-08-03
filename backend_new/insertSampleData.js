const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcrypt');
const Admin = require('./models/adminSchema');
const Student = require('./models/studentSchema');
const Teacher = require('./models/teacherSchema');
const Sclass = require('./models/sclassSchema');
const Subject = require('./models/subjectSchema');
const Notice = require('./models/noticeSchema');
const Complain = require('./models/complainSchema');

dotenv.config();

const MONGO_URL = process.env.MONGO_URL;

const mockAdmins = [
  { name: 'Admin One', email: 'admin1@example.com', password: 'adminpass', schoolName: 'School One', role: 'Admin' },
  { name: 'Yogendra Admin', email: 'yogendra@12', password: 'zxc', schoolName: 'Demo School', role: 'Admin' },
];

// These will be filled after admin is created
let mockSclasses = [];
let mockTeachers = [];
let mockStudents = [];
let mockSubjects = [];
let mockNotices = [];
let mockComplains = [];

async function seed() {
  // Connection is handled in index.js

  // Admins
  for (const admin of mockAdmins) {
    const exists = await Admin.findOne({ email: admin.email });
    if (!exists) await Admin.create(admin);
  }

  // Create Sclass
  const adminDoc = await Admin.findOne({ email: mockAdmins[0].email });
  mockSclasses = [
    { sclassName: 'Class 1', school: adminDoc._id },
    { sclassName: 'Class 2', school: adminDoc._id }
  ];
  for (const sclass of mockSclasses) {
    const exists = await Sclass.findOne({ sclassName: sclass.sclassName, school: sclass.school });
    if (!exists) await Sclass.create(sclass);
  }
  const sclassDocs = await Sclass.find({ school: adminDoc._id });

  // Create Subjects
  mockSubjects = [
    { subName: 'Math', subCode: 'MATH101', sessions: '2025', school: adminDoc._id, sclassName: sclassDocs[0]._id },
    { subName: 'Science', subCode: 'SCI101', sessions: '2025', school: adminDoc._id, sclassName: sclassDocs[1]._id }
  ];
  for (const subject of mockSubjects) {
    const exists = await Subject.findOne({ subName: subject.subName, school: subject.school, sclassName: subject.sclassName });
    if (!exists) await Subject.create(subject);
  }
  const subjectDocs = await Subject.find({ school: adminDoc._id });

  // Create Teachers
  const hashedTeacherPassword2 = await bcrypt.hash('teacherpass2', 10);
  
  mockTeachers = [
    {
      name: 'Teacher One', email: 'teacher1@example.com', password: 'teacherpass', role: 'Teacher',
      school: adminDoc._id, teachSubject: subjectDocs[0]._id, teachSclass: sclassDocs[0]._id,
      attendance: [{ date: new Date(), presentCount: 25 }]
    },
    {
      name: 'Teacher Two', email: 'teacher2@example.com', password: hashedTeacherPassword2, role: 'Teacher',
      school: adminDoc._id, teachSubject: subjectDocs[1]._id, teachSclass: sclassDocs[1]._id,
      attendance: [{ date: new Date(), presentCount: 23 }]
    }
  ];
  for (const teacher of mockTeachers) {
    const exists = await Teacher.findOne({ email: teacher.email });
    if (!exists) {
      try {
        await Teacher.create(teacher);
      } catch (error) {
        if (error.code === 11000) {
          console.log(`Teacher with email ${teacher.email} already exists, skipping...`);
        } else {
          throw error;
        }
      }
    }
  }
  const teacherDocs = await Teacher.find({ school: adminDoc._id });

  // Create Students
  const hashedStudentPassword2 = await bcrypt.hash('studentpass2', 10);
  
  mockStudents = [
    {
      name: 'Student One', rollNum: 1, password: 'studentpass', role: 'Student',
      school: adminDoc._id, sclassName: sclassDocs[0]._id,
      examResult: [{ subName: subjectDocs[0]._id, marksObtained: 88 }]
    },
    {
      name: 'Student Two', rollNum: 2, password: hashedStudentPassword2, role: 'Student',
      school: adminDoc._id, sclassName: sclassDocs[1]._id,
      examResult: [{ subName: subjectDocs[1]._id, marksObtained: 92 }]
    }
  ];
  for (const student of mockStudents) {
    const exists = await Student.findOne({ rollNum: student.rollNum, school: student.school });
    if (!exists) {
      try {
        await Student.create(student);
      } catch (error) {
        if (error.code === 11000) {
          console.log(`Student with rollNum ${student.rollNum} in school ${student.school} already exists, skipping...`);
        } else {
          throw error;
        }
      }
    }
  }
  const studentDocs = await Student.find({ school: adminDoc._id });

  // Create Notices
  mockNotices = [
    { title: 'Welcome', details: 'Welcome to the new session!', date: new Date(), school: adminDoc._id },
    { title: 'Exam Schedule', details: 'Exams start next month.', date: new Date(), school: adminDoc._id }
  ];
  for (const notice of mockNotices) {
    const exists = await Notice.findOne({ title: notice.title, school: notice.school });
    if (!exists) await Notice.create(notice);
  }

  // Create Complains
  mockComplains = [
    { complaint: 'No water in class', date: new Date(), school: adminDoc._id, user: studentDocs[0]._id },
    { complaint: 'Projector not working', date: new Date(), school: adminDoc._id, user: studentDocs[1]._id }
  ];
  for (const complain of mockComplains) {
    const exists = await Complain.findOne({ complaint: complain.complaint, school: complain.school, user: complain.user });
    if (!exists) await Complain.create(complain);
  }

  // ========== DEMO DATA CREATION ==========
  // Create demo admin data
  const demoAdminDoc = await Admin.findOne({ email: 'yogendra@12' });
  if (demoAdminDoc) {
    // Create demo classes
    const demoSclasses = [
      { sclassName: 'Demo Class A', school: demoAdminDoc._id },
      { sclassName: 'Demo Class B', school: demoAdminDoc._id }
    ];
    for (const sclass of demoSclasses) {
      const exists = await Sclass.findOne({ sclassName: sclass.sclassName, school: sclass.school });
      if (!exists) await Sclass.create(sclass);
    }
    const demoSclassDocs = await Sclass.find({ school: demoAdminDoc._id });

    // Create demo subjects
    const demoSubjects = [
      { subName: 'Demo Math', subCode: 'DMATH101', sessions: '2025', school: demoAdminDoc._id, sclassName: demoSclassDocs[0]._id },
      { subName: 'Demo Science', subCode: 'DSCI101', sessions: '2025', school: demoAdminDoc._id, sclassName: demoSclassDocs[1]._id }
    ];
    for (const subject of demoSubjects) {
      const exists = await Subject.findOne({ subName: subject.subName, school: subject.school, sclassName: subject.sclassName });
      if (!exists) await Subject.create(subject);
    }
    const demoSubjectDocs = await Subject.find({ school: demoAdminDoc._id });

    // Create demo teacher with bcrypt hashed password
    const demoTeacherPassword = await bcrypt.hash('zxc', 10);
    const demoTeachers = [
      {
        name: 'Tony Stark', email: 'tony@12', password: demoTeacherPassword, role: 'Teacher',
        school: demoAdminDoc._id, teachSubject: demoSubjectDocs[0]._id, teachSclass: demoSclassDocs[0]._id,
        attendance: [{ date: new Date(), presentCount: 30 }]
      }
    ];
    for (const teacher of demoTeachers) {
      const exists = await Teacher.findOne({ email: teacher.email });
      if (!exists) {
        try {
          await Teacher.create(teacher);
        } catch (error) {
          if (error.code === 11000) {
            console.log(`Demo teacher with email ${teacher.email} already exists, skipping...`);
          } else {
            throw error;
          }
        }
      }
    }
    const demoTeacherDocs = await Teacher.find({ school: demoAdminDoc._id });

    // Create demo student with bcrypt hashed password
    const demoStudentPassword = await bcrypt.hash('zxc', 10);
    const demoStudents = [
      {
        name: 'Dipesh Awasthi', rollNum: 1, password: demoStudentPassword, role: 'Student',
        school: demoAdminDoc._id, sclassName: demoSclassDocs[0]._id,
        examResult: [{ subName: demoSubjectDocs[0]._id, marksObtained: 95 }]
      }
    ];
    for (const student of demoStudents) {
      const exists = await Student.findOne({ rollNum: student.rollNum, school: student.school });
      if (!exists) {
        try {
          await Student.create(student);
        } catch (error) {
          if (error.code === 11000) {
            console.log(`Demo student with rollNum ${student.rollNum} in school ${student.school} already exists, skipping...`);
          } else {
            throw error;
          }
        }
      }
    }
    const demoStudentDocs = await Student.find({ school: demoAdminDoc._id });

    // Create demo notices
    const demoNotices = [
      { title: 'Demo Welcome', details: 'Welcome to the demo school system!', date: new Date(), school: demoAdminDoc._id },
      { title: 'Demo Announcement', details: 'This is a demo announcement.', date: new Date(), school: demoAdminDoc._id }
    ];
    for (const notice of demoNotices) {
      const exists = await Notice.findOne({ title: notice.title, school: notice.school });
      if (!exists) await Notice.create(notice);
    }

    // Create demo complains
    const demoComplains = [
      { complaint: 'Demo complaint - WiFi issues', date: new Date(), school: demoAdminDoc._id, user: demoStudentDocs[0]._id }
    ];
    for (const complain of demoComplains) {
      const exists = await Complain.findOne({ complaint: complain.complaint, school: complain.school, user: complain.user });
      if (!exists) await Complain.create(complain);
    }
  }

  console.log('Mock data seeded!');
}

module.exports = seed;
