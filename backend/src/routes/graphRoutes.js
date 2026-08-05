import express from 'express';
import { 
  getGraphTopology, 
  getShortestPath, 
  getNodeDetails, 
  getHeatmapData 
} from '../controllers/graphController.js';

const router = express.Router();

router.get('/topology', getGraphTopology);
router.post('/shortest-path', getShortestPath);
router.get('/node/:wallet', getNodeDetails);
router.get('/heatmap', getHeatmapData);

export default router;
