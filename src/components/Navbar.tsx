import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Menu, X, User, LogOut, Users, Package, BarChart3 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const navigate = useNavigate();

  // Debug temporal - remover después
  useEffect(() => {
    if (user) {
      console.log('Usuario logueado:', {
        email: user.email,
        escliente: user.escliente,
        esveterinario: user.esveterinario,
        esadministrador: user.esadministrador
      });
    }
  }, [user]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
      setIsUserMenuOpen(false);
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  return (
    <nav className="bg-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center bg-white shadow-sm">
              <img 
                src="/logo.jpg" 
                alt="Barfuss Logo" 
                className="w-full h-full object-cover rounded-full"
              />
            </div>
            <span className="text-2xl font-bold text-green-800">Barfuss</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-gray-700 hover:text-green-600 transition-colors">
              Inicio
            </Link>
            <Link to="/productos" className="text-gray-700 hover:text-green-600 transition-colors">
              Productos
            </Link>
            <Link to="/donde-encontrarnos" className="text-gray-700 hover:text-green-600 transition-colors">
              Dónde Encontrarnos
            </Link>

            {user?.esadministrador && (
              <Link to="/admin/estadisticas" className="text-gray-700 hover:text-green-600 transition-colors">
                Estadísticas
              </Link>
            )}

            {(user?.escliente || user?.esveterinario) && !user?.esadministrador && (
              <Link to="/mis-pedidos" className="text-gray-700 hover:text-green-600 transition-colors">
                Mis Pedidos
              </Link>
            )}
            {user?.esveterinario && (
              <Link to="/veterinario" className="text-gray-700 hover:text-green-600 transition-colors">
                Panel Veterinario
              </Link>
            )}
          </div>

          {/* Cart and User Menu */}
          <div className="flex items-center space-x-4">
            <Link to="/carrito" className="relative p-2 text-gray-700 hover:text-green-600 transition-colors">
              <ShoppingCart className="w-6 h-6" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>

            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center space-x-2 text-gray-700 hover:text-green-600 transition-colors"
                >
                  <User className="w-6 h-6" />
                  <span className="hidden md:block">{user.email}</span>
                </button>

                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50">
                    <div className="px-4 py-2 text-sm text-gray-700 border-b">
                      {user.email}
                    </div>
                    <Link
                      to="/perfil"
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      <User className="w-4 h-4 mr-2" />
                      Perfil de Usuario
                    </Link>
                    {user.esadministrador && (
                      <Link
                        to="/admin/productos"
                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        <Package className="w-4 h-4 mr-2" />
                        Productos
                      </Link>
                    )}
                    {user.esadministrador && (
                      <Link
                        to="/admin/procesar-pedidos"
                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        <Package className="w-4 h-4 mr-2" />
                        Procesar Pedidos
                      </Link>
                    )}
                    {user.esadministrador && (
                      <Link
                        to="/admin/asesores"
                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        <Users className="w-4 h-4 mr-2" />
                        Asesores
                      </Link>
                    )}
                    {user.esadministrador && (
                      <Link
                        to="/admin/aprobar-veterinarios"
                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        <Users className="w-4 h-4 mr-2" />
                        Aprobar Veterinarios
                      </Link>
                    )}
                    {user.esadministrador && (
                      <Link
                        to="/admin/estadisticas"
                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        <BarChart3 className="w-4 h-4 mr-2" />
                        Estadísticas
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Cerrar Sesión
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
              >
                Iniciar Sesión
              </Link>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 text-gray-700 hover:text-green-600"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-200">
            <div className="px-2 pt-2 pb-3 space-y-1">
              <Link
                to="/"
                className="block px-3 py-2 text-gray-700 hover:text-green-600"
                onClick={() => setIsMenuOpen(false)}
              >
                Inicio
              </Link>
              <Link
                to="/productos"
                className="block px-3 py-2 text-gray-700 hover:text-green-600"
                onClick={() => setIsMenuOpen(false)}
              >
                Productos
              </Link>
              <Link
                to="/donde-encontrarnos"
                className="block px-3 py-2 text-gray-700 hover:text-green-600"
                onClick={() => setIsMenuOpen(false)}
              >
                Dónde Encontrarnos
              </Link>
              
              {user?.esadministrador && (
                <Link
                  to="/admin/estadisticas"
                  className="block px-3 py-2 text-gray-700 hover:text-green-600"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Estadísticas
                </Link>
              )}
              
              {(user?.escliente || user?.esveterinario) && !user?.esadministrador && (
                <Link
                  to="/mis-pedidos"
                  className="block px-3 py-2 text-gray-700 hover:text-green-600"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Mis Pedidos
                </Link>
              )}
              
              {user && (
                <Link
                  to="/perfil"
                  className="block px-3 py-2 text-gray-700 hover:text-green-600"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Perfil de Usuario
                </Link>
              )}
              
              {user?.esveterinario && (
                <Link
                  to="/veterinario"
                  className="block px-3 py-2 text-gray-700 hover:text-green-600"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Panel Veterinario
                </Link>
              )}
              
              {user?.esadministrador && (
                <>
                  <Link
                    to="/admin/productos"
                    className="block px-3 py-2 text-gray-700 hover:text-green-600"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Productos
                  </Link>
                  <Link
                    to="/admin/procesar-pedidos"
                    className="block px-3 py-2 text-gray-700 hover:text-green-600"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Procesar Pedidos
                  </Link>
                  <Link
                    to="/admin/asesores"
                    className="block px-3 py-2 text-gray-700 hover:text-green-600"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Asesores
                  </Link>
                  <Link
                    to="/admin/aprobar-veterinarios"
                    className="block px-3 py-2 text-gray-700 hover:text-green-600"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Aprobar Veterinarios
                  </Link>
                  <Link
                    to="/admin/estadisticas"
                    className="block px-3 py-2 text-gray-700 hover:text-green-600"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Estadísticas
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;