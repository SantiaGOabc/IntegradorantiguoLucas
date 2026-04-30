const pool = require('../../server/config/database');
const {
  getNoticias,
  getNoticiaById,
  createNoticia,
  updateNoticia,
  deleteNoticia
} = require('../../server/routes/noticias');

jest.mock('../../server/config/database');

describe('Handlers de noticias', () => {
  let req, res;

  beforeEach(() => {
    req = { body: {}, params: {} };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getNoticias', () => {
    it('devuelve todas las noticias ordenadas por fecha DESC', async () => {
      const rows = [{ id: 1, titulo: 'N1' }];
      pool.query.mockResolvedValue([rows]);
      await getNoticias(req, res);
      expect(res.json).toHaveBeenCalledWith(rows);
    });
  });

  describe('getNoticiaById', () => {
    it('devuelve noticia existente', async () => {
      const noticia = { id: 5, titulo: 'N' };
      pool.query.mockResolvedValue([[noticia]]);
      req.params.id = 5;
      await getNoticiaById(req, res);
      expect(res.json).toHaveBeenCalledWith(noticia);
    });

    it('404 si no existe', async () => {
      pool.query.mockResolvedValue([[]]);
      req.params.id = 999;
      await getNoticiaById(req, res);
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Noticia no encontrada' });
    });
  });

  describe('createNoticia', () => {
    it('crea noticia correctamente', async () => {
      req.body = { titulo: 'T', contenido: 'C', resumen: 'R', url: 'http://' };
      pool.query.mockResolvedValue([{ insertId: 7 }]);
      await createNoticia(req, res);
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json.id).toBe(7);
    });

    it('rechaza sin título o contenido', async () => {
      req.body = {};
      await createNoticia(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
    });
  });

  describe('updateNoticia', () => {
    it('actualiza noticia y responde con los datos', async () => {
      req.params.id = 3;
      req.body = { titulo: 'T', resumen: 'R', contenido: 'C', url: 'u' };
      pool.query.mockResolvedValue([{ affectedRows: 1 }]);

      await updateNoticia(req, res);

      expect(pool.query).toHaveBeenCalledWith(
        'UPDATE noticias SET titulo=?, resumen=?, contenido=?, url=? WHERE id=?',
        ['T', 'R', 'C', 'u', 3]
      );
      expect(res.json).toMatchObject({ id: 3, message: expect.any(String) });
    });
  });

  describe('deleteNoticia', () => {
    it('elimina noticia', async () => {
      req.params.id = 42;
      pool.query.mockResolvedValue([{}]);
      await deleteNoticia(req, res);
      expect(pool.query).toHaveBeenCalledWith('DELETE FROM noticias WHERE id=?', [42]);
      expect(res.json).toHaveBeenCalledWith({ message: expect.any(String) });
    });
  });
});