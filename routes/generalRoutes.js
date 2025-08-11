const express = require("express");
const {
  askQuestion,
  getChats,
  deleteChat,
} = require("../controllers/generalController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/ask", protect, askQuestion);
router.get("/history", protect, getChats);
router.delete("/:id", protect, deleteChat);

module.exports = router;
