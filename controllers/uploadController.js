const PdfFile = require("../models/PdfFile");
const fs = require("fs");
const pdfParse = require("pdf-parse");
const axios = require("axios");
const path = require("path");

// Upload & summarize PDF
exports.uploadPdf = async (req, res) => {
  try {
    const dataBuffer = fs.readFileSync(req.file.path);
    const pdfData = await pdfParse(dataBuffer);
    const text = pdfData.text;

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [
              {
                text: `Summarize the following PDF content in bullet points:\n\n${text}`,
              },
            ],
          },
        ],
      }
    );

    const summary =
      response.data.candidates?.[0]?.content?.parts?.[0]?.text || "No summary";

    const saved = await PdfFile.create({
      user: req.user, // 👈 owner ka ID
      filename: req.file.filename,
      summary,
    });

    res.json(saved);
  } catch (err) {
    res.status(500).json({
      error: "Error parsing or summarizing PDF",
      details: err.message,
    });
  }
};

// Get uploads (only user's own)
exports.getUploads = async (req, res) => {
  try {
    const uploads = await PdfFile.find({ user: req.user }).sort({
      createdAt: -1,
    });
    res.json(uploads);
  } catch (err) {
    res
      .status(500)
      .json({ error: "Error fetching uploads", details: err.message });
  }
};

// Delete upload (only owner can delete)
exports.deleteUpload = async (req, res) => {
  try {
    const pdf = await PdfFile.findById(req.params.id);
    if (!pdf) return res.status(404).json({ error: "PDF not found" });

    if (pdf.user.toString() !== req.user) {
      return res
        .status(403)
        .json({ error: "Not authorized to delete this file" });
    }

    const filePath = path.join(__dirname, "../uploads", pdf.filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await PdfFile.findByIdAndDelete(req.params.id);
    res.json({ message: "PDF and summary deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Error deleting PDF", details: err.message });
  }
};

// Download summary as text file (only owner can download)
exports.downloadSummary = async (req, res) => {
  try {
    const pdf = await PdfFile.findById(req.params.id);
    if (!pdf) return res.status(404).json({ error: "PDF not found" });

    if (pdf.user.toString() !== req.user) {
      return res
        .status(403)
        .json({ error: "Not authorized to download this file" });
    }

    const fileName = `${pdf.filename}-summary.txt`;
    const filePath = path.join(__dirname, "../uploads", fileName);

    fs.writeFileSync(filePath, pdf.summary, "utf-8");

    res.download(filePath, fileName, (err) => {
      if (err) {
        console.error("Download error:", err);
      }
      // Delete temp file after sending
      fs.unlinkSync(filePath);
    });
  } catch (err) {
    res
      .status(500)
      .json({ error: "Error downloading summary", details: err.message });
  }
};
