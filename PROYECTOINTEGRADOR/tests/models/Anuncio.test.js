const pool = require('../../server/config/database');
const Anuncio = require('../../server/models/Anuncio');

jest.mock('../../server/config/database');

describe('Modelo Anuncio', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('crear', () => {
    it('inserta un anuncio con todos los datos y devuelve el objeto con id', async () => {
      const data = {
        titulo: 'Aviso importante',
        mensaje: 'Reunión el lunes',
        usuario_id: 5,
        fecha_expiracion: '2025-06-01',
        estado: 'activo'
      };
      pool.query.mockResolvedValue([{ insertId: 10 }]);

      const result = await Anuncio.crear(data);
      expect(result).toEqual({ id: 10, ...data });
      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO anuncios'),
        [data.titulo, data.mensaje, data.usuario_id, data.fecha_expiracion, data.estado]
      );
    });

    it('usa valores por defecto para opcionales', async () => {
      const data = { titulo: 'Título', mensaje: 'Mensaje' };
      pool.query.mockResolvedValue([{ insertId: 1 }]);

      const result = await Anuncio.crear(data);
      expect(result.id).toBe(1);
      expect(pool.query).toHaveBeenCalledWith(
        expect.any(String),
        ['Título', 'Mensaje', null, null, 'activo']
      );
    });
  });

  describe('obtenerTodos', () => {
    it('devuelve lista de anuncios con nombre de usuario', async () => {
      const fakeRows = [
        { id: 1, titulo: 'A1', mensaje: '...', usuario: 'Admin' },
        { id: 2, titulo: 'A2', mensaje: '...', usuario: null }
      ];
      pool.query.mockResolvedValue([fakeRows]);

      const rows = await Anuncio.obtenerTodos();
      expect(rows).toEqual(fakeRows);
      expect(pool.query).toHaveBeenCalledWith(expect.stringContaining('LEFT JOIN users'));
    });
  });

  describe('obtenerPorUsuario', () => {
    it('filtra por usuario_id y estado activo, incluyendo anuncios públicos (usuario_id IS NULL)', async () => {
      const fakeRows = [{ id: 3, titulo: 'Público' }];
      pool.query.mockResolvedValue([fakeRows]);

      const rows = await Anuncio.obtenerPorUsuario(10);
      expect(rows).toEqual(fakeRows);
      expect(pool.query).toHaveBeenCalledWith(
        expect.stringMatching(/WHERE a\.estado='activo' AND \(a\.usuario_id=\? OR a\.usuario_id IS NULL\)/),
        [10]
      );
    });
  });

  describe('obtenerPorId', () => {
    it('devuelve el anuncio encontrado', async () => {
      const anuncio = { id: 100, titulo: 'Nota', usuario: 'Juan' };
      pool.query.mockResolvedValue([[anuncio]]);

      const result = await Anuncio.obtenerPorId(100);
      expect(result).toEqual(anuncio1);
    });

    it('devuelve undefined si no existe', async () => {
      pool.query.mockResolvedValue([[]]);
      const result = await Anuncio.obtenerPorId(999);
      expect(result).toBeUndefined();
    });
  });

  describe('actualizar', () => {
    it('actualiza todos los campos y devuelve los nuevos datos', async () => {
      const data = {
        titulo: 'Nuevo',
        mensaje: 'Msg',
        usuario_id: 2,
        fecha_expiracion: '2025-12-31',
        estado: 'inactivo'
      };
      pool.query.mockResolvedValue([{ affectedRows: 1 }]);

      const result = await Anuncio.actualizar(10, data);
      expect(result).toEqual({ id: 10, ...data });
      expect(pool.query).toHaveBeenCalledWith(
        expect.stringMatching(/UPDATE anuncios\s+SET\s+titulo=\?, mensaje=\?, usuario_id=\?, fecha_expiracion=\?, estado=\?\s+WHERE id=\?/),
        [data.titulo, data.mensaje, data.usuario_id, data.fecha_expiracion, data.estado, 10]
      );
    });
  });

  describe('cambiarEstado', () => {
    it('cambia el estado correctamente', async () => {
      pool.query.mockResolvedValue([{}]);
      await Anuncio.cambiarEstado(7, 'inactivo');
      expect(pool.query).toHaveBeenCalledWith(
        'UPDATE anuncios SET estado=? WHERE id=?',
        ['inactivo', 7]
      );
    });
  });

  describe('eliminar', () => {
    it('elimina el anuncio por id', async () => {
      pool.query.mockResolvedValue([{}]);
      await Anuncio.eliminar(99);
      expect(pool.query).toHaveBeenCalledWith('DELETE FROM anuncios WHERE id=?', [99]);
    });
  });
});