const pool = require('../../server/config/database');
const ReservaMisa = require('../../server/models/ReservaMisa');

jest.mock('../../server/config/database');

describe('Modelo ReservaMisa', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('crear', () => {
    it('crea una reserva con estado pendiente y devuelve insertId', async () => {
      const data = {
        iglesia_id: 1,
        user_id: 4,
        nombre_difunto: 'Juan Pérez',
        fecha: '2025-05-10 10:00:00',
        intencion: 'Por su alma',
        monto: 50.00

      };
      pool.query.mockResolvedValue([{ insertId: 20 }]);

      const id = await ReservaMisa.crear(data);
      expect(id).toBe(20);
      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO reservas_misas'),
        [1, 2, 'Juan Pérez', '2025-05-10 10:00:00', 'Por su alma', 50.00]
      );
    });

    it('asigna monto 0.00 si no se proporciona', async () => {
      pool.query.mockResolvedValue([{ insertId: 1 }]);
      await ReservaMisa.crear({
        iglesia_id: 1,
        user_id: 2,
        nombre_difunto: 'NN',
        fecha: '2025-01-01',
        intencion: ''
      });
      expect(pool.query).toHaveBeenCalledWith(
        expect.any(String),
        [1, 2, 'NN', '2025-01-01', '', 0.00]   // monto default
      );
    });
  });

  describe('obtenerTodas', () => {
    it('devuelve reservas con join a iglesia y usuario', async () => {
      const rows = [{ id: 1, iglesia: 'Parroquia Central', solicitante: 'María' }];
      pool.query.mockResolvedValue([rows]);
      const result = await ReservaMisa.obtenerTodas();
      expect(result).toEqual(rows);
      expect(pool.query).toHaveBeenCalledWith(expect.stringContaining('JOIN ubicaciones'));
    });
  });

  describe('marcarPagado', () => {
    it('actualiza estado_pago a pagado', async () => {
      pool.query.mockResolvedValue([{}]);
      await ReservaMisa.marcarPagado(5);
      expect(pool.query).toHaveBeenCalledWith(
        'UPDATE reservas_misas SET estado_pago = "pagado" WHERE id = ?',
        [5]
      );
    });
  });

  describe('verificarDisponibilidad', () => {
    it('retorna true si no hay reservas dentro de 60 minutos', async () => {
      pool.query.mockResolvedValue([[]]);
      const disponible = await ReservaMisa.verificarDisponibilidad(1, '2025-05-10 10:00:00');
      expect(disponible).toBe(true);
    });

    it('retorna false si existe al menos una reserva cercana', async () => {
      pool.query.mockResolvedValue([[{ id: 3 }]]);
      const disponible = await ReservaMisa.verificarDisponibilidad(1, '2025-05-10 10:00:00');
      expect(disponible).toBe(false);
    });
  });

  describe('obtenerHorarioIglesia', () => {
    it('devuelve el horario de la iglesia encontrada', async () => {
      const horario = { horario_inicio: '08:00', horario_fin: '18:00' };
      pool.query.mockResolvedValue([[horario]]);
      const result = await ReservaMisa.obtenerHorarioIglesia(1);
      expect(result).toEqual(horario);
    });

    it('lanza error si no existe la iglesia', async () => {
      pool.query.mockResolvedValue([[]]);
      await expect(ReservaMisa.obtenerHorarioIglesia(999)).rejects.toThrow('Iglesia no encontrada');
    });
  });

  describe('validarHora', () => {
    const horario = { horario_inicio: '09:00', horario_fin: '13:00' };

    it('acepta hora exacta de inicio y fin', () => {
      expect(ReservaMisa.validarHora('2025-01-01T09:00:00', horario)).toBe(true);
      expect(ReservaMisa.validarHora('2025-01-01T13:00:00', horario)).toBe(true);
    });

    it('acepta hora intermedia', () => {
      expect(ReservaMisa.validarHora('2025-01-01T11:30:00', horario)).toBe(true);
    });

    it('rechaza hora antes del inicio', () => {
      expect(ReservaMisa.validarHora('2025-01-01T08:59:00', horario)).toBe(false);
    });

    it('rechaza hora después del fin', () => {
      expect(ReservaMisa.validarHora('2025-01-01T13:01:00', horario)).toBe(false);
    });
  });
});