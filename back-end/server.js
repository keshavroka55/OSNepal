import app from "./src/app.js";
import { config } from "./src/config/config.js";
import http from "http";
import jwt from 'jsonwebtoken';
import { Server } from "socket.io";
import prisma from "./src/prisma.js";
import { markMessagesSeen, createMessage, findOrCreateConversation } from "./src/modules/conversations/conversation.service.js";
import { canUsersMessage } from "./src/modules/connections/connection.service.js";
import { setIO, userRoom, postRoom } from "./src/lib/realtime.js";
import { refreshHotScores } from "./src/modules/posts/post.service.js";
import { logger } from "./src/config/logger.js";



const server = http.createServer(app);


const io = new Server(server, {
  cors: { origin: config.allowedOrigins, credentials: true },
});
setIO(io);


function parseCookies(header = "") {
  return Object.fromEntries(
    header
      .split(";")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const index = part.indexOf("=");
        return [part.slice(0, index), decodeURIComponent(part.slice(index + 1))];
      })
  );
}

io.use((socket, next) => {
  try {
    // Turn "token=abc; refreshToken=xyz" into { token: "abc", refreshToken: "xyz" }
    const cookies = parseCookies(socket.handshake.headers.cookie);

    if (!cookies.token) {
      logger.warn({ event: "socket_auth_failed", reason: "token_not_found" }, "socket authentication failed");
      return next(new Error("No token"));
    }

    const decoded = jwt.verify(cookies.token, config.JWT_SECRET);

    // JWT payload in this project uses { id, role }
    socket.userId = decoded.id || decoded.userId;

    if (!socket.userId) {
      logger.warn({ event: "socket_auth_failed", reason: "invalid_payload" }, "socket authentication failed");
      return next(new Error("Invalid token payload"));
    }

    next();
  } catch (err) {
    logger.warn({ event: "socket_auth_failed", errName: err?.name, errCode: err?.code }, "socket authentication failed");
    next(new Error("Authentication failed"));
  }
});


io.engine.on("connection_error", (err) => {
  logger.warn({ event: "socket_auth_failed", errCode: err?.code }, "socket connection error");
});

const onlineUsers = new Map(); // userId -> socketId

function broadcastOnlineUsers() {
  io.emit('onlineUsers', Array.from(onlineUsers.keys()));
}

io.on('connection', (socket) => {
  // Personal room: lets services push "new reply" events to one user.
  socket.join(userRoom(socket.userId));

  // Post rooms carry live comment counts. Reading is public, so any
  // signed-in socket may watch a post; ids are length-checked only.
  socket.on('post:join', (postId) => {
    if (typeof postId === 'string' && postId.length <= 64) socket.join(postRoom(postId));
  });
  socket.on('post:leave', (postId) => {
    if (typeof postId === 'string') socket.leave(postRoom(postId));
  });

  onlineUsers.set(socket.userId, socket.id);
  broadcastOnlineUsers();
  io.emit('userOnline', socket.userId); // notify everyone (or scope to connections only)

  socket.on('requestOnlineUsers', () => {
    socket.emit('onlineUsers', Array.from(onlineUsers.keys()));
  });

  socket.on('sendMessage', async ({ receiverId, text }) => {
    try {
      const check = await canUsersMessage(socket.userId, receiverId);
      if (!check.allowed) {
        socket.emit("messageError", { reason: check.reason });
        return;
      }

      const conversation = await findOrCreateConversation(socket.userId, receiverId);
      const savedMessage = await createMessage({
        conversationId: conversation.id,
        senderId: socket.userId,
        receiverId,
        text,
      });


      const receiverSocketId = onlineUsers.get(receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('newMessage', savedMessage);
      }
      socket.emit('messageSent', savedMessage);
    } catch (err) {
      logger.error({ err, event: "send_message_failed", userId: socket.userId }, "send message failed");
      socket.emit('messageError', { reason: "Failed to send message" })
    }
  });

  socket.on('typing', ({ receiverId }) => {
    const receiverSocketId = onlineUsers.get(receiverId);
    if (receiverSocketId) io.to(receiverSocketId).emit('typing', socket.userId);
  });

  socket.on('stopTyping', ({ receiverId }) => {
    const receiverSocketId = onlineUsers.get(receiverId);
    if (receiverSocketId) io.to(receiverSocketId).emit('stopTyping', socket.userId);
  });

  socket.on('markSeen', async ({ conversationId }) => {
    try {
      await markMessagesSeen(conversationId, socket.userId);

      const conversation = await prisma.conversation.findUnique({ where: { id: conversationId } });
      if (!conversation) {
        return;
      }

      const otherUserId = conversation.userAId === socket.userId ? conversation.userBId : conversation.userAId;
      const otherUserSocketId = onlineUsers.get(otherUserId);
      if (otherUserSocketId) {
        io.to(otherUserSocketId).emit('messagesSeen', { conversationId });
      }

    } catch (err) {
      logger.error({ err, event: "mark_seen_failed", userId: socket.userId }, "mark seen failed");
    }
  });

  socket.on('disconnect', async () => {
    onlineUsers.delete(socket.userId);
    broadcastOnlineUsers();
    io.emit('userOffline', socket.userId);
    // optional: await prisma.user.update({ where: { id: socket.userId }, data: { lastSeenAt: new Date() } });
  });
});


// Hot scores decay with time, so refresh recent posts every 10 minutes.
const HOT_REFRESH_MS = 10 * 60 * 1000;
setInterval(() => {
  refreshHotScores().catch((err) => {
    logger.error({ err, event: "hot_score_refresh_failed" }, "hot score refresh failed");
  });
}, HOT_REFRESH_MS).unref();

server.listen(config.PORT, () => {
  logger.info({ event: "server_started", port: config.PORT }, "server started");
});
