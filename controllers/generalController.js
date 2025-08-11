const Chat = require("../models/Chat");
const axios = require("axios");

// Ask AI a question (save for current user)
exports.askQuestion = async (req, res) => {
  try {
    const { question } = req.body;

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [{ parts: [{ text: question }] }],
      }
    );

    const answer =
      response.data.candidates?.[0]?.content?.parts?.[0]?.text || "No response";

    const saved = await Chat.create({
      user: req.user, // 👈 store logged-in user id
      question,
      answer,
    });

    res.json(saved);
  } catch (err) {
    res.status(500).json({
      error: "Error generating answer",
      details: err.message,
    });
  }
};

// Get chat history (only for logged-in user)
exports.getChats = async (req, res) => {
  try {
    const chats = await Chat.find({ user: req.user }).sort({ createdAt: -1 });
    res.json(chats);
  } catch (err) {
    res.status(500).json({
      error: "Error fetching chats",
      details: err.message,
    });
  }
};

// Delete chat (only if owner)
exports.deleteChat = async (req, res) => {
  try {
    const { id } = req.params;
    const chat = await Chat.findById(id);
    if (!chat) return res.status(404).json({ error: "Chat not found" });

    if (chat.user.toString() !== req.user) {
      return res
        .status(403)
        .json({ error: "Not authorized to delete this chat" });
    }

    await chat.deleteOne();
    res.json({ message: "Chat deleted successfully" });
  } catch (err) {
    res.status(500).json({
      error: "Failed to delete chat",
      details: err.message,
    });
  }
};
