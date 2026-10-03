import { Router } from 'express';
import { getHostels, getMaintenanceStaff, getPreventiveInspections, updateInspectionStatus } from '../controllers/masterDataController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = Router();

// Hostels can be accessed by authenticated users (or public for registration)
router.get('/hostels', getHostels);

router.use(authenticate);

router.get('/maintenance-staff', authorizeRoles('WARDEN', 'MAINTENANCE'), getMaintenanceStaff);
router.get('/preventive-inspections', authorizeRoles('WARDEN'), getPreventiveInspections);
router.patch('/preventive-inspections/:id', authorizeRoles('WARDEN'), updateInspectionStatus);

export default router;
