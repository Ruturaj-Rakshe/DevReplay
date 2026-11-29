import {Router} from 'express';
import { createNewSessionController, getSessionsController, getAParticularSessionController, updateAParticularSessionController, deleteAParticularSessionController } from '../controllers/sessionController.js';
import { requireAuth } from '../middlewares/requireAuth.js';

const router = Router();

// base path: /api/session
router.get('/', requireAuth, getSessionsController);
router.post('/', requireAuth, createNewSessionController);
router.get('/:id', requireAuth, getAParticularSessionController);
router.patch('/:id', requireAuth, updateAParticularSessionController);
router.delete('/:id', requireAuth, deleteAParticularSessionController);







export default router;