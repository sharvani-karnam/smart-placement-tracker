import { Application } from '../models/Application.js';
import { User } from '../models/User.js';
import { isDbConnected, memoryUsers, memoryApplications } from '../config/inMemoryDb.js';

// Required skills for MERN level entry roles requested by admin boards
const RECRUITING_ESSENTIAL_SKILLS = [
  'React', 'Node.js', 'Express', 'MongoDB', 'JavaScript', 'Git', 'REST API'
];

export const getDashboardStats = async (req, res) => {
  try {
    const studentId = req.user.id;
    
    if (!isDbConnected) {
      const apps = memoryApplications.filter(a => a.studentId === studentId);
      const stats = {
        total: apps.length,
        applied: apps.filter(a => a.status === 'Applied').length,
        oaCleared: apps.filter(a => a.status === 'OA Cleared').length,
        interview: apps.filter(a => a.status === 'Interview').length,
        rejected: apps.filter(a => a.status === 'Rejected').length,
        selected: apps.filter(a => a.status === 'Selected').length
      };
      return res.status(200).json({ stats });
    }

    const apps = await Application.find({ studentId });
    
    // Calculate student-level placement stats
    const stats = {
      total: apps.length,
      applied: apps.filter(a => a.status === 'Applied').length,
      oaCleared: apps.filter(a => a.status === 'OA Cleared').length,
      interview: apps.filter(a => a.status === 'Interview').length,
      rejected: apps.filter(a => a.status === 'Rejected').length,
      selected: apps.filter(a => a.status === 'Selected').length // Placement offers
    };

    res.status(200).json({ stats });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching placement stats', error: error.message });
  }
};

export const getApplications = async (req, res) => {
  try {
    const studentId = req.user.id;
    
    if (!isDbConnected) {
      let apps = memoryApplications.filter(a => a.studentId === studentId);
      const { search, status } = req.query;
      if (status && status !== 'All') {
        apps = apps.filter(a => a.status.toLowerCase() === status.toLowerCase());
      }
      if (search) {
        const q = search.toLowerCase();
        apps = apps.filter(a => 
          a.companyName.toLowerCase().includes(q) || 
          a.role.toLowerCase().includes(q)
        );
      }
      return res.status(200).json({ applications: apps });
    }

    let apps = await Application.find({ studentId });
    
    const { search, status } = req.query;
    if (status && status !== 'All') {
      apps = apps.filter(a => a.status.toLowerCase() === status.toLowerCase());
    }
    if (search) {
      const q = search.toLowerCase();
      apps = apps.filter(a => 
        a.companyName.toLowerCase().includes(q) || 
        a.role.toLowerCase().includes(q)
      );
    }

    res.status(200).json({ applications: apps });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching applications registry', error: error.message });
  }
};

export const addApplication = async (req, res) => {
  try {
    const { companyName, role, package: salaryPackage, status, applicationDate, notes } = req.body;
    
    if (!companyName || !role || !salaryPackage) {
      return res.status(400).json({ message: 'Missing fields: Company name, job title, and salary are required.' });
    }

    if (!isDbConnected) {
      const mockId = 'mock-app-' + Date.now();
      const newApp = {
        _id: mockId,
        id: mockId,
        studentId: req.user.id,
        studentName: req.user.name,
        companyName,
        role,
        package: salaryPackage,
        status: status || 'Applied',
        applicationDate: applicationDate || new Date().toISOString().split('T')[0],
        notes: notes || ''
      };
      memoryApplications.push(newApp);
      return res.status(201).json({ message: 'Placement application logged successfully (Dev Mode)', application: newApp });
    }

    const newApp = await Application.create({
      studentId: req.user.id,
      studentName: req.user.name,
      companyName,
      role,
      package: salaryPackage,
      status: status || 'Applied',
      applicationDate: applicationDate || new Date().toISOString().split('T')[0],
      notes: notes || ''
    });

    res.status(201).json({ message: 'Placement application logged successfully', application: newApp });
  } catch (error) {
    res.status(500).json({ message: 'Failed to record job entry', error: error.message });
  }
};

