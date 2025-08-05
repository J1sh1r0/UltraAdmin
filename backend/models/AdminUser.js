// backend/models/AdminUser.js
const mongoose = require('mongoose')

const AdminUserSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  correo: { type: String, required: true, unique: true },
  password: { type: String, required: true }
})

module.exports = mongoose.model('AdminUser', AdminUserSchema, 'admin_users')
