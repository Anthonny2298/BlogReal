import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../config/db';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

export const register = async (req: Request, res: Response) => {
  const { nombre, email, password, rol_contenido } = req.body;

  try {
    // Verificar si el usuario ya existe
    const userExists = await query('SELECT * FROM usuarios WHERE email = $1', [email]);
    if (userExists.rows.length > 0) {
      return res.status(400).json({ message: 'El usuario ya existe' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Insertar usuario
    const result = await query(
      'INSERT INTO usuarios (nombre, email, password_hash, rol_contenido) VALUES ($1, $2, $3, $4) RETURNING id, nombre, email, rol_contenido',
      [nombre, email, passwordHash, rol_contenido || 'lector']
    );

    const newUser = result.rows[0];

    // Generar Token
    const token = jwt.sign(
      { id: newUser.id, rol: newUser.rol_contenido },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      user: newUser,
      token
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  try {
    const result = await query('SELECT * FROM usuarios WHERE email = $1', [email]);
    const user = result.rows[0];

    if (!user) {
      return res.status(400).json({ message: 'Credenciales inválidas' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Credenciales inválidas' });
    }

    const token = jwt.sign(
      { id: user.id, rol: user.rol_contenido },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        rol_contenido: user.rol_contenido
      },
      token
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getMe = async (req: any, res: Response) => {
  try {
    const result = await query(
      'SELECT id, nombre, email, rol_contenido, avatar_url, bio FROM usuarios WHERE id = $1',
      [req.user.id]
    );
    res.json(result.rows[0]);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
