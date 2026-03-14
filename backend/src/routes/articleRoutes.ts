import { Router } from 'express';
import { 
  createArticle, 
  getArticles, 
  getArticleBySlug, 
  updateArticle, 
  deleteArticle,
  incrementViews
} from '../controllers/articleController';
import { protect } from '../middleware/authMiddleware';
import { restrictTo } from '../middleware/roleMiddleware';

const router = Router();

// Rutas públicas
router.get('/', getArticles);
router.get('/:slug', getArticleBySlug);

// Rutas protegidas (Autor, Editor, Admin)
router.post('/', protect, restrictTo('autor', 'editor', 'admin'), createArticle);
router.put('/:id', protect, updateArticle); // La validación de propiedad está en el controlador
router.delete('/:id', protect, deleteArticle); // La validación de propiedad está en el controlador

export default router;
