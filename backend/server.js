import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import path from 'path';
import { connectDB } from './config/db.js';
import { User } from './models/User.js';
import { Application } from './models/Application.js';
import { Opportunity } from './models/Opportunity.js';

import authRoutes from './routes/authRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

const app = express();

app.use(cors());
app.use(express.json());

// API route namespaces
app.use('/api/auth', authRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/admin', adminRoutes);

// Health assessment ping
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date() });
});

// Automatic Seeding of Capstone demo portfolio
async function seedDemoData() {
  try {
    const students = await User.find({ role: 'student' });
    if (students.length === 0) {
      console.log('Detecting blank database. Seeding placement Drive, Student, and Application records...');

      const adminPass = bcrypt.hashSync('admin123', 10);
      const studentPass = bcrypt.hashSync('student123', 10);

      // Seed 1: Administrator Training & Placement Officer (TPO)
      const tpoAdmin = await User.create({
        name: 'Prof. Sharma (Admin Officer)',
        email: 'admin@placement.edu',
        password: adminPass,
        role: 'admin',
        skills: []
      });

      // Seed 2: Primary Student Account
      const testStudent = await User.create({
        name: 'Abhishek Kumar',
        email: 'student@placement.edu',
        password: studentPass,
        role: 'student',
        resumeUrl: 'https://drive.google.com/file/d/1y67_ResumeAbhishekDemo/view',
        skills: ['react', 'node.js', 'express', 'mongodb', 'javascript', 'git']
      });

      // Seed 3: Supplementary Student (Priya Patel, placed high)
      const primaryPlaced = await User.create({
        name: 'Priya Patel',
        email: 'priya@placement.edu',
        password: studentPass,
        role: 'student',
        resumeUrl: 'https://drive.google.com/file/d/1prY_ResumePriyaDemo/view',
        skills: ['react', 'node.js', 'express', 'mongodb', 'javascript', 'git', 'rest api']
      });

      // Seed 4: Supplementary Student (Alex Reed, mid stage)
      const midStudent = await User.create({
        name: 'Alex Reed',
        email: 'alex@placement.edu',
        password: studentPass,
        role: 'student',
        resumeUrl: 'https://drive.google.com/file/d/1alX_ResumeAlexReed/view',
        skills: ['react', 'javascript']
      });

      // Seed student applications
      await Application.create({
        studentId: testStudent._id || testStudent.id,
        studentName: testStudent.name,
        companyName: 'Cognizant',
        role: 'Associate Developer',
        package: '4.5 LPA',
        status: 'Selected',
        applicationDate: '2026-06-01',
        notes: 'Cleared technical and physical HR whiteboard stages. Official Selection Certificate issued!'
      });

      await Application.create({
        studentId: testStudent._id || testStudent.id,
        studentName: testStudent.name,
        companyName: 'Amazon',
        role: 'Junior Programmer Analyst',
        package: '16.5 LPA',
        status: 'Interview',
        applicationDate: '2026-06-12',
        notes: 'Online coding round solved (2/2 tests passed). Technical virtual panel scheduled for Friday.'
      });

      await Application.create({
        studentId: testStudent._id || testStudent.id,
        studentName: testStudent.name,
        companyName: 'Netflix',
        role: 'UI Prototype Engineer',
        package: '28 LPA',
        status: 'Rejected',
        applicationDate: '2026-05-20',
        notes: 'Staged out during round 3 algorithms check. Under-optimized nested loop complexity feedback received.'
      });

      await Application.create({
        studentId: primaryPlaced._id || primaryPlaced.id,
        studentName: primaryPlaced.name,
        companyName: 'Google India',
        role: 'Software Engineer - L3',
        package: '25 LPA',
        status: 'Selected',
        applicationDate: '2026-05-18',
        notes: 'Selected immediately! Verified key concepts on distributed caching and REST API structures.'
      });

      await Application.create({
        studentId: midStudent._id || midStudent.id,
        studentName: midStudent.name,
        companyName: 'Unilever',
        role: 'React Systems Intern',
        package: '8.4 LPA',
        status: 'OA Cleared',
        applicationDate: '2026-06-08',
        notes: 'Cleared online cognitive assessment test.'
      });

      // Seed Recruitment Drives
      await Opportunity.create({
        companyName: 'Microsoft Tech',
        role: 'Software Engineer',
        package: '22 LPA',
        eligibility: 'CGPA > 8.0, 0 Active backlogs (Core Branches only)',
        details: 'Core engineering role focusing on algorithmic efficiency, REST web services, and cloud server scaling concepts.',
        deadline: '2026-08-15'
      });

      await Opportunity.create({
        companyName: 'J.P. Morgan',
        role: 'Technology Analyst',
        package: '14 LPA',
        eligibility: 'CGPA > 7.5, ALL branches eligible',
        details: 'Looking for developers with strong Java/Python database structures and basic Git tracking workflows.',
        deadline: '2026-07-20'
      });

      await Opportunity.create({
        companyName: 'Capgemini',
        role: 'Systems Engineer',
        package: '6.5 LPA',
        eligibility: 'CGPA > 6.0, CS, IT, MCA eligible',
        details: 'Multi-stage recruitment drive including aptitude reasoning and programming concepts quizzes.',
        deadline: '2026-06-30'
      });

      console.log('Seeded standard set: 4 User nodes, 5 Application nodes, 3 placement Drive nodes.');
    }
  } catch (err) {
    console.error('Error seeding demo drives and students:', err);
  }
}

async function startServer() {
  const PORT = process.env.PORT || 3000;

  // Serve static assets or mount Vite dev server in development
  if (process.env.NODE_ENV !== 'production') {
    try {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
        root: path.join(process.cwd(), 'frontend'),
        configFile: path.join(process.cwd(), 'frontend', 'vite.config.js')
      });
      app.use(vite.middlewares);
      console.log('Development mode: Vite Dev Server loaded with custom config path.');
    } catch (err) {
      console.error('Error mounting Vite dev server in development:', err);
    }
  } else {
    const distPath = path.join(process.cwd(), 'frontend', 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  try {
    const isConnected = await connectDB();
    if (isConnected) {
      await seedDemoData();
    } else {
      console.log('Skipping MongoDB Atlas database seeding stage. Operating completely in-memory.');
    }
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Smart Placement Tracker server active on http://0.0.0.0:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to initialize server connection:', err);
    process.exit(1);
  }
}

startServer();

export default app;
