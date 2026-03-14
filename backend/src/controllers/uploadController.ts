import { Request, Response } from 'express';
import cloudinary from '../config/cloudinary';

export const uploadImage = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No se ha subido ninguna imagen' });
    }

    // Convertir buffer a base64 para Cloudinary
    const fileBase64 = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;

    const result = await cloudinary.uploader.upload(fileBase64, {
      folder: 'blog-platform',
      resource_type: 'auto',
    });

    res.json({
      url: result.secure_url,
      public_id: result.public_id
    });
  } catch (error: any) {
    console.error('Error en Cloudinary:', error.message || error);
    if (error.message?.includes('Must supply')) {
      return res.status(500).json({ message: 'Error de configuración: Faltan credenciales de Cloudinary en el servidor.' });
    }
    res.status(500).json({ message: 'Error al subir la imagen a Cloudinary' });
  }
};
