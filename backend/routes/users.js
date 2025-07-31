const express = require('express')
const router = express.Router()
const User = require('../models/User')

// GET /api/users → listar usuarios no eliminados
router.get('/', async (req, res) => {
  try {
    const users = await User.find({ deleted: false }).sort({ createdAt: -1 })
    res.json(users)
  } catch (err) {
    res.status(500).json({ message: 'Error al obtener usuarios' })
  }
})

// GET /api/users/:id → un usuario específico
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' })
    res.json(user)
  } catch (err) {
    res.status(500).json({ message: 'Error al buscar usuario' })
  }
})

module.exports = router
