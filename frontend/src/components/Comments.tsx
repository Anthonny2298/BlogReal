import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api from '../services/api';
import { Send, User as UserIcon, MessageCircle } from 'lucide-react';

interface Comment {
  id: number;
  contenido: string;
  autor_nombre: string;
  autor_avatar: string | null;
  created_at: string;
}

interface CommentsProps {
  articleId: number;
  articleSlug: string;
}

const Comments: React.FC<CommentsProps> = ({ articleId, articleSlug }) => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // 1. Obtener comentarios iniciales
    const fetchComments = async () => {
      try {
        const res = await api.get(`/comments/article/${articleId}`);
        setComments(res.data);
      } catch (error) {
        console.error('Error fetching comments:', error);
      }
    };

    if (articleId) fetchComments();

    // 2. Unirse a la sala del artículo vía Socket.io
    if (socket) {
      socket.emit('join-article', articleSlug);

      // 3. Escuchar nuevos comentarios en tiempo real
      socket.on('new-comment', (comment: Comment) => {
        setComments((prev) => [...prev, comment]);
      });

      return () => {
        socket.off('new-comment');
        socket.emit('leave-article', articleSlug);
      };
    }
  }, [articleId, articleSlug, socket]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await api.post('/comments', {
        contenido: newComment,
        articulo_id: articleId
      });
      setNewComment('');
    } catch (error) {
      console.error('Error posting comment:', error);
      alert('Error al publicar comentario');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mt-16 space-y-10">
      <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
        <MessageCircle className="text-primary-600" size={24} />
        <h3 className="text-2xl font-bold font-outfit text-gray-900">
          Comentarios <span className="text-gray-400 font-normal ml-2">({comments.length})</span>
        </h3>
      </div>

      {/* Formulario para nuevo comentario */}
      {user ? (
        <form onSubmit={handleSubmit} className="flex gap-4">
          <div className="w-10 h-10 rounded-full bg-primary-100 flex-shrink-0 flex items-center justify-center overflow-hidden">
             {user.avatar_url ? <img src={user.avatar_url} alt={user.nombre} /> : <span className="text-primary-600 font-bold">{user.nombre[0]}</span>}
          </div>
          <div className="flex-1 space-y-4">
            <textarea
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 focus:ring-2 focus:ring-primary-100 focus:border-primary-400 transition-all resize-none text-gray-700 min-h-[100px]"
              placeholder="¿Qué opinas sobre este artículo?..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting || !newComment.trim()}
                className="btn btn-primary flex items-center gap-2 px-6 py-2.5 shadow-sm disabled:opacity-50"
              >
                <Send size={16} />
                {isSubmitting ? 'Enviando...' : 'Comentar'}
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="bg-gray-50 rounded-2xl p-6 text-center border border-dashed border-gray-200">
          <p className="text-gray-500">
            <a href="/login" className="text-primary-600 font-bold hover:underline">Inicia sesión</a> para participar en la conversación.
          </p>
        </div>
      )}

      {/* Lista de comentarios */}
      <div className="space-y-8 mt-12">
        {comments.length === 0 ? (
          <p className="text-center text-gray-400 italic py-6">Aún no hay comentarios. ¡Sé el primero en compartir tu opinión!</p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="flex gap-4 group animate-in slide-in-from-bottom-2 duration-300">
              <div className="w-10 h-10 rounded-full bg-gray-100 flex-shrink-0 flex items-center justify-center overflow-hidden border border-gray-50">
                {comment.autor_avatar ? (
                  <img src={comment.autor_avatar} alt={comment.autor_nombre} className="w-full h-full object-cover" />
                ) : (
                  <UserIcon className="text-gray-400" size={20} />
                )}
              </div>
              <div className="flex-1 bg-white border border-gray-100 p-5 rounded-3xl group-hover:shadow-md transition-all">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-bold text-gray-900 leading-none">{comment.autor_nombre}</h4>
                  <span className="text-xs text-gray-400">
                    {new Date(comment.created_at).toLocaleString()}
                  </span>
                </div>
                <p className="text-gray-700 leading-relaxed">
                  {comment.contenido}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Comments;
