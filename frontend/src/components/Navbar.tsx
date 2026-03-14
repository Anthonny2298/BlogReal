import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, PenTool, LayoutDashboard } from 'lucide-react';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="text-2xl font-bold text-primary-600 font-outfit tracking-tighter decoration-primary-500">
              Blog<span className="text-gray-900">Real</span>
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            {user ? (
              <>
                {(user.rol_contenido === 'autor' || user.rol_contenido === 'editor' || user.rol_contenido === 'admin') && (
                  <Link to="/create-article" className="btn btn-primary text-sm flex items-center gap-2">
                    <PenTool size={16} />
                    <span>Escribir</span>
                  </Link>
                )}
                
                {user.rol_contenido === 'editor' && (
                  <Link to="/dashboard" className="btn btn-secondary text-sm flex items-center gap-2">
                    <LayoutDashboard size={16} />
                    <span>Dashboard</span>
                  </Link>
                )}

                <div className="h-8 w-px bg-gray-200 mx-2"></div>

                <div className="flex items-center gap-3">
                  <div className="text-right hidden sm:block">
                    <p className="text-sm font-semibold text-gray-900 leading-none">{user.nombre}</p>
                    <p className="text-xs text-gray-500 mt-1 capitalize">{user.rol_contenido}</p>
                  </div>
                  <button onClick={handleLogout} className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors">
                    <LogOut size={20} />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="text-gray-600 hover:text-gray-900 font-medium px-3 py-2">
                  Iniciar Sesión
                </Link>
                <Link to="/register" className="btn btn-primary text-sm">
                  Regístrate
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
