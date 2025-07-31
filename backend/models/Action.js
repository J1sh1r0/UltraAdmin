const mongoose = require('mongoose')

const actionSchema = new mongoose.Schema({
  tecnico: String,
  tipo: String,
  fecha: Date,
  comentario: String,
  imagenes: [String] // Array de rutas o URLs de imágenes
})

module.exports = mongoose.model('Action', actionSchema)
