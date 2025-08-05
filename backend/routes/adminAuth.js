// backend/routes/adminAuth.js
const express = require('express')
const router = express.Router()
const AdminUser = require('../models/AdminUser')
const bcrypt = require('bcryptjs')

// Ruta: POST /api/admin/login
router.post('/login', async (req, res) => {
  const { correo, password } = req.body

  try {
    const user = await AdminUser.findOne({ correo })

    if (!user) {
      return res.status(401).json({ mensaje: 'Correo no encontrado' })
    }

    const passwordValido = await bcrypt.compare(password, user.password)

    if (!passwordValido) {
      return res.status(401).json({ mensaje: 'Contraseña incorrecta' })
    }

    res.status(200).json({
      mensaje: 'Login exitoso',
      usuario: {
        id: user._id,
        nombre: user.nombre,
        correo: user.correo
      }
    })
  } catch (error) {
    console.error('Error en login:', error)
    res.status(500).json({ mensaje: 'Error en el servidor' })
  }
})

module.exports = router
