import { User } from '../models/User.js';
import { Application } from '../models/Application.js';
import { Opportunity } from '../models/Opportunity.js';
import { isDbConnected, memoryUsers, memoryApplications, memoryOpportunities } from '../config/inMemoryDb.js';

export const getAdminOverview = async (req, res) => {
  try {
    if (!isDbConnected) {
      const students = memoryUsers.filter(u => u.role === 'student');
      const apps = memoryApplications;
      
      const totalStudents = students.length;
      const totalApplications = apps.length;
      
      // Placed is status = 'Selected'
      const totalOffers = apps.filter(a => a.status === 'Selected').length;

      // Placed percentage = (students placed / total students) * 100
      const placedStudents = new Set(
        apps.filter(a => a.status === 'Selected').map(a => a.studentId)
      );
      const totalPlacedCount = placedStudents.size;
      const placementPercentage = totalStudents > 0 
        ? Math.round((totalPlacedCount / totalStudents) * 100)
        : 0;

      // Category distribution counts
      const statusCounts = {
        'Applied': apps.filter(a => a.status === 'Applied').length,
        'OA Cleared': apps.filter(a => a.status === 'OA Cleared').length,
        'Interview': apps.filter(a => a.status === 'Interview').length,
        'Rejected': apps.filter(a => a.status === 'Rejected').length,
        'Selected': apps.filter(a => a.status === 'Selected').length
      };

      // Funnel aggregates
      const applied_pool = totalApplications;
      const oa_pool = apps.filter(a => ['OA Cleared', 'Interview', 'Selected'].includes(a.status)).length;
      const interview_pool = apps.filter(a => ['Interview', 'Selected'].includes(a.status)).length;
      const selected_pool = totalOffers;

      const funnel = [
        { stage: 'Applied Base', count: applied_pool },
        { stage: 'OA Cleared', count: oa_pool },
        { stage: 'Interview', count: interview_pool },
        { stage: 'Offers Recieved', count: selected_pool }
      ];

      return res.status(200).json({
        metrics: {
          totalStudents,
          totalApplications,
          totalOffers,
          placementPercentage
        },
        charts: {
          statusCounts,
          funnel
        }
      });
    }

    const students = await User.find({ role: 'student' });
    const apps = await Application.find({});
    
    const totalStudents = students.length;
    const totalApplications = apps.length;
    
    // Placed is status = 'Selected'
    const totalOffers = apps.filter(a => a.status === 'Selected').length;

    // Placed percentage = (students placed / total students) * 100
    const placedStudents = new Set(
      apps.filter(a => a.status === 'Selected').map(a => a.studentId)
    );
    const totalPlacedCount = placedStudents.size;
    const placementPercentage = totalStudents > 0 
      ? Math.round((totalPlacedCount / totalStudents) * 100)
      : 0;

    // Category distribution counts
    const statusCounts = {
      'Applied': apps.filter(a => a.status === 'Applied').length,
      'OA Cleared': apps.filter(a => a.status === 'OA Cleared').length,
      'Interview': apps.filter(a => a.status === 'Interview').length,
      'Rejected': apps.filter(a => a.status === 'Rejected').length,
      'Selected': apps.filter(a => a.status === 'Selected').length
    };

    // Funnel aggregates
    const applied_pool = totalApplications;
    const oa_pool = apps.filter(a => ['OA Cleared', 'Interview', 'Selected'].includes(a.status)).length;
    const interview_pool = apps.filter(a => ['Interview', 'Selected'].includes(a.status)).length;
    const selected_pool = totalOffers;

    const funnel = [
      { stage: 'Applied Base', count: applied_pool },
      { stage: 'OA Cleared', count: oa_pool },
      { stage: 'Interview', count: interview_pool },
      { stage: 'Offers Recieved', count: selected_pool }
    ];

    res.status(200).json({
      metrics: {
        totalStudents,
        totalApplications,
        totalOffers,
        placementPercentage
      },
      charts: {
        statusCounts,
        funnel
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error building admin workspace analytics', error: error.message });
  }
};

export const getAllStudents = async (req, res) => {
  try {
    if (!isDbConnected) {
      const students = memoryUsers.filter(u => u.role === 'student');
      const safeStudents = students.map(s => ({
        id: s._id || s.id,
        name: s.name,
        email: s.email,
        skills: s.skills || [],
        resumeUrl: s.resumeUrl || '',
        createdAt: s.createdAt || new Date()
      }));
      return res.status(200).json({ students: safeStudents });
    }

    const students = await User.find({ role: 'student' });
    const safeStudents = students.map(s => ({
      id: s._id || s.id,
      name: s.name,
      email: s.email,
      skills: s.skills || [],
      resumeUrl: s.resumeUrl || '',
      createdAt: s.createdAt
    }));
    res.status(200).json({ students: safeStudents });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving student roster', error: error.message });
  }
};

export const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!isDbConnected) {
      const userIndex = memoryUsers.findIndex(u => (u.id === id || u._id === id) && u.role === 'student');
      if (userIndex === -1) {
        return res.status(404).json({ message: 'Student database entry record not found' });
      }
      memoryUsers.splice(userIndex, 1);
      // Purgeassociated apps from memory
      for (let i = memoryApplications.length - 1; i >= 0; i--) {
        if (memoryApplications[i].studentId === id) {
          memoryApplications.splice(i, 1);
        }
      }
      return res.status(200).json({ message: 'Student and related application history purged from databases (Dev Mode)' });
    }

    const student = await User.findByIdAndDelete(id);
    if (!student) {
      return res.status(404).json({ message: 'Student database entry record not found' });
    }

    // Purge associated application logs
    const apps = await Application.find({ studentId: id });
    for (let app of apps) {
      await Application.findByIdAndDelete(app._id || app.id);
    }

    res.status(200).json({ message: 'Student and related application history purged from databases' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete student profiles', error: error.message });
  }
};

export const getAllOpportunities = async (req, res) => {
  try {
    if (!isDbConnected) {
      return res.status(200).json({ opportunities: memoryOpportunities });
    }

    const opps = await Opportunity.find({});
    res.status(200).json({ opportunities: opps });
  } catch (error) {
    res.status(500).json({ message: 'Failed to access recruitment calendar', error: error.message });
  }
};

export const addOpportunity = async (req, res) => {
  try {
    const { companyName, role, package: salaryPackage, eligibility, details, deadline } = req.body;

    if (!companyName || !role || !salaryPackage || !eligibility || !deadline) {
      return res.status(400).json({ message: 'Required details: Company, role, package, eligibility criteria, and deadline are mandatory' });
    }

    if (!isDbConnected) {
      const mockId = 'mock-opp-' + Date.now();
      const newOpp = {
        _id: mockId,
        id: mockId,
        companyName,
        role,
        package: salaryPackage,
        eligibility,
        details: details || '',
        deadline
      };
      memoryOpportunities.push(newOpp);
      return res.status(201).json({ message: 'Recruitment opportunity drive listed successfully (Dev Mode)', opportunity: newOpp });
    }

    const newOpp = await Opportunity.create({
      companyName,
      role,
      package: salaryPackage,
      eligibility,
      details: details || '',
      deadline
    });

    res.status(201).json({ message: 'Recruitment opportunity drive listed successfully', opportunity: newOpp });
  } catch (error) {
    res.status(500).json({ message: 'Failed to post drive', error: error.message });
  }
};

export const deleteOpportunity = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isDbConnected) {
      const oppIndex = memoryOpportunities.findIndex(o => o.id === id || o._id === id);
      if (oppIndex === -1) {
        return res.status(404).json({ message: 'Active recruitment opportunity details not logged on drive' });
      }
      memoryOpportunities.splice(oppIndex, 1);
      return res.status(200).json({ message: 'Recruitment drive successfully archived (Dev Mode)' });
    }

    const opp = await Opportunity.findByIdAndDelete(id);
    if (!opp) {
      return res.status(404).json({ message: 'Active recruitment opportunity details not logged on drive' });
    }
    res.status(200).json({ message: 'Recruitment drive successfully archived' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete placement option', error: error.message });
  }
};
