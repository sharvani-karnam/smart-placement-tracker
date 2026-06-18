import bcrypt from 'bcryptjs';

// Global flag to track if db is connected
export let isDbConnected = false;

export function setDbConnected(status) {
  isDbConnected = status;
}

export function getDbConnected() {
  return isDbConnected;
}

// In-memory collections empty array as default
export const memoryUsers = [];
export const memoryApplications = [];
export const memoryOpportunities = [];

const studentPass = bcrypt.hashSync('student123', 10);
const adminPass = bcrypt.hashSync('admin123', 10);

// Preload standard demo student so login immediately functions
memoryUsers.push({
  _id: 'mock-student-id-101',
  id: 'mock-student-id-101',
  name: 'Abhishek Kumar (Dev-Mode)',
  email: 'student@placement.edu',
  password: studentPass,
  role: 'student',
  resumeUrl: 'https://drive.google.com/file/d/1y67_ResumeAbhishekDemo/view',
  skills: ['react', 'node.js', 'express', 'mongodb', 'javascript', 'git'],
  createdAt: new Date()
});

// Preload standard admin TPO officer so TPO mode login immediately functions too
memoryUsers.push({
  _id: 'mock-admin-id-202',
  id: 'mock-admin-id-202',
  name: 'Prof. Sharma (Dev-Mode)',
  email: 'admin@placement.edu',
  password: adminPass,
  role: 'admin',
  resumeUrl: '',
  skills: [],
  createdAt: new Date()
});
