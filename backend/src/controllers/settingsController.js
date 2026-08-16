import dbService from '../services/dbService.js';
import auditService from '../services/auditService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

export const getSettings = async (req, res) => {
  try {
    const settings = await dbService.getSettings();
    return successResponse(res, settings, 'Platform settings retrieved');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_GET_SETTINGS');
  }
};

export const updateSettings = async (req, res) => {
  try {
    const newSettings = req.body;
    const updated = await dbService.updateSettings(newSettings);

    await auditService.log({
      agentName: req.user ? req.user.name : 'Administrator',
      agentRole: req.user ? req.user.role : 'ADMIN',
      action: 'PLATFORM_SETTINGS_UPDATED',
      ipAddress: req.ip
    });

    return successResponse(res, updated, 'Platform settings updated');
  } catch (err) {
    return errorResponse(res, err.message, 500, 'ERR_UPDATE_SETTINGS');
  }
};

export default {
  getSettings,
  updateSettings
};
