// backend/server.js
const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
require('dotenv').config()

const app = express()

app.use(cors())
app.use(express.json())

// Conexión a MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Conectado a MongoDB'))
  .catch(err => console.error('❌ Error de conexión a MongoDB:', err))

// Rutas de autenticación de administrador
const adminAuthRoutes = require('./routes/adminAuth')
app.use('/api/admin', adminAuthRoutes)

// Rutas de comentarios de evidencia
const evidenceCommentsRoutes = require('./routes/evidenceComments')
app.use('/api/evidence-comments', evidenceCommentsRoutes)

// Rutas de usuarios
const usersRoutes = require('./routes/users')
app.use('/api/users', usersRoutes)

// ✅ Rutas de acciones
const actionsRoutes = require('./routes/actions')
app.use('/api/actions', actionsRoutes)

app.listen(process.env.PORT, () => {
  console.log(`🚀 Backend corriendo en http://localhost:${process.env.PORT}`)
})
