import express from 'express';
import { 
  getSettings, 
  updateSettings, 
  updateTheme, 
  updateSecurity, 
  updateSession 
} from '../controllers/settingsController.js';

const router = express.Router();

router.get('/', getSettings);
router.put('/', updateSettings);
router.post('/theme', updateTheme);
router.post('/security', updateSecurity);
router.post('/session', updateSession);

export default router;
