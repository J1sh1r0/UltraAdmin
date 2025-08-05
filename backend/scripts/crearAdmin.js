// scripts/crearAdmin.js
const mongoose = require('mongoose');
const AdminUser = require('../models/AdminUser');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('✅ Conectado a MongoDB');

    // Borramos todos los usuarios previos (de esta colección Mongoose)
    await AdminUser.deleteMany({});

    // Re-creamos el usuario admin
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash('123456', 10);

    const admin = new AdminUser({
      nombre: 'Admin Principal',
      correo: 'adminPro@ultralink.com',
      password: hashedPassword,
    });

    await admin.save();
    console.log('✅ Usuario admin creado');
    process.exit();
  })
  .catch((err) => {
    console.error('❌ Error conectando a MongoDB:', err);
    process.exit(1);
  });
