const pool = require('../../server/config/database');
const { getContacts, createContact, deleteContact } = require('../../server/routes/contacts');

jest.mock('../../server/config/database');

describe('Handlers de contacts', () => {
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

  describe('getContacts', () => {
    it('devuelve lista de contactos ordenada', async () => {
      const contacts = [{ id: 1, nombre: 'Juan' }];
      pool.query.mockResolvedValue([contacts]);
      await getContacts(req, res);
      expect(pool.query).toHaveBeenCalledWith('SELECT * FROM contactos ORDER BY id DESC');
      expect(res.json).toHaveBeenCalledWith(contacts);
    });

    it('500 en error de BD', async () => {
      pool.query.mockRejectedValue(new Error('DB'));
      await getContacts(req, res);
      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('createContact', () => {
    it('crea contacto y devuelve 201 con el id', async () => {
      req.body = { nombre: 'Ana', telefono: '123456789', email: 'a@b.com', tipo: 'colaborador' };
      pool.query.mockResolvedValue([{ insertId: 11 }]);

      await createContact(req, res);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        id: 11,
        message: 'Contacto creado exitosamente',
        nombre: 'Ana',
        telefono: '123456789',
        email: 'a@b.com',
        tipo: 'colaborador'
      });
    });

    it('asigna tipo miembro y email null por defecto', async () => {
      req.body = { nombre: 'Pedro', telefono: '987654321' };
      pool.query.mockResolvedValue([{ insertId: 2 }]);

      await createContact(req, res);

      expect(pool.query).toHaveBeenCalledWith(
        'INSERT INTO contactos (nombre, telefono, email, tipo) VALUES (?, ?, ?, ?)',
        ['Pedro', '987654321', null, 'miembro']
      );
      expect(res.json).toMatchObject({ tipo: 'miembro', email: null });
    });

    it('rechaza falta de nombre o teléfono con 400', async () => {
      req.body = {};
      await createContact(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'Nombre y teléfono son requeridos' });
    });

    it('500 en error de BD', async () => {
      req.body = { nombre: 'X', telefono: '0' };
      pool.query.mockRejectedValue(new Error('DB'));
      await createContact(req, res);
      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('deleteContact', () => {
    it('elimina contacto por id', async () => {
      req.params.id = 5;
      pool.query.mockResolvedValue([{}]);

      await deleteContact(req, res);

      expect(pool.query).toHaveBeenCalledWith('DELETE FROM contactos WHERE id = ?', [5]);
      expect(res.json).toHaveBeenCalledWith({ message: 'Contacto eliminado exitosamente' });
    });

    it('500 en error de BD', async () => {
      req.params.id = 99;
      pool.query.mockRejectedValue(new Error('DB'));
      await deleteContact(req, res);
      expect(res.status).toHaveBeenCalledWith(500);
    });
  });
});