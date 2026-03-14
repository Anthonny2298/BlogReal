import { Request, Response } from 'express';
import { query } from '../config/db';
import { Server } from 'socket.io';

export const createComment = async (req: any, res: Response) => {
  const { contenido, articulo_id, comentario_padre_id } = req.body;
  const autor_id = req.user.id;

  try {
    const result = await query(
      `INSERT INTO comentarios (contenido, articulo_id, autor_id, comentario_padre_id, estado) 
       VALUES ($1, $2, $3, $4, 'aprobado') 
       RETURNING *`,
      [contenido, articulo_id, autor_id, comentario_padre_id || null]
    );

    const newComment = result.rows[0];

    // Obtener información del autor para el frontend
    const authorRes = await query('SELECT nombre, avatar_url FROM usuarios WHERE id = $1', [autor_id]);
    const commentWithAuthor = {
      ...newComment,
      autor_nombre: authorRes.rows[0].nombre,
      autor_avatar: authorRes.rows[0].avatar_url
    };

    // Emitir vía Socket.io
    const io: Server = req.app.get('io');
    
    // Obtener el slug del artículo para enviarlo a la sala correcta
    const articleRes = await query('SELECT slug FROM articulos WHERE id = $1', [articulo_id]);
    const slug = articleRes.rows[0].slug;

    io.to(slug).emit('new-comment', commentWithAuthor);

    res.status(201).json(commentWithAuthor);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getCommentsByArticle = async (req: Request, res: Response) => {
  const { articulo_id } = req.params;

  try {
    const result = await query(
      `SELECT c.*, u.nombre as autor_nombre, u.avatar_url as autor_avatar
       FROM comentarios c
       JOIN usuarios u ON c.autor_id = u.id
       WHERE c.articulo_id = $1 AND c.estado = 'aprobado'
       ORDER BY c.created_at ASC`,
      [articulo_id]
    );

    res.json(result.rows);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteComment = async (req: any, res: Response) => {
  const { id } = req.params;

  try {
    // Solo autor del comentario o editor/admin
    const commentRes = await query('SELECT autor_id FROM comentarios WHERE id = $1', [id]);
    if (commentRes.rows.length === 0) {
      return res.status(404).json({ message: 'Comentario no encontrado' });
    }

    if (commentRes.rows[0].autor_id !== req.user.id && req.user.rol !== 'editor' && req.user.rol !== 'admin') {
      return res.status(403).json({ message: 'No tienes permiso para eliminar este comentario' });
    }

    await query('DELETE FROM comentarios WHERE id = $1', [id]);
    res.json({ message: 'Comentario eliminado' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
