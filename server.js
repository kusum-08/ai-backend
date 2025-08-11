const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

// Route imports
const authRoutes = require("./routes/authRoutes");
const generalRoutes = require("./routes/generalRoutes");
const uploadRoutes = require("./routes/uploadRoutes");

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// Serve uploads folder (for PDF access)
app.use("/uploads", express.static("uploads"));

// Routes
app.use("/api/auth", authRoutes); // 👈 Auth (Register/Login)
app.use("/api/general", generalRoutes); // 👈 AI Chat
app.use("/api/upload", uploadRoutes); // 👈 PDF Upload/Summary

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
