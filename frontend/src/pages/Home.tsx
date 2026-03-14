import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Clock, Eye, ChevronRight } from 'lucide-react';

const Home: React.FC = () => {
  const [articles, setArticles] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const res = await api.get('/articles');
        setArticles(res.data);
      } catch (error) {
        console.error('Error fetching articles:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchArticles();
  }, []);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 p-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse bg-white rounded-2xl h-96 border border-gray-100"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="px-4 py-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-12 text-center md:text-left">
          <h1 className="text-4xl md:text-5xl font-bold font-outfit text-gray-900 leading-tight">
            Descubre <span className="text-primary-600">nuevas perspectivas</span>
          </h1>
          <p className="mt-4 text-gray-500 text-lg max-w-2xl">
            Explora las últimas historias de nuestra comunidad de autores.
          </p>
        </header>

        {articles.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
            <p className="text-gray-400 text-lg">No hay artículos publicados todavía.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {articles.map((article) => (
              <Link 
                key={article.id} 
                to={`/article/${article.slug}`}
                className="group card flex flex-col hover:-translate-y-1 transition-all duration-300"
              >
                {/* Portada */}
                <div className="relative h-56 overflow-hidden">
                  <img 
                    src={article.imagen_portada || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800&auto=format&fit=crop'} 
                    alt={article.titulo} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 left-4">
                    <span className="bg-white/90 backdrop-blur-sm text-primary-600 text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider">
                      Nuevo
                    </span>
                  </div>
                </div>

                {/* Contenido */}
                <div className="p-6 flex flex-col flex-1">
                  <h2 className="text-xl font-bold font-outfit text-gray-900 group-hover:text-primary-600 transition-colors line-clamp-2 mb-3">
                    {article.titulo}
                  </h2>
                  <p className="text-gray-500 text-sm line-clamp-3 mb-6 flex-1">
                    {article.extracto || 'Sin extracto disponible para este artículo.'}
                  </p>

                  <div className="flex items-center justify-between pt-6 border-t border-gray-50 mt-auto">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 overflow-hidden">
                        {article.autor_avatar ? (
                          <img src={article.autor_avatar} alt={article.autor_nombre} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-xs font-bold capitalize">{article.autor_nombre[0]}</span>
                        )}
                      </div>
                      <span className="text-sm font-medium text-gray-700">{article.autor_nombre}</span>
                    </div>
                    
                    <div className="flex items-center gap-4 text-gray-400 text-xs">
                      <span className="flex items-center gap-1.5">
                        <Eye size={14} />
                        {article.vistas || 0}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock size={14} />
                        4 min
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
