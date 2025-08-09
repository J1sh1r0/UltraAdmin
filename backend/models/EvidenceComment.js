// backend/models/EvidenceComment.js
const mongoose = require('mongoose')

const EvidenceCommentSchema = new mongoose.Schema(
  {
    actionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Action', required: true },
    imageUrl: { type: String, required: true },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser' },
    authorName: { type: String, required: true },
    comment: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
  },
  { timestamps: false }
)

EvidenceCommentSchema.index({ actionId: 1, imageUrl: 1, createdAt: -1 })

module.exports = mongoose.model('EvidenceComment', EvidenceCommentSchema, 'evidence_comments')
