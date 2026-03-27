const express = require("express");
const chats = require("./data/data");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const userRoutes = require("./routes/userRoutes");
const cookieParser = require("cookie-parser");
const chatRoutes=require("./routes/chatRoutes")
const { notFound, errorHandler } = require("./middleware/errorMiddleware");
const messageRoutes=require("./routes/messageRoutes")
const path=require("path")
dotenv.config();
connectDB();

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use("/uploads", express.static("uploads"));


/*app.get("/api/chat", (req, res) => {
  res.send(chats);
});*/

app.get("/api/chat/:id", (req, res) => {
  const singleChat = chats.find((c) => c._id === req.params.id);
  res.send(singleChat);
});

app.use("/api/user", userRoutes);
app.use("/api/chat",chatRoutes)
app.use("/api/message",messageRoutes)

const __dirname1 = path.resolve();

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname1, "../frontend/dist")));

  // ✅ Catch-all FIX
  app.use((req, res) => {
    res.sendFile(
      path.resolve(__dirname1, "../frontend", "dist", "index.html")
    );
  });

} else {
  app.get("/", (req, res) => {
    res.send("API is Running Successfully");
  });
}
// middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 4000;

const server=app.listen(PORT, () => {
  console.log(`server is running on port ${PORT}`);
});

const io = require("socket.io")(server, {
  pingTimeout: 60000,
  cors: {
    origin: "http://localhost:5173"
  },
});

/*io.on("connection", (socket) => {
  console.log("connected to socket.io");

  // setup
  socket.on("setup", (userData) => {
    socket.join(userData._id);
    console.log("User connected:", userData._id);
    socket.emit("connected");
  });

  // join chat
  socket.on("join chat", (room) => {
    socket.join(room);
    console.log("User joined Room:", room);
  });

  // typing
  socket.on("typing", (room) => socket.in(room).emit("typing"));

  socket.on("stop typing", (room) => socket.in(room).emit("stop typing"));

  // new message
  socket.on("new message", (newMessageRecieved) => {

    const chat = newMessageRecieved.chat;

    if (!chat) {
      console.log("chat not found");
      return;
    }

    if (!chat.users) {
      console.log("chat.users not defined");
      return;
    }

    chat.users.forEach((user) => {
      if (user._id == newMessageRecieved.sender._id) return;

      socket.in(user._id).emit("message recieved", newMessageRecieved);
    });

  });

});*/


let onlineUsers = [];

io.on("connection", (socket) => {
  console.log("User connected");

  // ✅ SETUP
  socket.on("setup", (userData) => {
    socket.join(userData._id);

    // 🔥 IMPORTANT (missing tha)
    socket.userId = userData._id;

    console.log("User setup:", userData._id);

    // 🟢 add user
    if (!onlineUsers.includes(userData._id)) {
      onlineUsers.push(userData._id);
    }

    // 🔥 send to all users
    io.emit("online users", onlineUsers);

    socket.emit("connected");
  });

  // ✅ JOIN CHAT
  socket.on("join chat", (room) => {
    socket.join(room);
    console.log("User joined Room:", room);
  });

  // ✅ TYPING
  socket.on("typing", (room) => socket.in(room).emit("typing"));
  socket.on("stop typing", (room) => socket.in(room).emit("stop typing"));

  // ✅ NEW MESSAGE
  socket.on("new message", (newMessageRecieved) => {
    const chat = newMessageRecieved.chat;

    if (!chat?.users) return;

    chat.users.forEach((user) => {
      if (user._id == newMessageRecieved.sender._id) return;

      socket.in(user._id).emit("message recieved", newMessageRecieved);
    });
  });

  // 🔴 DISCONNECT
  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.userId);

    onlineUsers = onlineUsers.filter(
      (id) => id !== socket.userId
    );

    io.emit("online users", onlineUsers);
  });
});