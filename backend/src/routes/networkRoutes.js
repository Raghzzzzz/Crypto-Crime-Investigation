import express from 'express';
import { getNetworkTelemetry } from '../controllers/networkController.js';

const router = express.Router();

router.get('/', getNetworkTelemetry);

export default router;
