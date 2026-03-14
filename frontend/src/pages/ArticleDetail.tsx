import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { Calendar, User as UserIcon, Share2, Eye } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Comments from '../components/Comments';

const ArticleDetail: React.FC = () => {
  const { slug } = useParams();
  const { user } = useAuth();
  const [article, setArticle] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const viewIncremented = React.useRef(false);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        const res = await api.get(`/articles/${slug}`);
        setArticle(res.data);
        
        // Incrementar vistas solo una vez por montado (evita el bug de StrictMode)
        if (!viewIncremented.current && res.data.id) {
          api.post(`/articles/${res.data.id}/view`).catch(e => console.error(e));
          viewIncremented.current = true;
        }
      } catch (error) {
        console.error('Error fetching article:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchArticle();
  }, [slug]);

  if (isLoading) return <div className="max-w-4xl mx-auto py-20 text-center">Cargando artículo...</div>;
  if (!article) return <div className="max-w-4xl mx-auto py-20 text-center">Artículo no encontrado.</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-4xl md:text-5xl font-bold font-outfit text-gray-900 leading-tight mb-6">
          {article.titulo}
        </h1>
        
        <div className="flex flex-wrap items-center gap-6 text-gray-500 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-gray-100 overflow-hidden">
              {article.autor_avatar ? <img src={article.autor_avatar} alt={article.autor_nombre} /> : <UserIcon className="m-2" />}
            </div>
            <div>
              <p className="font-semibold text-gray-900">{article.autor_nombre}</p>
              <p className="text-xs">Autor principal</p>
            </div>
          </div>
          
          <div className="h-4 w-px bg-gray-200 hidden sm:block"></div>
          
          <div className="flex items-center gap-1.5">
            <Calendar size={16} />
            {new Date(article.created_at).toLocaleDateString()}
          </div>
          
          <div className="flex items-center gap-1.5">
            <Eye size={16} />
            {article.vistas} vistas
          </div>
        </div>
      </div>

      {/* Portada */}
      {article.imagen_portada && (
        <div className="mb-12 rounded-3xl overflow-hidden shadow-xl aspect-video">
          <img src={article.imagen_portada} alt={article.titulo} className="w-full h-full object-cover" />
        </div>
      )}

      {/* Contenido HTML */}
      <article 
        className="prose prose-lg max-w-none prose-primary"
        dangerouslySetInnerHTML={{ __html: article.contenido_html }} 
      />

      <div className="mt-16 pt-8 border-t border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button className="flex items-center gap-2 text-gray-500 hover:text-primary-600 transition-colors">
            <Share2 size={20} />
            <span className="font-medium">Compartir</span>
          </button>
        </div>
        
        {user && (user.id === article.autor_id || user.rol_contenido === 'editor') && (
          <Link to={`/edit-article/${article.id}`} className="btn btn-secondary text-sm">
            Editar Artículo
          </Link>
        )}
      </div>

      {/* Sección de comentarios en tiempo real */}
      <Comments articleId={article.id} articleSlug={article.slug!} />
    </div>
  );
};

export default ArticleDetail;
