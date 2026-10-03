import { Router } from 'express';
import {
  suggestClassification,
  createComplaint,
  getComplaints,
  getComplaintById,
  assignComplaint,
  startWork,
  completeRepair,
  verifyComplaint,
  overridePriority,
  escalateComplaint
} from '../controllers/complaintController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = Router();

// Suggestion endpoint can be called as student types
router.post('/suggest', suggestClassification);

// Protected complaint endpoints
router.use(authenticate);

router.get('/', getComplaints);
router.post('/', authorizeRoles('STUDENT', 'WARDEN'), createComplaint);
router.get('/:id', getComplaintById);

// Lifecycle actions
router.post('/:id/assign', authorizeRoles('WARDEN'), assignComplaint);
router.post('/:id/start', authorizeRoles('MAINTENANCE', 'WARDEN'), startWork);
router.post('/:id/complete', authorizeRoles('MAINTENANCE'), completeRepair);
router.post('/:id/verify', authorizeRoles('STUDENT', 'WARDEN'), verifyComplaint);
router.patch('/:id/priority', authorizeRoles('WARDEN'), overridePriority);
router.post('/:id/escalate', escalateComplaint);

export default router;
