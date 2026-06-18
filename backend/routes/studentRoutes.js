import express from 'express';
import { 
  getDashboardStats, 
  getApplications, 
  addApplication, 
  updateApplication, 
  deleteApplication, 
  updateProfile, 
  runAtsKeywordMatch 
} from '../controllers/studentController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/stats', getDashboardStats);
router.get('/applications', getApplications);
router.post('/applications', addApplication);
router.put('/applications/:id', updateApplication);
router.delete('/applications/:id', deleteApplication);
router.put('/profile', updateProfile);
router.get('/ats-match', runAtsKeywordMatch);

export default router;
