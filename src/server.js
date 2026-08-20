import http from "http";
import { Server } from "socket.io";

import app from "./app.js";
import { PORT } from "./config/env.config.js";
import { connectDB } from "./config/db.config.js";

const httpServer = http.createServer(app);
const io = new Server(httpServer);

// Se guarda la instancia de io en la app para poder emitir eventos
// desde los controllers (req.app.get("io")).
app.set("io", io);

io.on("connection", (socket) => {
  console.log(`Cliente conectado por WebSocket: ${socket.id}`);

  socket.on("disconnect", () => {
    console.log(`Cliente desconectado: ${socket.id}`);
  });
});

const start = async () => {
  await connectDB();
  httpServer.listen(PORT, () => {
    console.log(`Servidor escuchando en http://localhost:${PORT}`);
  });
};

start();
