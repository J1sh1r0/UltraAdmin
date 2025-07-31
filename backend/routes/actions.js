const express = require('express')
const router = express.Router()
const Action = require('../models/Action')

// GET /api/actions → todas las acciones
router.get('/', async (req, res) => {
  try {
    const acciones = await Action.find().sort({ fecha: -1 })
    res.json(acciones)
  } catch (err) {
    res.status(500).json({ message: 'Error al obtener acciones' })
  }
})

// GET /api/actions/:id → una acción específica
router.get('/:id', async (req, res) => {
  try {
    const accion = await Action.findById(req.params.id)
    if (!accion) return res.status(404).json({ message: 'No encontrada' })
    res.json(accion)
  } catch (err) {
    res.status(500).json({ message: 'Error al buscar acción' })
  }
})

module.exports = router
