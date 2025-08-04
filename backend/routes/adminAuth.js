const express = require('express')
const router = express.Router()
const bcrypt = require('bcryptjs')
const AdminUser = require('../models/AdminUser')

// POST /api/admin/login
router.post('/login', async (req, res) => {
  const { correo, password } = req.body
  try {
    const user = await AdminUser.findOne({ correo })
    if (!user) return res.status(401).json({ message: 'Usuario no encontrado' })

    const passwordMatch = await bcrypt.compare(password, user.password)
    if (!passwordMatch) return res.status(401).json({ message: 'Contraseña incorrecta' })

    // No usamos JWT por ahora, solo retorno básico
    res.json({ message: 'Login exitoso', user: { id: user._id, nombre: user.nombre, correo: user.correo } })
  } catch (err) {
    res.status(500).json({ message: 'Error en el servidor' })
  }
})

module.exports = router
