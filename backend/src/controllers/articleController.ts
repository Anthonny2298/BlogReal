import { Request, Response } from 'express';
import slugify from 'slugify';
import { query } from '../config/db';

interface AuthRequest extends Request {
  user?: any;
}

export const createArticle = async (req: AuthRequest, res: Response) => {
  const { titulo, contenido_json, contenido_html, extracto, imagen_portada, imagenes_galeria, tags } = req.body;
  const autor_id = req.user.id;

  try {
    // Generar slug único
    let slug = slugify(titulo, { lower: true, strict: true });
    
    // Verificar si el slug ya existe y añadir sufijo si es necesario
    const slugExists = await query('SELECT id FROM articulos WHERE slug = $1', [slug]);
    if (slugExists.rows.length > 0) {
      slug = `${slug}-${Date.now()}`;
    }

    const result = await query(
      `INSERT INTO articulos 
      (titulo, slug, contenido_json, contenido_html, extracto, imagen_portada, imagenes_galeria, autor_id, estado) 
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
      RETURNING *`,
      [titulo, slug, contenido_json, contenido_html, extracto, imagen_portada, imagenes_galeria, autor_id, req.body.estado || 'publicado']
    );

    const newArticle = result.rows[0];

    // Manejar Tags si existen
    if (tags && Array.isArray(tags)) {
      for (const tagId of tags) {
        await query('INSERT INTO articulo_tags (articulo_id, tag_id) VALUES ($1, $2)', [newArticle.id, tagId]);
      }
    }

    res.status(201).json(newArticle);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getArticles = async (req: Request, res: Response) => {
  const { estado = 'publicado', limit = 10, offset = 0 } = req.query;

  try {
    const result = await query(
      `SELECT a.*, u.nombre as autor_nombre, u.avatar_url as autor_avatar
       FROM articulos a
       JOIN usuarios u ON a.autor_id = u.id
       WHERE a.estado = $1
       ORDER BY a.created_at DESC
       LIMIT $2 OFFSET $3`,
      [estado, limit, offset]
    );

    res.json(result.rows);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getArticleBySlug = async (req: Request, res: Response) => {
  const { slug } = req.params;

  try {
    const result = await query(
      `SELECT a.*, u.nombre as autor_nombre, u.avatar_url as autor_avatar
       FROM articulos a
       JOIN usuarios u ON a.autor_id = u.id
       WHERE a.slug = $1`,
      [slug]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Artículo no encontrado' });
    }

    const articulo = result.rows[0];

    res.json(articulo);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const updateArticle = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { titulo, contenido_json, contenido_html, extracto, imagen_portada, estado } = req.body;

  try {
    // Verificar propiedad o rol de editor
    const articleRes = await query('SELECT autor_id FROM articulos WHERE id = $1', [id]);
    if (articleRes.rows.length === 0) {
      return res.status(404).json({ message: 'Artículo no encontrado' });
    }

    const article = articleRes.rows[0];
    if (article.autor_id !== req.user.id && req.user.rol !== 'editor' && req.user.rol !== 'admin') {
      return res.status(403).json({ message: 'No tienes permiso para editar este artículo' });
    }

    const result = await query(
      `UPDATE articulos 
       SET titulo = $1, contenido_json = $2, contenido_html = $3, extracto = $4, imagen_portada = $5, estado = $6, updated_at = CURRENT_TIMESTAMP
       WHERE id = $7 RETURNING *`,
      [titulo, contenido_json, contenido_html, extracto, imagen_portada, estado, id]
    );

    res.json(result.rows[0]);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteArticle = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  try {
    const articleRes = await query('SELECT autor_id FROM articulos WHERE id = $1', [id]);
    if (articleRes.rows.length === 0) {
      return res.status(404).json({ message: 'Artículo no encontrado' });
    }

    const article = articleRes.rows[0];
    if (article.autor_id !== req.user.id && req.user.rol !== 'editor' && req.user.rol !== 'admin') {
      return res.status(403).json({ message: 'No tienes permiso para eliminar este artículo' });
    }

    await query('DELETE FROM articulos WHERE id = $1', [id]);
    res.json({ message: 'Artículo eliminado correctamente' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const incrementViews = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await query('UPDATE articulos SET vistas = vistas + 1 WHERE id = $1', [id]);
    res.json({ message: 'Vista incrementada' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
