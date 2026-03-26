const path = require('path');
const fs = require('fs');
const os = require('os');

module.exports = (req, res) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { fileId } = req.query;
  const filePath = path.join(os.tmpdir(), fileId);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: '文件不存在（Serverless环境文件是临时的，请重新上传）' });
  }

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Access-Control-Allow-Origin', '*');
  const stream = fs.createReadStream(filePath);
  stream.pipe(res);
};
