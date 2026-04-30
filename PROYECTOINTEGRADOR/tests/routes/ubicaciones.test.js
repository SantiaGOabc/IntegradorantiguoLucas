const pool = require('../../server/config/database');
const {
  getUbicaciones,
  getUbicacionById,
  createUbicacion,
  updateUbicacion,
  deleteUbicacion
} = require('../../server/routes/ubicaciones');

jest.mock('../../server/config/database');

describe('Handlers de ubicaciones', () => {
  let req, res;

  beforeEach(() => {
    req = { body: {}, params: {} };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getUbicaciones', () => {
    it('devuelve ubicaciones ordenadas', async () => {
      const ubi = [{ id: 1, nombre: 'Parroquia' }];
      pool.query.mockResolvedValue([ubi]);
      await getUbicaciones(req, res);
      expect(res.json).toHaveBeenCalledWith(ubi);
    });
  });

  describe('getUbicacionById', () => {
    it('devuelve una ubicación', async () => {
      const ubi = { id: 1, nombre: 'P' };
      pool.query.mockResolvedValue([[ubi]]);
      req.params.id = 1;
      await getUbicacionById(req, res);
      expect(res.json).toHaveBeenCalledWith(ubi);
    });

    it('404 si no existe', async () => {
      pool.query.mockResolvedValue([[]]);
      req.params.id = 999;
      await getUbicacionById(req, res);
      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  describe('createUbicacion', () => {
    it('crea ubicación con campos obligatorios', async () => {
      req.body = { nombre: 'Iglesia', latitud: 10.5, longitud: -66.9 };
      pool.query.mockResolvedValue([{ insertId: 55 }]);
      await createUbicacion(req, res);
      expect(res.status).toHaveBeenCalledWith(201);
      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO ubicaciones'),
        ['Iglesia', undefined, 10.5, -66.9, 'Otro', undefined, undefined, undefined, undefined]
      );
    });

    it('rechaza falta de nombre, lat o lng con 400', async () => {
      req.body = {};
      await createUbicacion(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
    });
  });

  describe('updateUbicacion', () => {
    it('actualiza ubicación existente', async () => {
      req.params.id = 10;
      req.body = { nombre: 'Nuevo', latitud: 1, longitud: 1 };
      pool.query.mockResolvedValue([{ affectedRows: 1 }]);
      await updateUbicacion(req, res);
      expect(res.json).toHaveBeenCalledWith({ message: expect.any(String) });
    });

    it('404 si no existe', async () => {
      req.params.id = 10;
      req.body = { nombre: 'N', latitud: 1, longitud: 1 };
      pool.query.mockResolvedValue([{ affectedRows: 0 }]);
      await updateUbicacion(req, res);
      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  describe('deleteUbicacion', () => {
    it('elimina ubicación', async () => {
      req.params.id = 7;
      pool.query.mockResolvedValue([{ affectedRows: 1 }]);
      await deleteUbicacion(req, res);
      expect(res.json).toHaveBeenCalledWith({ message: expect.any(String) });
    });

    it('404 si no existe', async () => {
      req.params.id = 7;
      pool.query.mockResolvedValue([{ affectedRows: 0 }]);
      await deleteUbicacion(req, res);
      expect(res.status).toHaveBeenCalledWith(404);
    });
  });
});