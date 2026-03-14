import { Router } from 'express';
import multer from 'multer';
import { uploadImage } from '../controllers/uploadController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

// Configuración de Multer (almacenamiento en memoria para pasarlo a Cloudinary)
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 } // Límite de 5MB
});

router.post('/', protect, upload.single('image'), uploadImage);

export default router;
