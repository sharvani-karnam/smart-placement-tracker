import express from 'express';
import { 
  getAdminOverview, 
  getAllStudents, 
  deleteStudent, 
  getAllOpportunities, 
  addOpportunity, 
  deleteOpportunity 
} from '../controllers/adminController.js';
import { authMiddleware, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authMiddleware);

// Getting recruitment drives is open to authenticated students and admins alike
router.get('/opportunities', getAllOpportunities);

// Remaining actions are strict admin controllers
router.get('/overview', adminOnly, getAdminOverview);
router.get('/students', adminOnly, getAllStudents);
router.delete('/students/:id', adminOnly, deleteStudent);
router.post('/opportunities', adminOnly, addOpportunity);
router.delete('/opportunities/:id', adminOnly, deleteOpportunity);

export default router;
