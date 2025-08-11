const mongoose = require("mongoose");

const pdfSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  filename: String,
  summary: String,
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("PdfFile", pdfSchema);
