const express = require('express');
const router = express.Router();
const anunciosController = require('../controllers/anunciosController');


// Crear anuncio
router.post('/', anunciosController.crearAnuncio);

// Obtener todos los anuncios activos
router.get('/', anunciosController.obtenerAnuncios);

// Desactivar un anuncio
router.put('/desactivar/:id', anunciosController.desactivarAnuncio);

// Eliminar un anuncio
router.delete('/:id', anunciosController.eliminarAnuncio);

module.exports = router;
