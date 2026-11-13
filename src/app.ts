import express from "express";
import cors from "cors";
import Router from "./modules/routes.ts";
import "dotenv/config";
import http from "http";
import { Server, Socket } from "socket.io";
import { prisma } from "./prisma.ts";
const app = express();
const server = http.createServer(app);
const PORT = 3000;

declare module "socket.io" {
  interface Socket {
    salaChave?: string;
  }
}
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173", "https://grimoriothamatof.vercel.app"],
    methods: ["GET", "POST"],
    credentials: true,
  },
});

io.on("connection", (socket: Socket) => {
  console.log("usuario conectado");

  io.to("");
  socket.on("disconnect", () => {
    console.log("usuario desconectado", socket.rooms);
  });

  socket.on("sala-chave", (data) => {});

  socket.on("entrarSala", ({ salaId }) => {
    socket.join(salaId);
    console.log("Entrou na sala");
  });

  socket.on("salaparty", ({ salaId, msg, playerName }) => {
    console.log("mensagem", salaId);
    socket.join(salaId);
    io.to(salaId).emit("grimorio", { msg, playerName });
  });
});

app.use(cors());
app.use(express.json());
app.use(Router);
export default server;