export const updateApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const { companyName, role, package: salaryPackage, status, applicationDate, notes } = req.body;
    
    if (!isDbConnected) {
      const appIndex = memoryApplications.findIndex(a => a.id === id || a._id === id);
      if (appIndex === -1) {
        return res.status(404).json({ message: 'Job application entry not found' });
      }
      const app = memoryApplications[appIndex];
      if (app.studentId !== req.user.id) {
        return res.status(403).json({ message: 'Denied: Unauthorized modify action rejected.' });
      }
      const updated = {
        ...app,
        companyName: companyName !== undefined ? companyName : app.companyName,
        role: role !== undefined ? role : app.role,
        package: salaryPackage !== undefined ? salaryPackage : app.package,
        status: status !== undefined ? status : app.status,
        applicationDate: applicationDate !== undefined ? applicationDate : app.applicationDate,
        notes: notes !== undefined ? notes : app.notes
      };
      memoryApplications[appIndex] = updated;
      return res.status(200).json({ message: 'Application records updated (Dev Mode)', application: updated });
    }

    const app = await Application.findById(id);
    if (!app) {
      return res.status(404).json({ message: 'Job application entry not found' });
    }

    if (app.studentId !== req.user.id) {
      return res.status(403).json({ message: 'Denied: Unauthorized modify action rejected.' });
    }

    const updated = await Application.findByIdAndUpdate(id, {
      companyName,
      role,
      package: salaryPackage,
      status,
      applicationDate,
      notes
    }, { new: true });

    res.status(200).json({ message: 'Application records updated', application: updated });
  } catch (error) {
    res.status(500).json({ message: 'Failed to write application logs', error: error.message });
  }
};

export const deleteApplication = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isDbConnected) {
      const appIndex = memoryApplications.findIndex(a => a.id === id || a._id === id);
      if (appIndex === -1) {
        return res.status(404).json({ message: 'Application record not logged' });
      }
      const app = memoryApplications[appIndex];
      if (app.studentId !== req.user.id) {
        return res.status(403).json({ message: 'Denied: Unauthorized delete action.' });
      }
      memoryApplications.splice(appIndex, 1);
      return res.status(200).json({ message: 'Application details removed from server (Dev Mode)' });
    }

    const app = await Application.findById(id);
    if (!app) {
      return res.status(404).json({ message: 'Application record not logged' });
    }

    if (app.studentId !== req.user.id) {
      return res.status(403).json({ message: 'Denied: Unauthorized delete action.' });
    }

    await Application.findByIdAndDelete(id);
    res.status(200).json({ message: 'Application details removed from server' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to purge database application row', error: error.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { resumeUrl, skills } = req.body;
    
    let parsedSkills = [];
    if (Array.isArray(skills)) {
      parsedSkills = skills.map(s => s.trim().toLowerCase());
    } else if (typeof skills === 'string') {
      parsedSkills = skills.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
    }

    if (!isDbConnected) {
      const userIndex = memoryUsers.findIndex(u => u.id === req.user.id || u._id === req.user.id);
      if (userIndex === -1) {
        return res.status(404).json({ message: 'User not found' });
      }
      memoryUsers[userIndex].resumeUrl = resumeUrl || '';
      memoryUsers[userIndex].skills = parsedSkills;
      const updatedUser = memoryUsers[userIndex];
      return res.status(200).json({ 
        message: 'Student placement resume profiles updated successfully (Dev Mode)', 
        user: {
          id: updatedUser._id,
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
          resumeUrl: updatedUser.resumeUrl,
          skills: updatedUser.skills
        }
      });
    }

    const updatedUser = await User.findByIdAndUpdate(req.user.id, {
      resumeUrl: resumeUrl || '',
      skills: parsedSkills
    }, { new: true });

    res.status(200).json({ 
      message: 'Student placement resume profiles updated successfully', 
      user: {
        id: updatedUser._id || updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        resumeUrl: updatedUser.resumeUrl,
        skills: updatedUser.skills
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to process student profile update', error: error.message });
  }
};

export const runAtsKeywordMatch = async (req, res) => {
  try {
    const user = isDbConnected 
      ? await User.findById(req.user.id)
      : memoryUsers.find(u => u.id === req.user.id || u._id === req.user.id);

    if (!user) {
      return res.status(404).json({ message: 'Student database entry record not found' });
    }

    const studentSkills = (user.skills || []).map(s => s.toLowerCase());
    const matched = [];
    const missing = [];

    RECRUITING_ESSENTIAL_SKILLS.forEach(essential => {
      const hasSkill = studentSkills.some(studentSkill => 
        studentSkill === essential.toLowerCase() || 
        studentSkill.includes(essential.toLowerCase()) || 
        essential.toLowerCase().includes(studentSkill)
      );

      if (hasSkill) {
        matched.push(essential);
      } else {
        missing.push(essential);
      }
    });

    // Score computation
    let score = 0;
    if (RECRUITING_ESSENTIAL_SKILLS.length > 0) {
      score = Math.round((matched.length / RECRUITING_ESSENTIAL_SKILLS.length) * 100);
    }

    // Profile complete booster credit: has Google Drive Resume Url
    const hasResumeLink = !!(user.resumeUrl && user.resumeUrl.toLowerCase().includes('drive.google.com'));
    if (hasResumeLink && score > 0) {
      score = Math.min(score + 15, 100); 
    }

    res.status(200).json({
      atsScore: score,
      matchedSkills: matched,
      missingSkills: missing,
      hasResumeLink
    });
  } catch (error) {
    res.status(500).json({ message: 'Error verifying ATS string match criteria', error: error.message });
  }
};
