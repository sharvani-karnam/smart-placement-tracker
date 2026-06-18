import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { isDbConnected, memoryUsers } from '../config/inMemoryDb.js';

const JWT_SECRET = process.env.JWT_SECRET || 'capstone_super_secret_placement_key_2026';

export const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    if (!isDbConnected) {
      const existingUser = memoryUsers.find(u => u.email === email);
      if (existingUser) {
        return res.status(400).json({ message: 'Email already registered' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const userRole = role === 'admin' ? 'admin' : 'student';
      const mockId = 'mock-user-' + Date.now();
      
      const newUser = {
        _id: mockId,
        id: mockId,
        name,
        email,
        password: hashedPassword,
        role: userRole,
        resumeUrl: '',
        skills: []
      };
      
      memoryUsers.push(newUser);

      const token = jwt.sign(
        { id: mockId, role: userRole, email, name },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      return res.status(201).json({
        message: 'Account registered successfully (Dev Mode)',
        token,
        user: {
          id: mockId,
          name,
          email,
          role: userRole,
          resumeUrl: '',
          skills: []
        }
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userRole = role === 'admin' ? 'admin' : 'student';

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role: userRole,
      resumeUrl: '',
      skills: []
    });

    const token = jwt.sign(
      { id: newUser._id || newUser.id, role: newUser.role, email: newUser.email, name: newUser.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'Account registered successfully',
      token,
      user: {
        id: newUser._id || newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        resumeUrl: newUser.resumeUrl,
        skills: newUser.skills
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during registration', error: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please enter details' });
    }

    if (!isDbConnected) {
      const user = memoryUsers.find(u => u.email === email);
      if (!user) {
        return res.status(401).json({ message: 'No registered student details matching this login' });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
         return res.status(401).json({ message: 'Invalid credentials. Password verification failed.' });
      }

      const token = jwt.sign(
        { id: user.id || user._id, role: user.role, email: user.email, name: user.name },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      return res.status(200).json({
        message: 'Authentication validated successfully (Dev Mode)',
        token,
        user: {
          id: user.id || user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          skills: user.skills || [],
          resumeUrl: user.resumeUrl || ''
        }
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'No registered student details matching this login' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials. Password verification failed.' });
    }

    const token = jwt.sign(
      { id: user._id || user.id, role: user.role, email: user.email, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(200).json({
      message: 'Authentication validated successfully',
      token,
      user: {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        skills: user.skills || [],
        resumeUrl: user.resumeUrl || ''
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during login', error: error.message });
  }
};

export const getProfile = async (req, res) => {
  try {
    if (!isDbConnected) {
      let user = memoryUsers.find(u => u.id === req.user.id || u._id === req.user.id || u.email === req.user.email);
      if (!user) {
        // Auto-recreate user on-the-fly inside local memory state to prevent 404 during server restarts
        user = {
          _id: req.user.id || 'mock-user-' + Date.now(),
          id: req.user.id || 'mock-user-' + Date.now(),
          name: req.user.name || 'Abhishek Kumar',
          email: req.user.email || 'student@placement.edu',
          role: req.user.role || 'student',
          resumeUrl: 'https://drive.google.com/file/d/1y67_ResumeAbhishekDemo/view',
          skills: ['react', 'node.js', 'express', 'mongodb', 'javascript', 'git']
        };
        memoryUsers.push(user);
      }
      return res.status(200).json({
        user: {
          id: user.id || user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          skills: user.skills || [],
          resumeUrl: user.resumeUrl || ''
        }
      });
    }

    let user = await User.findById(req.user.id);
    if (!user && req.user.email) {
      user = await User.findOne({ email: req.user.email });
    }
    
    if (!user) {
      // Re-create user gracefully on the fly if DB is connected but user is missing from collection
      const pass = bcrypt.hashSync('student123', 10);
      user = await User.create({
        _id: req.user.id,
        name: req.user.name || 'Abhishek Kumar',
        email: req.user.email || 'student@placement.edu',
        password: pass,
        role: req.user.role || 'student',
        resumeUrl: 'https://drive.google.com/file/d/1y67_ResumeAbhishekDemo/view',
        skills: ['react', 'node.js', 'express', 'mongodb', 'javascript', 'git']
      });
    }

    res.status(200).json({
      user: {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        skills: user.skills || [],
        resumeUrl: user.resumeUrl || ''
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching user profile' });
  }
};
