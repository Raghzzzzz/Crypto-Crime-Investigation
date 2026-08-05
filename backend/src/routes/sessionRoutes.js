import express from 'express';
import { getSessions, terminateSession } from '../controllers/sessionController.js';

const router = express.Router();

router.get('/', getSessions);
router.delete('/:id', terminateSession);

export default router;
