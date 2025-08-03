import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import SimpleErrorBoundary from './components/ErrorBoundary';
import Home from './pages/Home';
import Products from './pages/Products';
import Cart from './pages/Cart';
import Login from './pages/Login';
import Register from './pages/Register';
import ResetPassword from './pages/ResetPassword';
import FirstLoginPassword from './pages/FirstLoginPassword';
import WhereToFind from './pages/WhereToFind';
import UserProfile from './pages/UserProfile';
import MyOrders from './pages/MyOrders';
import AdminProducts from './pages/AdminProducts';
import ProcessOrders from './pages/ProcessOrders';
import ApproveVeterinarians from './pages/ApproveVeterinarians';
import ManageAsesores from './pages/ManageAsesores';
import Statistics from './pages/Statistics';
import VeterinarianDashboard from './pages/VeterinarianDashboard';

const App: React.FC = React.memo(() => {
  return (
    <SimpleErrorBoundary>
      <Router>
        <SimpleErrorBoundary>
          <AuthProvider>
            <SimpleErrorBoundary>
              <CartProvider>
                <div className="min-h-screen flex flex-col">
                  <Navbar />
                  <main className="flex-grow">
                    <SimpleErrorBoundary>
                      <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/productos" element={<Products />} />
                        <Route path="/carrito" element={<Cart />} />
                        <Route path="/donde-encontrarnos" element={<WhereToFind />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/reset-password" element={<ResetPassword />} />
                        <Route path="/primer-login" element={<FirstLoginPassword />} />
                        
                        {/* Ruta protegida para pedidos de cliente */}
                        <Route 
                          path="/mis-pedidos" 
                          element={
                            <ProtectedRoute requireRole="escliente">
                              <MyOrders />
                            </ProtectedRoute>
                          } 
                        />
                        
                        {/* Ruta protegida para perfil */}
                        <Route 
                          path="/perfil" 
                          element={
                            <ProtectedRoute>
                              <UserProfile />
                            </ProtectedRoute>
                          } 
                        />
                        
                        {/* Rutas protegidas */}
                        <Route 
                          path="/veterinario" 
                          element={
                            <ProtectedRoute requireRole="esveterinario">
                              <VeterinarianDashboard />
                            </ProtectedRoute>
                          } 
                        />
                        
                        <Route 
                          path="/admin" 
                          element={
                            <ProtectedRoute requireRole="esadministrador">
                              <div className="min-h-screen bg-gray-50 py-8">
                                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                                  <h1 className="text-3xl font-bold text-gray-900 mb-8">Panel de Administración</h1>
                                  <div className="bg-white rounded-lg shadow p-6">
                                    <p className="text-gray-600">
                                      Bienvenido al panel de administración. Aquí podrás gestionar usuarios, roles y ver todos los pedidos.
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </ProtectedRoute>
                          } 
                        />
                        
                        <Route 
                          path="/admin/productos" 
                          element={
                            <ProtectedRoute requireRole="esadministrador">
                              <AdminProducts />
                            </ProtectedRoute>
                          } 
                        />
                        
                        <Route 
                          path="/admin/procesar-pedidos" 
                          element={
                            <ProtectedRoute requireRole="esadministrador">
                              <ProcessOrders />
                            </ProtectedRoute>
                          } 
                        />
                        
                        <Route 
                          path="/admin/aprobar-veterinarios" 
                          element={
                            <ProtectedRoute requireRole="esadministrador">
                              <ApproveVeterinarians />
                            </ProtectedRoute>
                          } 
                        />
                        
                        <Route 
                          path="/admin/asesores" 
                          element={
                            <ProtectedRoute requireRole="esadministrador">
                              <ManageAsesores />
                            </ProtectedRoute>
                          } 
                        />
                        
                        <Route 
                          path="/admin/estadisticas" 
                          element={
                            <ProtectedRoute requireRole="esadministrador">
                              <Statistics />
                            </ProtectedRoute>
                          } 
                        />
                      </Routes>
                    </SimpleErrorBoundary>
                  </main>
                  <Footer />
                </div>
              </CartProvider>
            </SimpleErrorBoundary>
          </AuthProvider>
        </SimpleErrorBoundary>
      </Router>
    </SimpleErrorBoundary>
  );
});

export default App;