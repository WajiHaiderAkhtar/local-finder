require('dotenv').config();
const http = require('http');
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { Server } = require('socket.io');
const passport = require('passport');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const searchRoutes = require('./routes/search');
const Order = require('./models/Order');

require('./config/passport');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

// Simple in-memory map to track retailer sockets
const retailerSockets = new Map();

io.on('connection', (socket) => {
  console.log('Socket connected', socket.id);

  socket.on('registerRetailer', (retailerId) => {
    if (!retailerId) return;
    retailerSockets.set(retailerId, socket.id);
    socket.join(`retailer:${retailerId}`);
  });

  socket.on('retailerResponse', async ({ orderId, retailerId, response }) => {
    if (!orderId || !retailerId || !response) {
      return;
    }

    if (response !== 'yes') {
      return;
    }

    try {
      const order = await Order.findById(orderId);
      if (!order) {
        return;
      }

      const already = order.yesRetailers.find(
        (id) => id.toString() === retailerId.toString()
      );
      if (!already) {
        order.yesRetailers.push(retailerId);
        await order.save();
      }

      io.to(`order:${orderId}`).emit('retailerAccepted', {
        orderId,
        retailerId,
      });
    } catch (err) {
      console.error('Error in retailerResponse handler', err);
    }
  });

  socket.on('joinOrderRoom', (orderId) => {
    if (!orderId) return;
    socket.join(`order:${orderId}`);
  });

  socket.on('disconnect', () => {
    retailerSockets.forEach((id, retailerId) => {
      if (id === socket.id) {
        retailerSockets.delete(retailerId);
      }
    });
    console.log('Socket disconnected', socket.id);
  });
});

app.set('io', io);
app.set('retailerSockets', retailerSockets);

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());
app.use(passport.initialize());

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'API running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/search', searchRoutes);

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  server.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
};

start();

