// backend/routes/evidenceComments.js
const express = require('express')
const router = express.Router()
const mongoose = require('mongoose')
const EvidenceComment = require('../models/EvidenceComment')

// GET /api/evidence-comments/:actionId?imageUrl=...
router.get('/:actionId', async (req, res) => {
  try {
    const { actionId } = req.params
    const { imageUrl } = req.query

    if (!mongoose.isValidObjectId(actionId)) {
      return res.status(400).json({ message: 'actionId inválido' })
    }

    const filter = { actionId: new mongoose.Types.ObjectId(actionId) }
    if (imageUrl) filter.imageUrl = String(imageUrl)

    const items = await EvidenceComment.find(filter).sort({ createdAt: -1 })
    res.json(items)
  } catch (err) {
    console.error('GET /evidence-comments error:', err)
    res.status(500).json({ message: 'Error al obtener comentarios' })
  }
})

// GET /api/evidence-comments/counts/:actionId
// Devuelve un objeto { [imageUrl]: count }
router.get('/counts/:actionId', async (req, res) => {
  try {
    const { actionId } = req.params
    if (!mongoose.isValidObjectId(actionId)) {
      return res.status(400).json({ message: 'actionId inválido' })
    }

    const agg = await EvidenceComment.aggregate([
      { $match: { actionId: new mongoose.Types.ObjectId(actionId) } },
      { $group: { _id: '$imageUrl', count: { $sum: 1 } } }
    ])

    const map = {}
    for (const row of agg) map[row._id] = row.count
    res.json(map)
  } catch (err) {
    console.error('GET /evidence-comments/counts error:', err)
    res.status(500).json({ message: 'Error en conteo' })
  }
})

// POST /api/evidence-comments
router.post('/', async (req, res) => {
  try {
    const { actionId, imageUrl, authorName, authorId, comment } = req.body
    if (!actionId || !imageUrl || !authorName || !comment) {
      return res.status(400).json({ message: 'Faltan campos' })
    }
    if (!mongoose.isValidObjectId(actionId)) {
      return res.status(400).json({ message: 'actionId inválido' })
    }

    const doc = await EvidenceComment.create({
      actionId: new mongoose.Types.ObjectId(actionId),
      imageUrl: String(imageUrl),
      authorName: String(authorName),
      authorId: authorId && mongoose.isValidObjectId(authorId) ? new mongoose.Types.ObjectId(authorId) : undefined,
      comment: String(comment),
      createdAt: new Date()
    })
    res.status(201).json(doc)
  } catch (err) {
    console.error('POST /evidence-comments error:', err)
    res.status(500).json({ message: 'Error al guardar comentario' })
  }
})

// (Opcional) DELETE /api/evidence-comments/:id
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'id inválido' })
    }
    await EvidenceComment.findByIdAndDelete(id)
    res.json({ ok: true })
  } catch (err) {
    console.error('DELETE /evidence-comments error:', err)
    res.status(500).json({ message: 'Error al eliminar comentario' })
  }
})

module.exports = router
