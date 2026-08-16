import { Server } from 'socket.io';
import logger from '../utils/logger.js';

let ioInstance = null;

/**
 * SentinelTrace AI - Real-Time Forensic WebSocket Broadcast Engine
 */
export function initWebSocket(server) {
  ioInstance = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST']
    }
  });

  ioInstance.on('connection', (socket) => {
    logger.info(`[WebSocket Gateway] Investigator client connected: ${socket.id}`);

    socket.emit('system:ready', {
      service: 'SentinelTrace Real-Time Stream Engine',
      timestamp: new Date().toISOString(),
      activeClearance: 'Zero-Trust Stream Active'
    });

    socket.on('disconnect', () => {
      logger.info(`[WebSocket Gateway] Client disconnected: ${socket.id}`);
    });
  });

  return ioInstance;
}

export const websocketService = {
  getIO: () => ioInstance,

  broadcast: (event, payload) => {
    if (ioInstance) {
      ioInstance.emit(event, { ...payload, broadcastAt: new Date().toISOString() });
    }
  },

  broadcastCriticalAlert: (alertData) => {
    websocketService.broadcast('alert:critical', {
      title: 'CRITICAL: High-Risk Laundering Alert',
      severity: 'DEFCON-2',
      ...alertData
    });
  },

  broadcastCaseUpdate: (caseData) => {
    websocketService.broadcast('case:updated', caseData);
  },

  broadcastEvidenceUpload: (evidenceData) => {
    websocketService.broadcast('evidence:uploaded', evidenceData);
  },

  broadcastAICompleted: (aiData) => {
    websocketService.broadcast('ai:completed', aiData);
  },

  broadcastBlockchainEvent: (eventData) => {
    websocketService.broadcast('blockchain:event', eventData);
  },

  broadcastPermissionChange: (permissionData) => {
    websocketService.broadcast('permission:changed', permissionData);
  },

  broadcastInboxItem: (item) => {
    websocketService.broadcast('inbox:new_item', item);
  },

  broadcastInboxUpdate: (item) => {
    websocketService.broadcast('inbox:updated', item);
  },

  broadcastTeamUpdate: (teamData) => {
    websocketService.broadcast('case:team_updated', teamData);
  },

  broadcastTimelineEvent: (timelineData) => {
    websocketService.broadcast('case:timeline_event', timelineData);
  },

  broadcastDiscussionMessage: (discussionData) => {
    websocketService.broadcast('case:discussion_message', discussionData);
  },

  broadcastEvidenceReview: (reviewData) => {
    websocketService.broadcast('evidence:reviewed', reviewData);
  }
};

export default websocketService;
