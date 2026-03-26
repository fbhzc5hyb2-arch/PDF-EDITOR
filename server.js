const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');

const app = express();
const PORT = 3456;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// 配置文件上传
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});
const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } });

// 上传PDF
app.post('/api/upload', upload.single('pdf'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: '未上传文件' });
  res.json({
    success: true,
    fileId: req.file.filename,
    originalName: req.file.originalname,
    size: req.file.size
  });
});

// 获取PDF文件
app.get('/api/pdf/:fileId', (req, res) => {
  const filePath = path.join(__dirname, 'uploads', req.params.fileId);
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: '文件不存在' });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.sendFile(filePath);
});

// 保存修改后的PDF（接收前端修改的PDF bytes）
app.post('/api/save/:fileId', async (req, res) => {
  try {
    const { pdfBytes, filename } = req.body;
    if (!pdfBytes) return res.status(400).json({ error: '缺少PDF数据' });

    const buffer = Buffer.from(pdfBytes, 'base64');
    const savedDir = path.join(__dirname, 'saved');
    if (!fs.existsSync(savedDir)) fs.mkdirSync(savedDir, { recursive: true });

    const saveName = `edited-${Date.now()}-${filename || 'document.pdf'}`;
    const savePath = path.join(savedDir, saveName);
    fs.writeFileSync(savePath, buffer);

    res.json({ success: true, savedFile: saveName });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 下载保存的PDF
app.get('/api/download/:filename', (req, res) => {
  const filePath = path.join(__dirname, 'saved', req.params.filename);
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: '文件不存在' });
  res.download(filePath);
});

// 列出上传的文件
app.get('/api/files', (req, res) => {
  const uploadDir = path.join(__dirname, 'uploads');
  if (!fs.existsSync(uploadDir)) return res.json({ files: [] });
  const files = fs.readdirSync(uploadDir).map(f => ({
    id: f,
    name: f.replace(/^\d+-/, ''),
    path: `/api/pdf/${f}`
  }));
  res.json({ files });
});

app.listen(PORT, () => {
  console.log(`PDF编辑器服务运行在 http://localhost:${PORT}`);
});
