const pool = require('../../server/config/database');
const { getLecturas, createLectura } = require('../../server/controllers/lecturasController');

jest.mock('../../server/config/database');

describe('lecturasController', () => {
  let req, res;

  beforeEach(() => {
    req = { body: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getLecturas', () => {
    it('devuelve las lecturas ordenadas por fecha DESC', async () => {
      const rows = [{ id: 1, fecha: '2025-05-01' }];
      pool.query.mockResolvedValue([rows]);

      await getLecturas(req, res);

      expect(pool.query).toHaveBeenCalledWith('SELECT * FROM lecturas_biblicas ORDER BY fecha DESC');
      expect(res.json).toHaveBeenCalledWith(rows);
    });

    it('responde con 500 en caso de error', async () => {
      pool.query.mockRejectedValue(new Error('DB'));
      await getLecturas(req, res);
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Error al obtener las lecturas' });
    });
  });

  describe('createLectura', () => {
    it('inserta una nueva lectura con todos los campos y responde 201', async () => {
      const body = {
        fecha: '2025-06-01',
        titulo: 'Domingo de Ramos',
        color_liturgico: 'rojo',
        primera_lectura_cita: 'Is 50,4-7',
        primera_lectura_texto: 'Texto...',
        salmo_cita: 'Sal 21',
        salmo_texto: 'Dios mío...',
        segunda_lectura_cita: 'Flp 2,6-11',
        segunda_lectura_texto: 'Cristo...',
        evangelio_cita: 'Lc 22,14-23',
        evangelio_texto: 'Llegada la hora...'
      };
      req.body = body;
      pool.query.mockResolvedValue([{}]);

      await createLectura(req, res);

      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO lecturas_biblicas'),
        [
          body.fecha, body.titulo, body.color_liturgico,
          body.primera_lectura_cita, body.primera_lectura_texto,
          body.salmo_cita, body.salmo_texto,
          body.segunda_lectura_cita, body.segunda_lectura_texto,
          body.evangelio_cita, body.evangelio_texto
        ]
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({ message: 'Lectura creada exitosamente' });
    });

    it('permite campos opcionales vacíos', async () => {
      req.body = {
        fecha: '2025-01-01',
        titulo: 'Minimo',
        color_liturgico: null,
        primera_lectura_cita: '',
        primera_lectura_texto: '',
        salmo_cita: '',
        salmo_texto: '',
        segunda_lectura_cita: '',
        segunda_lectura_texto: '',
        evangelio_cita: '',
        evangelio_texto: ''
      };
      pool.query.mockResolvedValue([{}]);

      await createLectura(req, res);

      expect(res.status).toHaveBeenCalledWith(201);
    });

    it('responde 500 en error de BD', async () => {
      req.body = { fecha: '2025-01-01', titulo: 'X' };
      pool.query.mockRejectedValue(new Error('DB fail'));
      await createLectura(req, res);
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Error al crear la lectura' });
    });
  });
});