import React, { useState, useEffect } from 'react';
import { Package, Clock, CheckCircle, XCircle, Filter, Trash2, RotateCcw, MessageCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { orderService, userService } from '../services/firebaseService';
import { Order, OrderStatus, User } from '../types';

const ProcessOrders: React.FC = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [userPhones, setUserPhones] = useState<{ [userId: string]: string }>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'todos'>('pendiente');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Cargar todos los pedidos
  const loadAllOrders = async () => {
    setLoading(true);
    setError(null);
    
    const response = await orderService.getAllOrders();
    
    if (response.success && response.data) {
      setOrders(response.data);
      setFilteredOrders(response.data);
      
      // Obtener teléfonos de usuarios para pedidos que no tienen userPhone
      const usersToFetch = response.data
        .filter(order => !order.userPhone || !order.userPhone.trim())
        .map(order => order.userId)
        .filter((userId, index, self) => self.indexOf(userId) === index); // unique
      
      const phonePromises = usersToFetch.map(async (userId) => {
        const userResponse = await userService.getUserById(userId);
        return {
          userId,
          phone: userResponse.data?.telefono || ''
        };
      });
      
      const phoneResults = await Promise.all(phonePromises);
      const phoneMap: { [userId: string]: string } = {};
      phoneResults.forEach(result => {
        phoneMap[result.userId] = result.phone;
      });
      
      setUserPhones(phoneMap);
    } else {
      setError(response.error || 'Error al cargar pedidos');
    }
    
    setLoading(false);
  };

  // Filtrar pedidos por estado
  useEffect(() => {
    if (statusFilter === 'todos') {
      setFilteredOrders(orders);
    } else {
      setFilteredOrders(orders.filter(order => order.status === statusFilter));
    }
  }, [orders, statusFilter]);

  // Cambiar estado de pedido
  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    setActionLoading(orderId);
    
    try {
      const response = await orderService.updateOrderStatus(orderId, newStatus);
      
      if (response.success) {
        // Actualizar el pedido localmente
        setOrders(prevOrders =>
          prevOrders.map(order =>
            order.id === orderId
              ? { ...order, status: newStatus, updatedAt: new Date() }
              : order
          )
        );
      } else {
        alert(response.error || 'Error al actualizar el estado del pedido');
      }
    } catch (error) {
      console.error('Error al cambiar estado:', error);
      alert('Error al cambiar el estado del pedido');
    } finally {
      setActionLoading(null);
    }
  };

  // Eliminar pedido
  const handleDeleteOrder = async (orderId: string) => {
    if (!confirm('¿Estás seguro de eliminar este pedido permanentemente?')) {
      return;
    }

    setActionLoading(orderId);
    
    try {
      const response = await orderService.deleteOrder(orderId);
      
      if (response.success) {
        setOrders(prevOrders => prevOrders.filter(order => order.id !== orderId));
      } else {
        alert(response.error || 'Error al eliminar el pedido');
      }
    } catch (error) {
      console.error('Error al eliminar pedido:', error);
      alert('Error al eliminar el pedido');
    } finally {
      setActionLoading(null);
    }
  };

  // Cargar pedidos al montar el componente
  useEffect(() => {
    if (user?.esadministrador) {
      loadAllOrders();
    }
  }, [user]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pendiente':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'en_proceso':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'completado':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelado':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pendiente':
        return <Clock className="w-4 h-4" />;
      case 'en_proceso':
        return <RotateCcw className="w-4 h-4" />;
      case 'completado':
        return <CheckCircle className="w-4 h-4" />;
      case 'cancelado':
        return <XCircle className="w-4 h-4" />;
      default:
        return <Package className="w-4 h-4" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pendiente':
        return 'Pendiente';
      case 'en_proceso':
        return 'En Proceso';
      case 'completado':
        return 'Completado';
      case 'cancelado':
        return 'Cancelado';
      default:
        return status;
    }
  };
  // Función para obtener el teléfono del pedido
  const getOrderPhone = (order: Order): string => {
    // 1. Intentar userPhone del pedido
    if (order.userPhone && order.userPhone.trim()) {
      return order.userPhone.trim();
    }
    
    // 2. Intentar teléfono obtenido del usuario
    if (userPhones[order.userId] && userPhones[order.userId].trim()) {
      return userPhones[order.userId].trim();
    }
    
    return '';
  };

  // Verificar permisos
  if (!user?.esadministrador) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Acceso denegado</h2>
          <p className="text-gray-600">Solo los administradores pueden acceder a esta página</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Procesar Pedidos</h1>
            <p className="text-gray-600 mt-2">Gestiona todos los pedidos de los clientes</p>
          </div>
          
          <button
            onClick={loadAllOrders}
            disabled={loading}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Cargando...' : 'Actualizar'}
          </button>
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex items-center space-x-4">
            <Filter className="w-5 h-5 text-gray-500" />
            <span className="font-medium text-gray-700">Filtrar por estado:</span>
            
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as OrderStatus | 'todos')}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="todos">Todos ({orders.length})</option>
              <option value="pendiente">
                Pendientes ({orders.filter(o => o.status === 'pendiente').length})
              </option>
              <option value="en_proceso">
                En Proceso ({orders.filter(o => o.status === 'en_proceso').length})
              </option>
              <option value="completado">
                Completados ({orders.filter(o => o.status === 'completado').length})
              </option>
              <option value="cancelado">
                Cancelados ({orders.filter(o => o.status === 'cancelado').length})
              </option>
            </select>
            
            <span className="text-sm text-gray-500">
              Mostrando {filteredOrders.length} de {orders.length} pedidos
            </span>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        ) : error ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Error al cargar pedidos</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={loadAllOrders}
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
            >
              Reintentar
            </button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <Package className="w-24 h-24 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              {statusFilter === 'todos' ? 'No hay pedidos' : `No hay pedidos ${getStatusText(statusFilter).toLowerCase()}`}
            </h2>
            <p className="text-gray-600">
              {statusFilter === 'todos' 
                ? 'Los pedidos aparecerán aquí cuando los clientes realicen compras'
                : 'Cambia el filtro para ver pedidos con otros estados'
              }
            </p>
          </div>
        ) : (
          /* Lista de Pedidos */
          <div className="space-y-6">
            {filteredOrders.map((order) => (
              <div key={order.id} className="bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="flex items-center space-x-3 mb-2">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(order.status)}`}>
                        {getStatusIcon(order.status)}
                        <span className="ml-1">{getStatusText(order.status)}</span>
                      </span>
                      
                      <span className="text-sm text-gray-500">
                        ID: {order.id.slice(-8)}
                      </span>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-1">
                      <strong>Cliente:</strong> {order.userName || order.userEmail}
                    </p>
                    <p className="text-sm text-gray-600 mb-1">
                      <strong>Email:</strong> {order.userEmail}
                    </p>
                    {order.codigoVeterinario && order.codigoVeterinario.trim() && (
                      <p className="text-sm text-gray-600 mb-1">
                        <strong>Código Veterinario:</strong> 
                        <span className="font-mono bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs ml-2">
                          {order.codigoVeterinario}
                        </span>
                      </p>
                    )}
                    {getOrderPhone(order) && (
                      <p className="text-sm text-gray-600 mb-1">
                        <strong>Teléfono:</strong> {getOrderPhone(order)}
                      </p>
                    )}
                    <p className="text-sm text-gray-600">
                      <strong>Fecha:</strong> {order.createdAt.toLocaleDateString('es-ES', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                  
                  <div className="text-right">
                    {getOrderPhone(order) && (
                      <div className="mb-2">
                        <a
                          href={`https://wa.me/${getOrderPhone(order).replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hola ${order.userName || order.userEmail}, te contacto desde Barfuss sobre tu pedido del ${order.createdAt.toLocaleDateString('es-ES')}`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center bg-green-500 text-white px-3 py-1 rounded-md hover:bg-green-600 transition-colors text-sm"
                        >
                          <MessageCircle className="w-4 h-4 mr-1" />
                          WhatsApp
                        </a>
                      </div>
                    )}
                    
                    <p className="text-2xl font-bold text-green-600">
                      ${order.totalAmount.toFixed(2)}
                    </p>
                    <p className="text-sm text-gray-600">
                      {order.totalItems} {order.totalItems === 1 ? 'producto' : 'productos'}
                    </p>
                  </div>
                </div>

                {/* Productos del Pedido */}
                <div className="border-t border-gray-200 pt-4 mb-4">
                  <h4 className="font-semibold text-gray-900 mb-3">Productos:</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {order.items.map((item, index) => (
                      <div key={index} className="flex justify-between items-center bg-gray-50 rounded-md p-3">
                        <div>
                          <span className="font-medium text-gray-900">{item.nombre}</span>
                          <p className="text-sm text-gray-600">
                            Cantidad: {item.cantidad} × ${item.precioUnitario.toFixed(2)}
                          </p>
                        </div>
                        <span className="font-semibold text-gray-900">
                          ${(item.precioUnitario * item.cantidad).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Acciones */}
                <div className="border-t border-gray-200 pt-4">
                  <div className="flex justify-between items-center">
                    <div className="text-sm text-gray-600">
                      Última actualización: {order.updatedAt.toLocaleDateString('es-ES')} {order.updatedAt.toLocaleTimeString('es-ES')}
                    </div>
                    
                    <div className="flex space-x-3">
                      {order.status === 'pendiente' && (
                        <>
                          <button
                            onClick={() => handleStatusChange(order.id, 'en_proceso')}
                            disabled={actionLoading === order.id}
                            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center"
                          >
                            {actionLoading === order.id ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            ) : (
                              <RotateCcw className="w-4 h-4 mr-2" />
                            )}
                            Procesar
                          </button>
                          
                          <button
                            onClick={() => handleStatusChange(order.id, 'completado')}
                            disabled={actionLoading === order.id}
                            className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center"
                          >
                            {actionLoading === order.id ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            ) : (
                              <CheckCircle className="w-4 h-4 mr-2" />
                            )}
                            Completar
                          </button>
                          
                          <button
                            onClick={() => handleDeleteOrder(order.id)}
                            disabled={actionLoading === order.id}
                            className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center"
                          >
                            {actionLoading === order.id ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            ) : (
                              <Trash2 className="w-4 h-4 mr-2" />
                            )}
                            Eliminar
                          </button>
                        </>
                      )}
                      
                      {order.status === 'en_proceso' && (
                        <button
                          onClick={() => handleStatusChange(order.id, 'completado')}
                          disabled={actionLoading === order.id}
                          className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center"
                        >
                          {actionLoading === order.id ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          ) : (
                            <CheckCircle className="w-4 h-4 mr-2" />
                          )}
                          Completar
                        </button>
                      )}
                      
                      {(order.status === 'completado' || order.status === 'cancelado') && (
                        <span className="text-sm text-gray-500 py-2">
                          Sin acciones disponibles
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProcessOrders;