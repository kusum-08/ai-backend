const express = require("express");
const multer = require("multer");
const {
  uploadPdf,
  getUploads,
  deleteUpload,
  downloadSummary, // 👈 New controller import
} = require("../controllers/uploadController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});

const upload = multer({ storage });

// Protected routes
router.post("/", protect, upload.single("pdf"), uploadPdf);
router.get("/history", protect, getUploads);
router.delete("/:id", protect, deleteUpload);

// 👇 New route for summary download
router.get("/:id/download", protect, downloadSummary);

module.exports = router;
