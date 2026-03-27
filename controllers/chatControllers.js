const Chat = require("../models/chatModel");
const User = require("../models/userModel");
const Message = require("../models/messageModel");
const mongoose=require("mongoose")

const accessChat = async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).send("UserId param not sent");
    }

    let isChat = await Chat.find({
      isGroupChat: false,
      $and: [
        { users: { $elemMatch: { $eq: req.user._id } } },
        { users: { $elemMatch: { $eq: userId } } },
      ],
    }).populate("users", "-password");

    if (isChat.length > 0) {
      return res.send(isChat[0]);
    }

    const chatData = {
      chatName: "sender",
      isGroupChat: false,
      users: [req.user._id, userId], // ✅ two different users
    };

    const createdChat = await Chat.create(chatData);

    const fullChat = await Chat.findById(createdChat._id).populate(
      "users",
      "-password"
    );

    res.status(200).send(fullChat);
  } catch (error) {
    console.log(error);
    res.status(500).send("Error");
  }
};

const fetchChats = async (req, res) => {
  try {
    console.log("FetchChats API Hit");

    if (!req.user || !req.user._id) {
      console.log("No user found in request!");
      return res.status(401).json({ message: "User not authorized" });
    }

    console.log("Logged User Object:", req.user);

    // ✅ Convert user._id to ObjectId
    const userId = new mongoose.Types.ObjectId(req.user._id);
    console.log("Converted userId:", userId);

    // ✅ Fetch chats
    const chats = await Chat.find({ users: { $elemMatch: { $eq: userId } } })
      .populate("users", "-password")
      .populate("groupAdmin", "-password")
      .populate({
        path: "latestMessage",
        populate: { path: "sender", select: "name pic email" },
      })
      .sort({ updatedAt: -1 });

    console.log("Chats fetched from DB:", chats);

    // ✅ Return response
    res.status(200).json(chats);
  } catch (error) {
    console.log("FetchChats Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};



const createGroupChat = async (req, res) => {

  if (!req.body.users || !req.body.name) {
    return res.status(400).json({
      message: "All fields are required"
    });
  }

  let users = req.body.users;

  if (typeof users === "string") {
    users = JSON.parse(users);
  }

  if (users.length < 2) {
    return res.status(400).json({
      message: "More than 2 users are required to form a group chat"
    });
  }

  users.push(req.user._id);

  try {

    const groupChat = await Chat.create({
      chatName: req.body.name,
      isGroupChat: true,
      users,
      groupAdmin: req.user._id
    });

    const fullGroupChat = await Chat.findById(groupChat._id)
      .populate("users", "-password")
      .populate("groupAdmin", "-password");

    res.status(200).json(fullGroupChat);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Internal server error"
    });

  }
};
const renameGroup = async (req, res) => {
  const { chatId, chatName } = req.body;

  const updatedChat = await Chat.findByIdAndUpdate(
    chatId,
    {
      chatName: chatName
    },
    {
      new: true
    }
  )
    .populate("users", "-password")
    .populate("groupAdmin", "-password");

  if (!updatedChat) {
    return res.status(404).json({
      message: "Chat not found"
    });
  } else {
    return res.json(updatedChat);
  }
};


const addToGroup = async (req, res) => {
  const { chatId, userId } = req.body;

  const added = await Chat.findByIdAndUpdate(
    chatId,
    {
      $push: { users: userId }
    },
    { new: true }
  )
    .populate("users", "-password")
    .populate("groupAdmin", "-password");

  if (!added) {
    return res.status(404).json({
      message: "Chat not found"
    });
  } else {
    return res.status(200).json(added);
  }
};

const removeGroup = async (req, res) => {
  const { chatId, userId } = req.body;

  const removed = await Chat.findByIdAndUpdate(
    chatId,
    {
      $pull: { users: userId }
    },
    { new: true }
  )
    .populate("users", "-password")
    .populate("groupAdmin", "-password");

  if (!removed) {
    return res.status(404).json({
      message: "Chat not found"
    });
  } else {
    return res.status(200).json(removed);
  }
};




module.exports = { 
  accessChat ,
  fetchChats,
  createGroupChat,
   renameGroup,
   addToGroup,
   removeGroup 
};