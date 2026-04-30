const pool = require('../../server/config/database');
const { crearAnuncio, obtenerAnuncios, desactivarAnuncio, eliminarAnuncio } = require('../../server/controllers/anunciosController');

jest.mock('../../server/config/database');

describe('anunciosController', () => {
  let req, res;

  beforeEach(() => {
    req = { body: {}, params: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('crearAnuncio', () => {
    it('crea anuncio con usuario_id válido y devuelve 201', async () => {
      req.body = {
        titulo: 'Aviso',
        mensaje: 'Texto',
        usuario_id: 3,
        fecha_expiracion: '2025-06-01'
      };
      pool.query.mockResolvedValue([{ insertId: 123 }]);

      await crearAnuncio(req, res);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Anuncio creado con éxito',
        id: 123
      });
      expect(pool.query).toHaveBeenCalledWith(
        expect.any(String),
        ['Aviso', 'Texto', 3, '2025-06-01']
      );
    });

    it('convierte usuario_id 0 a null', async () => {
      req.body = { titulo: 'T', mensaje: 'M', usuario_id: 0, fecha_expiracion: null };
      pool.query.mockResolvedValue([{ insertId: 1 }]);

      await crearAnuncio(req, res);

      expect(pool.query).toHaveBeenCalledWith(
        expect.any(String),
        ['T', 'M', null, null]
      );
    });

    it('convierte usuario_id "0" (string) a null', async () => {
      req.body = { titulo: 'T', mensaje: 'M', usuario_id: '0' };
      pool.query.mockResolvedValue([{ insertId: 2 }]);

      await crearAnuncio(req, res);

      expect(pool.query).toHaveBeenCalledWith(
        expect.any(String),
        ['T', 'M', null, null]
      );
    });

    it('maneja error de BD y responde 500', async () => {
      req.body = { titulo: 'Error', mensaje: 'Mess' };
      pool.query.mockRejectedValue(new Error('Fallo BD'));

      await crearAnuncio(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Error al crear el anuncio' });
    });
  });

  describe('obtenerAnuncios', () => {
    it('devuelve lista de anuncios activos ordenados', async () => {
      const fakeAnuncios = [{ id: 1, estado: 'activo' }];
      pool.query.mockResolvedValue([fakeAnuncios]);

      await obtenerAnuncios(req, res);

      expect(res.json).toHaveBeenCalledWith(fakeAnuncios);
      expect(pool.query).toHaveBeenCalledWith(expect.stringContaining("estado = 'activo'"));
    });

    it('maneja error 500', async () => {
      pool.query.mockRejectedValue(new Error('DB fail'));
      await obtenerAnuncios(req, res);
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Error al obtener los anuncios' });
    });
  });

  describe('desactivarAnuncio', () => {
    it('cambia estado a inactivo', async () => {
      req.params.id = 42;
      pool.query.mockResolvedValue([{}]);

      await desactivarAnuncio(req, res);

      expect(pool.query).toHaveBeenCalledWith(
        "UPDATE anuncios SET estado = 'inactivo' WHERE id = ?",
        [42]
      );
      expect(res.json).toHaveBeenCalledWith({ message: 'Anuncio desactivado' });
    });

    it('maneja error 500', async () => {
      req.params.id = 1;
      pool.query.mockRejectedValue(new Error('DB'));
      await desactivarAnuncio(req, res);
      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('eliminarAnuncio', () => {
    it('elimina registro por id', async () => {
      req.params.id = 99;
      pool.query.mockResolvedValue([{}]);

      await eliminarAnuncio(req, res);

      expect(pool.query).toHaveBeenCalledWith('DELETE FROM anuncios WHERE id = ?', [99]);
      expect(res.json).toHaveBeenCalledWith({ message: 'Anuncio eliminado correctamente' });
    });

    it('maneja error 500', async () => {
      req.params.id = 1;
      pool.query.mockRejectedValue(new Error('DB'));
      await eliminarAnuncio(req, res);
      expect(res.status).toHaveBeenCalledWith(500);
    });
  });
});