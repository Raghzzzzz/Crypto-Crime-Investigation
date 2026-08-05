export function validateUpload(req, res, next) {
  const { fileName, fileSize } = req.body;

  const allowedExtensions = ['.png', '.jpg', '.jpeg', '.pdf', '.txt', '.json', '.csv', '.pcap'];
  const maxSizeBytes = 20 * 1024 * 1024; // 20MB

  if (fileSize && fileSize > maxSizeBytes) {
    return res.status(400).json({ success: false, message: 'Payload Exceeds 20MB Limits' });
  }

  next();
}
