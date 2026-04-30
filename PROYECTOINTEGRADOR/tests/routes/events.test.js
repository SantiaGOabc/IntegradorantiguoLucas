const pool = require('../../server/config/database');
const { getEvents, createEvent } = require('../../server/routes/events');

jest.mock('../../server/config/database');

describe('Handlers de events', () => {
  let req, res;

  beforeEach(() => {
    req = { body: {} };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getEvents', () => {
    it('devuelve eventos ordenados por fecha_inicio ASC', async () => {
      const events = [{ id: 1, titulo: 'Misa' }];
      pool.query.mockResolvedValue([events]);
      await getEvents(req, res);
      expect(pool.query).toHaveBeenCalledWith('SELECT * FROM eventos ORDER BY fecha_inicio ASC');
      expect(res.json).toHaveBeenCalledWith(events);
    });

    it('500 en error', async () => {
      pool.query.mockRejectedValue(new Error('DB'));
      await getEvents(req, res);
      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('createEvent', () => {
    it('crea un evento con campos obligatorios y opcionales', async () => {
      req.body = {
        title: 'Bautizo',
        start: '2025-06-01T10:00:00',
        end: '2025-06-01T11:00:00',
        description: 'Ceremonia',
        tipo: 'bautizo',
        location: 'Iglesia',
        repeat: 'semanal'
      };
      pool.query.mockResolvedValue([{ insertId: 100 }]);

      await createEvent(req, res);

      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO eventos'),
        ['Bautizo', 'Ceremonia', '2025-06-01T10:00:00', '2025-06-01T11:00:00', 'Iglesia', 'bautizo', 1, 'semanal']
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveProperty('id', 100);
    });

    it('valida título y start obligatorios', async () => {
      req.body = { title: '', start: '' };
      await createEvent(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('500 en error de BD', async () => {
      req.body = { title: 'X', start: '2025-01-01' };
      pool.query.mockRejectedValue(new Error('DB'));
      await createEvent(req, res);
      expect(res.status).toHaveBeenCalledWith(500);
    });
  });
});