const express = require("express");
const app = express();
const http = require("http");
app.use(express.json());
const path = require("path");
const {Server} = require("socket.io");


const port = 5000;
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173",
        method: ["Get", "Post", "Put", "Delete"]
    }
})

app.set('io', io)

const onlineUsers = new Map();

io.on("connection", (socket) => {
    console.log("User Connected", socket.id);

    socket.on("register", (userId) => {
    onlineUsers.set(userId, socket.id);
    console.log(`Registered user ${userId} with socket ${socket.id}`);
  });

    
    socket.on("disconnect", () => {
    for (let [uid, sid] of onlineUsers.entries()) {
      if (sid === socket.id) {
        onlineUsers.delete(uid);
        console.log(`User ${uid} disconnected`);
        break;
         }
        }
    })
})

module.exports = { io, onlineUsers };

const connectDB = require('./database');
connectDB();


app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const followRoutes = require("./routes/followRoutes");
app.use("/follow", followRoutes);


const userroute = require("./routes/userRoute");
app.use('/user', userroute);

const postRoutes = require('./routes/postRoutes')
app.use('/posts', postRoutes);

const commentRoutes = require('./routes/commentRoute');
app.use('/comment', commentRoutes);

const replyRoutes = require('./routes/replyRouting');
app.use('/commentreply', replyRoutes);

server.listen(port, () => {
    console.log("server is listening at the port ", port);
});

