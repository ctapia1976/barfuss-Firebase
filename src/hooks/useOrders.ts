// ==========================================
// HOOK PARA GESTIÓN DE PEDIDOS
// ==========================================

import { useState, useEffect } from 'react';
import { Order, CreateOrderData, DateRangeFilter, ServiceResponse } from '../types';
import { orderService } from '../services/firebaseService';

export const useOrders = (userId?: string) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Cargar pedidos del usuario
  const loadUserOrders = async (limitToLastMonth: boolean = true) => {
    if (!userId) return;
    
    setLoading(true);
    setError(null);
    
    const response = await orderService.getUserOrders(userId, limitToLastMonth);
    
    if (response.success && response.data) {
      setOrders(response.data);
    } else {
      setError(response.error || 'Error al cargar pedidos');
    }
    
    setLoading(false);
  };

  // Cargar pedidos por rango de fechas
  const loadOrdersByDateRange = async (dateRange: DateRangeFilter) => {
    if (!userId) return;
    
    setLoading(true);
    setError(null);
    
    const response = await orderService.getUserOrdersByDateRange(userId, dateRange);
    
    if (response.success && response.data) {
      setOrders(response.data);
    } else {
      setError(response.error || 'Error al filtrar pedidos');
    }
    
    setLoading(false);
  };

  // Crear nuevo pedido
  const createOrder = async (orderData: CreateOrderData): Promise<ServiceResponse<string>> => {
    const response = await orderService.createOrder(orderData);
    
    // No recargar automáticamente para evitar loops
    
    return response;
  };

  // Eliminar pedido
  const deleteOrder = async (orderId: string): Promise<ServiceResponse<void>> => {
    const response = await orderService.deleteOrder(orderId);
    
    if (response.success) {
      setOrders(orders.filter(order => order.id !== orderId));
    }
    
    return response;
  };

  // Actualizar estado de pedido
  const updateOrderStatus = async (orderId: string, status: 'pendiente' | 'en_proceso' | 'completado' | 'cancelado'): Promise<ServiceResponse<void>> => {
    const response = await orderService.updateOrderStatus(orderId, status);
    
    // Actualizar localmente sin recargar
    if (response.success) {
      setOrders(prevOrders => 
        prevOrders.map(order =>
          order.id === orderId 
            ? { ...order, status, updatedAt: new Date() }
            : order
        )
      );
    }
    
    return response;
  };

  // Cargar pedidos al montar el hook
  useEffect(() => {
    if (userId) {
      loadUserOrders();
    }
    // Evitar dependencias que causen loops
  }, [userId]);

  return {
    orders,
    loading,
    error,
    loadUserOrders,
    loadOrdersByDateRange,
    createOrder,
    deleteOrder,
    updateOrderStatus
  };
};

export default useOrders;