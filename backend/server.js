
const express = require('express')
const http = require('http')
const cors = require('cors')
const dotenv = require('dotenv')
const mongoose = require('mongoose')
const { Server } = require('socket.io')

// Import routes FIRST
const pollRoutes = require('./routes/pollRoutes')

dotenv.config()

const app = express()
const server = http.createServer(app)

// Middleware
app.use(cors({
  origin: 'http://localhost:5173'
}))

app.use(express.json())

// Poll routes
app.use('/api/polls', pollRoutes)

// Socket.io setup
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
})
app.set('io', io)

// Test API
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to PulsePoll Backend!'
  })
})

// Socket connection
io.on('connection', (socket) => {
  console.log('User connected:', socket.id)

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id)
  })
})

// MongoDB connection
if (process.env.MONGO_URI) {
  mongoose.connect(process.env.MONGO_URI)
    .then(() => {
      console.log('MongoDB Connected Successfully!')
    })
    .catch((err) => {
      console.log('MongoDB Error:', err.message)
    })
} else {
  console.log('MONGO_URI is missing in .env file')
}

// Start server
const PORT = process.env.PORT || 5000

server.listen(PORT, () => {
  console.log(`PulsePoll Server running on port ${PORT}`)
})
