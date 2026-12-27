const multer = require('multer');
const fs = require('fs');
const path = require('path');

const DOSSIER = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(DOSSIER, { recursive: true });
const TYPES = { 'image/jpeg': '.jpg', 'image/png': '.png' };

module.exports = multer({
  storage: multer.diskStorage({
    destination: DOSSIER,
    filename: (req, file, cb) => cb(null, Date.now() + TYPES[file.mimetype]),
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, file.mimetype in TYPES),
});
