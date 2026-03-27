const express = require("express");
const protect = require("../middleware/authMiddleware");

const {
  accessChat,
  fetchChats,
  createGroupChat,
  renameGroup,
  addToGroup,
  removeGroup,
} = require("../controllers/chatControllers");

const router = express.Router();

// ✅ Combine GET & POST for same route
router
  .route("/")
  .get(protect, fetchChats)     // Fetch all chats
  .post(protect, accessChat);   // Access or create 1-on-1 chat

// Group routes
router.post("/group", protect, createGroupChat);
router.put("/rename", protect, renameGroup);
router.put("/groupremove", protect, removeGroup);
router.put("/groupadd", protect, addToGroup);

module.exports = router;