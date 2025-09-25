const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Servir uniquement le dossier "public"
app.use(express.static(path.join(__dirname, "public")));

// Route principale -> envoie index.html
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// Gestion Socket.IO
io.on("connection", (socket) => {
  console.log("✅ Un utilisateur est connecté :", socket.id);

  socket.on("disconnect", () => {
    console.log("❌ Utilisateur déconnecté :", socket.id);
  });

  // Chat
  socket.on("chat message", (data) => {
    io.emit("chat message", data); // renvoie à tout le monde
  });

  // Dessin collaboratif
  socket.on("draw", (data) => {
    socket.broadcast.emit("draw", data);
  });

  // Clear board
  socket.on("clear", () => {
    io.emit("clear");
  });
});

// Démarrage du serveur
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Serveur lancé sur http://localhost:${PORT}`);
});
