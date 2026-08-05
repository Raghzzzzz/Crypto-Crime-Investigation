let feedbackStore = [
  {
    id: 'FB-2026-0001',
    rating: 5,
    type: 'Feature Request',
    module: 'Graph Analysis',
    subject: 'Request for custom Neo4j Cypher query exporter',
    message: 'It would be great to export raw Cypher queries directly from the React Flow canvas.',
    status: 'Pending Review',
    submittedDate: '2026-07-23 14:00 UTC',
    anonymous: false,
    contactInfo: 's.connor@fiu.gov.org'
  },
  {
    id: 'FB-2026-0002',
    rating: 4,
    type: 'UI Suggestion',
    module: 'Wallet Investigation',
    subject: 'Risk Score meter color gradient',
    message: 'The radial risk gauge animation looks amazing in dark navy mode!',
    status: 'Reviewed',
    submittedDate: '2026-07-22 11:30 UTC',
    anonymous: true,
    contactInfo: null
  }
];

export const submitFeedback = (req, res) => {
  const { rating, type, module, subject, message, anonymous, allowFollowup, contactInfo } = req.body;
  const newFeedback = {
    id: `FB-2026-${Math.floor(1000 + Math.random() * 9000)}`,
    rating: rating || 5,
    type: type || 'General Feedback',
    module: module || 'Dashboard',
    subject: subject || 'Platform Experience',
    message: message || 'Great platform user experience.',
    status: 'Pending Review',
    submittedDate: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
    anonymous: !!anonymous,
    contactInfo: allowFollowup ? (contactInfo || 's.connor@fiu.gov.org') : null
  };

  feedbackStore.unshift(newFeedback);

  res.status(201).json({
    success: true,
    data: newFeedback,
    message: 'Feedback Submitted Successfully'
  });
};

export const getFeedbackList = (req, res) => {
  res.json({ success: true, data: feedbackStore });
};

export const getFeedbackById = (req, res) => {
  const { id } = req.params;
  const item = feedbackStore.find(f => f.id === id);
  if (!item) return res.status(404).json({ success: false, message: 'Feedback entry not found' });
  res.json({ success: true, data: item });
};

export const deleteFeedback = (req, res) => {
  const { id } = req.params;
  feedbackStore = feedbackStore.filter(f => f.id !== id);
  res.json({ success: true, message: `Feedback ${id} removed` });
};
