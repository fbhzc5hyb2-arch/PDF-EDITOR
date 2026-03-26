const fs = require('fs');
const path = require('path');
const os = require('os');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { pdfBytes, filename } = req.body;
    if (!pdfBytes) return res.status(400).json({ error: '缺少PDF数据' });

    const buffer = Buffer.from(pdfBytes, 'base64');
    const saveName = `edited-${Date.now()}-${filename || 'document.pdf'}`;
    const savePath = path.join(os.tmpdir(), saveName);
    fs.writeFileSync(savePath, buffer);

    res.json({ success: true, savedFile: saveName });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
