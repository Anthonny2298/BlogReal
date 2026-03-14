import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Editor from '../components/Editor';
import { Save, Send, Image as ImageIcon } from 'lucide-react';

const CreateArticle: React.FC = () => {
  const [formData, setFormData] = useState({
    titulo: '',
    extracto: '',
    imagen_portada: '',
  });
  const [contentJson, setContentJson] = useState<any>(null);
  const [contentHtml, setContentHtml] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  const handleEditorChange = (json: any, html: string) => {
    setContentJson(json);
    setContentHtml(html);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contentJson) {
      setError('El contenido del artículo es obligatorio');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      await api.post('/articles', {
        ...formData,
        contenido_json: contentJson,
        contenido_html: contentHtml,
        estado: 'publicado'
      });
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al guardar el artículo');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePortadaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const uploadData = new FormData();
      uploadData.append('image', file);
      try {
        const res = await api.post('/upload', uploadData);
        setFormData({ ...formData, imagen_portada: res.data.url });
      } catch (err) {
        alert('Error al subir la imagen de portada');
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold font-outfit text-gray-900">Crear Nuevo Artículo</h1>
        <div className="flex gap-3">
          <button
            onClick={handleSubmit}
            disabled={isLoading}
            className="btn btn-primary flex items-center gap-2"
          >
            <Send size={18} />
            {isLoading ? 'Publicando...' : 'Publicar Artículo'}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 border border-red-100 italic">
          {error}
        </div>
      )}

      <div className="space-y-6">
        {/* Portada */}
        <div className="relative group">
          {formData.imagen_portada ? (
            <div className="relative h-64 w-full rounded-2xl overflow-hidden shadow-lg">
              <img src={formData.imagen_portada} alt="Portada" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <label className="cursor-pointer bg-white text-gray-900 px-4 py-2 rounded-full font-medium shadow-sm">
                  Cambiar Portada
                  <input type="file" className="hidden" onChange={handlePortadaUpload} />
                </label>
              </div>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center h-48 w-full border-2 border-dashed border-gray-200 rounded-2xl cursor-pointer hover:bg-gray-50 hover:border-primary-300 transition-all group">
              <div className="p-3 bg-primary-50 rounded-full text-primary-500 group-hover:bg-primary-100 transition-colors">
                <ImageIcon size={32} />
              </div>
              <span className="mt-4 font-medium text-gray-600">Subir imagen de portada</span>
              <input type="file" className="hidden" onChange={handlePortadaUpload} />
            </label>
          )}
        </div>

        {/* Título */}
        <input
          type="text"
          placeholder="Título del artículo..."
          className="w-full text-4xl font-bold font-outfit border-none focus:ring-0 placeholder:text-gray-300 bg-transparent"
          value={formData.titulo}
          onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
        />

        {/* Extracto */}
        <textarea
          placeholder="Breve resumen para los listados..."
          className="w-full text-lg text-gray-500 border-none focus:ring-0 placeholder:text-gray-300 bg-transparent resize-none h-20"
          value={formData.extracto}
          onChange={(e) => setFormData({ ...formData, extracto: e.target.value })}
        />

        {/* Editor TipTap */}
        <div className="pt-4 border-t border-gray-100">
          <Editor 
            content={contentJson} 
            onChange={handleEditorChange} 
          />
        </div>
      </div>
    </div>
  );
};

export default CreateArticle;
