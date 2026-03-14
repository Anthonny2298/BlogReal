import 'dotenv/config';
import http from 'http';
import { Server } from 'socket.io';
import app from './app';

const PORT = process.env.PORT || 5000;

// Crear servidor HTTP
const server = http.createServer(app);

// Configurar Socket.io
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Manejo de conexiones Socket.io
io.on('connection', (socket) => {
  console.log('Nuevo cliente conectado:', socket.id);

  // Unirse a una sala de un artículo específico
  socket.on('join-article', (articleSlug: string) => {
    socket.join(articleSlug);
    console.log(`Socket ${socket.id} se unió a la sala: ${articleSlug}`);
  });

  // Salir de una sala
  socket.on('leave-article', (articleSlug: string) => {
    socket.leave(articleSlug);
    console.log(`Socket ${socket.id} salió de la sala: ${articleSlug}`);
  });

  socket.on('disconnect', () => {
    console.log('Cliente desconectado:', socket.id);
  });
});

// Hacer io accesible en toda la app (opcional, pero útil para controladores)
app.set('io', io);

// Iniciar servidor
server.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
  console.log(`Entorno: ${process.env.NODE_ENV || 'development'}`);
});
