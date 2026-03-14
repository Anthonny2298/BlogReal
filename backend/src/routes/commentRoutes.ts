import { Router } from 'express';
import { createComment, getCommentsByArticle, deleteComment } from '../controllers/commentController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

router.get('/:articulo_id', getCommentsByArticle);
router.post('/', protect, createComment);
router.delete('/:id', protect, deleteComment);

export default router;
