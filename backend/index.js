require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const { sequelize } = require('./src/models');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
  }
});

app.use(cors());
app.use(express.json());

// Make io available in routes - MUST be before route registration
app.use((req, res, next) => {
  req.io = io;
  next();
});

const authRoutes = require('./src/routes/authRoutes');
const barRoutes = require('./src/routes/barRoutes');
const orderRoutes = require('./src/routes/orderRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/bars', barRoutes);
app.use('/api/orders', orderRoutes);

const PORT = process.env.PORT || 5000;

// Database Connection
sequelize.authenticate()
  .then(() => {
    console.log('PostgreSQL connected successfully');
    return sequelize.sync({ alter: true }); // Sync models with database
  })
  .then(() => {
    console.log('Database synchronized');
  })
  .catch(err => console.error('Database connection error:', err));

// Socket.io connection
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  socket.on('join_bar', (barId) => {
    socket.join(barId);
    console.log(`User ${socket.id} joined bar room: ${barId}`);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Basic Route
app.get('/', (req, res) => {
  res.send('Hookah App Backend is running');
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
