const Chat = require("../models/chatModel");
const Message = require("../models/messageModel");
const User = require("../models/userModel");
const mongoose = require("mongoose");

const sendMessage = async (req, res) => {
  const { content, chatId } = req.body;

  if (!content || !chatId) {
    console.log("Invalid data passesd into request");
    
    return res.status(400).json({ message: "All fields are required" });
  }

  if (!mongoose.Types.ObjectId.isValid(chatId)) {
    return res.status(400).json({ message: "Invalid Chat ID" });
  }
   
  var newMessage={
    sender:req.user._id,
    content:content,
    chat:chatId
  };

  try {
    var message=await Message.create(newMessage);

    message=await message.populate("sender","name pic");
    message=await message.populate("chat");
    message=await User.populate(message,{
      path:"chat.users",
      select:"name pic email"
    })

    await Chat.findByIdAndUpdate(req.body.chatId,{
       latestMessage:message
    });
    res.json(message)
  } catch (error) {
    console.log(error);
    
  }
}
  

const allMessage = async (req, res) => {
  try {
    const messages = await Message.find({ chat: req.params.chatId })
      .populate("sender", "name pic email")
      .populate("chat");
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error });
  }
};

module.exports = { sendMessage, allMessage };