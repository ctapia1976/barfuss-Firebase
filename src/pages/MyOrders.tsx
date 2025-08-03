import React, { useState, useEffect } from 'react';
import { Calendar, Package, Clock, CheckCircle, XCircle, Trash2, Filter } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useOrders } from '../hooks/useOrders';
import { Order, DateRangeFilter } from '../types';

const MyOrders: React.FC = () => {
  const { user } = useAuth();
  const { 
    orders, 
    loading, 
    error: ordersError, 
    loadUserOrders, 
    loadOrdersByDateRange, 
    deleteOrder: deleteOrderService 
  } = useOrders(user?.uid);
  
  const [showAllOrders, setShowAllOrders] = useState(false);
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [filterLoading, setFilterLoading] = useState(false);


  const handleLoadOrdersByDateRange = async () => {
    if (!user || !startDate || !endDate) return;
    
    setFilterLoading(true);
    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    
    const dateRange: DateRangeFilter = { startDate: start, endDate: end };
    await loadOrdersByDateRange(dateRange);
    setShowDateFilter(false);
    setFilterLoading(false);
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!confirm('¿Estás seguro de eliminar este pedido?')) return;
    
    try {
      const response = await deleteOrderService(orderId);
      if (!response.success) {
        alert(response.error || 'Error al eliminar el pedido');
      }
    } catch (error) {
      console.error('Error al eliminar pedido:', error);
      alert('Error al eliminar el pedido');
    }
  };

  const handleShowMoreOrders = () => {
    setShowAllOrders(true);
    loadUserOrders(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pendiente':
        return 'bg-yellow-100 text-yellow-800';
      case 'en_proceso':
        return 'bg-blue-100 text-blue-800';
      case 'completado':
        return 'bg-green-100 text-green-800';
      case 'cancelado':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pendiente':
        return <Clock className="w-4 h-4" />;
      case 'en_proceso':
        return <Package className="w-4 h-4" />;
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


  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Acceso denegado</h2>
          <p className="text-gray-600">Debes iniciar sesión para ver tus pedidos</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Mis Pedidos</h1>
          
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            {!showAllOrders && (
              <button
                onClick={handleShowMoreOrders}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
              >
                Más Movimientos
              </button>
            )}
            
            <button
              onClick={() => setShowDateFilter(!showDateFilter)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
            >
              <Filter className="w-4 h-4 mr-2" />
              Filtrar por Fecha
            </button>
          </div>

          {showDateFilter && (
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Filtrar por Rango de Fechas</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fecha Inicio</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fecha Fin</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    onClick={handleLoadOrdersByDateRange}
                    disabled={!startDate || !endDate || filterLoading}
                    className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    {filterLoading ? 'Filtrando...' : 'Aplicar Filtro'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <Package className="w-24 h-24 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">No tienes pedidos</h2>
            <p className="text-gray-600 mb-8">
              Comienza agregando productos a tu carrito y realiza tu primer pedido
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="flex items-center space-x-2 mb-2">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                        {getStatusIcon(order.status)}
                        <span className="ml-1">{getStatusText(order.status)}</span>
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      Pedido realizado el {order.createdAt.toLocaleDateString('es-ES', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                  
                  {order.codigoVeterinario && order.codigoVeterinario.trim() && (
                    <div className="text-right mt-2">
                      <p className="text-sm text-gray-600">
                        <strong>Código Veterinario:</strong>
                      </p>
                      <span className="inline-block font-mono bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                        {order.codigoVeterinario}
                      </span>
                    </div>
                  )}
                  
                  <div className="text-right">
                    <p className="text-2xl font-bold text-green-600">
                      ${order.totalAmount.toFixed(2)}
                    </p>
                    <p className="text-sm text-gray-600">
                      {order.totalItems} {order.totalItems === 1 ? 'producto' : 'productos'}
                    </p>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-4">
                  <h4 className="font-semibold text-gray-900 mb-2">Productos:</h4>
                  <div className="space-y-2">
                    {order.items.map((item, index) => (
                      <div key={index} className="flex justify-between items-center">
                        <span className="text-gray-700">
                          {item.cantidad}x {item.nombre}
                        </span>
                        <span className="text-gray-900 font-medium">
                          ${(item.precioUnitario * item.cantidad).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {order.status === 'pendiente' && (
                  <div className="border-t border-gray-200 pt-4 mt-4">
                    <button
                      onClick={() => handleDeleteOrder(order.id)}
                      className="flex items-center text-red-600 hover:text-red-700 transition-colors"
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Eliminar Pedido
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyOrders;