// ==========================================
// SERVICIO CENTRALIZADO DE API PHP
// ==========================================
// Este archivo contiene TODA la lógica de acceso a la API PHP en MySQL.
// Migrado desde Firestore para usar endpoints PHP en A2Hosting.

import { 
  User, 
  Product, 
  Order, 
  CreateUserData,
  UpdateUserProfileData,
  UpdateUserRoleData,
  CreateProductData,
  UpdateProductData,
  CreateOrderData,
  UserRole,
  DateRangeFilter,
  ServiceResponse,
  OrderStatus
} from '../types';

// ==========================================
// CONFIGURACIÓN DE API
// ==========================================

const API_BASE = "https://tapiajump.com/barfuss_api";
const USE_MOCK_DATA = true; // Temporalmente usar mock para evitar loops

// Función helper para llamadas a la API
let mockDataCache: { [key: string]: any } = {};

async function callApi(endpoint: string, payload: any): Promise<any> {
  // console.log(`[API] Calling ${API_BASE}/${endpoint} with payload:`, payload);
  
  // Fallback temporal para desarrollo
  if (USE_MOCK_DATA) {
    // console.log(`[API] Using mock data for ${endpoint}:${payload.action}`);
    const cacheKey = `${endpoint}_${payload.action}`;
    if (mockDataCache[cacheKey]) {
      // console.log(`[API] Returning cached mock data for ${cacheKey}`);
      return mockDataCache[cacheKey];
    }
    
    const result = { 
      success: true, 
      data: getMockData(endpoint, payload.action),
      error: null 
    };
    
    mockDataCache[cacheKey] = result;
    // console.log(`[API] Generated and cached mock data for ${cacheKey}`);
    return { 
      success: true, 
      data: getMockData(endpoint, payload.action),
      error: null 
    };
  }

  try {
    console.log(`[API] Making real API call to ${endpoint}`);
    const response = await fetch(`${API_BASE}/${endpoint}`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload),
    });

    console.log(`[API] Response status:`, response.status, response.statusText);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[API] HTTP Error ${response.status}:`, errorText);
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log(`[API] Successful response from ${endpoint}:`, data);
    return data;
  } catch (error) {
    console.error(`[API] Error calling ${endpoint}:`, error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Error de conexión con la API' 
    };
  }
}

// Datos mock temporales para desarrollo
function getMockData(endpoint: string, action: string): any {
  if (endpoint === 'products.php' && action === 'getAllProducts') {
    return [{
      id: 'mock-1',
      name: 'Alimento Natural BARF',
      description: 'Alimento Super Premium BARF para perros',
      precionormal: 3.08,
      preciopromocional: 2.50,
      comision: 0.25,
      imagen: 'https://tapiajump.com/barfuss_api/img/product_default.jpg',
      tamanio: [
        { nombre: 'Pequeño', dosis: '½ funda diaria' },
        { nombre: 'Mediano', dosis: '1 funda diaria' }
      ],
      createdAt: new Date(),
      updatedAt: new Date()
    }];
  }
  
  if (endpoint === 'users.php' && action === 'getUserById') {
    return null; // Usuario no encontrado, se creará
  }
  
  return [];
}
// Función para convertir fechas de string a Date
function convertDates(obj: any): any {
  if (!obj) return obj;
  
  if (Array.isArray(obj)) {
    return obj.map(item => convertDates(item));
  }
  
  if (typeof obj === 'object') {
    const converted = { ...obj };
    
    // Convertir campos de fecha comunes
    if (converted.createdAt) {
      if (typeof converted.createdAt === 'string') {
        converted.createdAt = new Date(converted.createdAt);
      } else if (converted.createdAt.seconds) {
        // Compatibilidad con Timestamp de Firestore
        converted.createdAt = new Date(converted.createdAt.seconds * 1000);
      }
    }
    if (converted.updatedAt) {
      if (typeof converted.updatedAt === 'string') {
        converted.updatedAt = new Date(converted.updatedAt);
      } else if (converted.updatedAt.seconds) {
        // Compatibilidad con Timestamp de Firestore
        converted.updatedAt = new Date(converted.updatedAt.seconds * 1000);
      }
    }
    
    // Recursivamente convertir objetos anidados
    Object.keys(converted).forEach(key => {
      if (typeof converted[key] === 'object' && converted[key] !== null) {
        converted[key] = convertDates(converted[key]);
      }
    });
    
    return converted;
  }
  
  return obj;
}

// ==========================================
// SERVICIOS DE USUARIO
// ==========================================

export const userService = {
  /**
   * Crear o actualizar documento de usuario
   */
  async createUser(uid: string, userData: CreateUserData): Promise<ServiceResponse<void>> {
    try {
      const response = await callApi('users.php', {
        action: 'createUser',
        uid,
        ...userData
      });
      
      return {
        success: response.success,
        error: response.error
      };
    } catch (error) {
      console.error('Error al crear usuario:', error);
      return { success: false, error: 'Error al crear usuario' };
    }
  },

  /**
   * Obtener usuario por ID
   */
  async getUserById(uid: string): Promise<ServiceResponse<User | null>> {
    try {
      const response = await callApi('users.php', {
        action: 'getUserById',
        uid
      });
      
      if (response.success) {
        const userData = response.data ? convertDates(response.data) : null;
        return { success: true, data: userData };
      }
      
      return { success: false, error: response.error };
    } catch (error) {
      console.error('Error al obtener usuario:', error);
      return { success: false, error: 'Error al obtener usuario' };
    }
  },

  /**
   * Actualizar perfil de usuario
   */
  async updateUserProfile(uid: string, profileData: UpdateUserProfileData): Promise<ServiceResponse<void>> {
    try {
      const response = await callApi('users.php', {
        action: 'updateUserProfile',
        uid,
        ...profileData
      });
      
      return {
        success: response.success,
        error: response.error
      };
    } catch (error) {
      console.error('Error al actualizar perfil:', error);
      return { success: false, error: 'Error al actualizar perfil' };
    }
  },

  /**
   * Obtener todos los usuarios (solo para administradores)
   */
  async getAllUsers(): Promise<ServiceResponse<User[]>> {
    try {
      const response = await callApi('users.php', {
        action: 'getAllUsers'
      });
      
      if (response.success) {
        const users = response.data ? convertDates(response.data) : [];
        return { success: true, data: users };
      }
      
      return { success: false, error: response.error };
    } catch (error) {
      console.error('Error al obtener usuarios:', error);
      return { success: false, error: 'Error al obtener usuarios' };
    }
  },

  /**
   * Actualizar rol de usuario
   */
  async updateUserRole(uid: string, roles: UpdateUserRoleData): Promise<ServiceResponse<void>> {
    try {
      const response = await callApi('users.php', {
        action: 'updateUserRole',
        uid,
        ...roles
      });
      
      return {
        success: response.success,
        error: response.error
      };
    } catch (error) {
      console.error('Error al actualizar rol:', error);
      return { success: false, error: 'Error al actualizar rol' };
    }
  },

  /**
   * Aprobar veterinario (cambiar estado a aprobado)
   */
  async approveVeterinarian(uid: string): Promise<ServiceResponse<void>> {
    try {
      const response = await callApi('users.php', {
        action: 'approveVeterinarian',
        uid
      });
      
      return {
        success: response.success,
        error: response.error
      };
    } catch (error) {
      console.error('Error al aprobar veterinario:', error);
      return { success: false, error: 'Error al aprobar veterinario' };
    }
  },

  /**
   * Obtener veterinarios pendientes de aprobación
   */
  async getPendingVeterinarians(): Promise<ServiceResponse<User[]>> {
    try {
      const response = await callApi('users.php', {
        action: 'getPendingVeterinarians'
      });
      
      if (response.success) {
        const users = response.data ? convertDates(response.data) : [];
        return { success: true, data: users };
      }
      
      return { success: false, error: response.error };
    } catch (error) {
      console.error('Error al obtener veterinarios pendientes:', error);
      return { success: false, error: 'Error al obtener veterinarios pendientes' };
    }
  },

  /**
   * Obtener usuarios por rol específico
   */
  async getUsersByRole(role: UserRole): Promise<ServiceResponse<User[]>> {
    try {
      const response = await callApi('users.php', {
        action: 'getUsersByRole',
        role
      });
      
      if (response.success) {
        const users = response.data ? convertDates(response.data) : [];
        return { success: true, data: users };
      }
      
      return { success: false, error: response.error };
    } catch (error) {
      console.error('Error al obtener usuarios por rol:', error);
      return { success: false, error: 'Error al obtener usuarios por rol' };
    }
  }
};

// ==========================================
// SERVICIOS DE PRODUCTO
// ==========================================

export const productService = {
  /**
   * Obtener todos los productos
   */
  async getAllProducts(): Promise<ServiceResponse<Product[]>> {
    try {
      const response = await callApi('products.php', {
        action: 'getAllProducts'
      });
      
      if (response.success) {
        const products = response.data ? convertDates(response.data) : [];
        return { success: true, data: products };
      }
      
      return { success: false, error: response.error };
    } catch (error) {
      console.error('Error al obtener productos:', error);
      return { success: false, error: 'Error al obtener productos' };
    }
  },

  /**
   * Crear nuevo producto
   */
  async createProduct(productData: CreateProductData): Promise<ServiceResponse<string>> {
    try {
      const response = await callApi('products.php', {
        action: 'createProduct',
        ...productData
      });
      
      if (response.success) {
        return { success: true, data: response.data };
      }
      
      return { success: false, error: response.error };
    } catch (error) {
      console.error('Error al crear producto:', error);
      return { success: false, error: 'Error al crear producto' };
    }
  },

  /**
   * Actualizar producto existente
   */
  async updateProduct(productId: string, productData: UpdateProductData): Promise<ServiceResponse<void>> {
    try {
      const response = await callApi('products.php', {
        action: 'updateProduct',
        productId,
        ...productData
      });
      
      return {
        success: response.success,
        error: response.error
      };
    } catch (error) {
      console.error('Error al actualizar producto:', error);
      return { success: false, error: 'Error al actualizar producto' };
    }
  },

  /**
   * Eliminar producto
   */
  async deleteProduct(productId: string): Promise<ServiceResponse<void>> {
    try {
      const response = await callApi('products.php', {
        action: 'deleteProduct',
        productId
      });
      
      return {
        success: response.success,
        error: response.error
      };
    } catch (error) {
      console.error('Error al eliminar producto:', error);
      return { success: false, error: 'Error al eliminar producto' };
    }
  },

  /**
   * Obtener producto por ID
   */
  async getProductById(productId: string): Promise<ServiceResponse<Product | null>> {
    try {
      const response = await callApi('products.php', {
        action: 'getProductById',
        productId
      });
      
      if (response.success) {
        const product = response.data ? convertDates(response.data) : null;
        return { success: true, data: product };
      }
      
      return { success: false, error: response.error };
    } catch (error) {
      console.error('Error al obtener producto:', error);
      return { success: false, error: 'Error al obtener producto' };
    }
  }
};

// ==========================================
// SERVICIOS DE PEDIDO
// ==========================================

export const orderService = {
  /**
   * Crear nuevo pedido
   */
  async createOrder(orderData: CreateOrderData): Promise<ServiceResponse<string>> {
    try {
      const response = await callApi('orders.php', {
        action: 'createOrder',
        ...orderData
      });
      
      if (response.success) {
        return { success: true, data: response.data };
      }
      
      return { success: false, error: response.error };
    } catch (error) {
      console.error('Error al crear pedido:', error);
      return { success: false, error: 'Error al crear pedido' };
    }
  },

  /**
   * Obtener pedidos de un usuario
   */
  async getUserOrders(userId: string, limitToLastMonth: boolean = true): Promise<ServiceResponse<Order[]>> {
    try {
      const response = await callApi('orders.php', {
        action: 'getUserOrders',
        userId,
        limitToLastMonth
      });
      
      if (response.success) {
        const orders = response.data ? convertDates(response.data) : [];
        return { success: true, data: orders };
      }
      
      return { success: false, error: response.error };
    } catch (error) {
      console.error('Error al obtener pedidos del usuario:', error);
      return { success: false, error: 'Error al obtener pedidos del usuario' };
    }
  },

  /**
   * Obtener pedidos por rango de fechas
   */
  async getUserOrdersByDateRange(userId: string, dateRange: DateRangeFilter): Promise<ServiceResponse<Order[]>> {
    try {
      const response = await callApi('orders.php', {
        action: 'getUserOrdersByDateRange',
        userId,
        startDate: dateRange.startDate.toISOString(),
        endDate: dateRange.endDate.toISOString()
      });
      
      if (response.success) {
        const orders = response.data ? convertDates(response.data) : [];
        return { success: true, data: orders };
      }
      
      return { success: false, error: response.error };
    } catch (error) {
      console.error('Error al filtrar pedidos por fecha:', error);
      return { success: false, error: 'Error al filtrar pedidos por fecha' };
    }
  },

  /**
   * Eliminar pedido (solo pendientes)
   */
  async deleteOrder(orderId: string): Promise<ServiceResponse<void>> {
    try {
      const response = await callApi('orders.php', {
        action: 'deleteOrder',
        orderId
      });
      
      return {
        success: response.success,
        error: response.error
      };
    } catch (error) {
      console.error('Error al eliminar pedido:', error);
      return { success: false, error: 'Error al eliminar pedido' };
    }
  },

  /**
   * Actualizar estado de pedido
   */
  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<ServiceResponse<void>> {
    try {
      const response = await callApi('orders.php', {
        action: 'updateOrderStatus',
        orderId,
        status
      });
      
      return {
        success: response.success,
        error: response.error
      };
    } catch (error) {
      console.error('Error al actualizar estado del pedido:', error);
      return { success: false, error: 'Error al actualizar estado del pedido' };
    }
  },

  /**
   * Obtener todos los pedidos (para administradores)
   */
  async getAllOrders(): Promise<ServiceResponse<Order[]>> {
    try {
      const response = await callApi('orders.php', {
        action: 'getAllOrders'
      });
      
      if (response.success) {
        const orders = response.data ? convertDates(response.data) : [];
        return { success: true, data: orders };
      }
      
      return { success: false, error: response.error };
    } catch (error) {
      console.error('Error al obtener todos los pedidos:', error);
      return { success: false, error: 'Error al obtener todos los pedidos' };
    }
  },

  /**
   * Obtener pedidos filtrados por estado
   */
  async getOrdersByStatus(status: OrderStatus): Promise<ServiceResponse<Order[]>> {
    try {
      const response = await callApi('orders.php', {
        action: 'getOrdersByStatus',
        status
      });
      
      if (response.success) {
        const orders = response.data ? convertDates(response.data) : [];
        return { success: true, data: orders };
      }
      
      return { success: false, error: response.error };
    } catch (error) {
      console.error('Error al obtener pedidos por estado:', error);
      return { success: false, error: 'Error al obtener pedidos por estado' };
    }
  }
};

// ==========================================
// SERVICIOS DE ESTADÍSTICAS
// ==========================================

export const statisticsService = {
  /**
   * Obtener estadísticas de productos vendidos por mes
   */
  async getProductsSoldByMonth(year: number, month: number): Promise<ServiceResponse<number>> {
    try {
      const response = await callApi('statistics.php', {
        action: 'getProductsSoldByMonth',
        year,
        month
      });
      
      if (response.success) {
        return { success: true, data: response.data || 0 };
      }
      
      return { success: false, error: response.error };
    } catch (error) {
      console.error('Error al obtener productos vendidos:', error);
      return { success: false, error: 'Error al obtener productos vendidos' };
    }
  },

  /**
   * Obtener cantidad de veterinarios registrados por mes
   */
  async getVeterinariansRegisteredByMonth(year: number, month: number): Promise<ServiceResponse<number>> {
    try {
      const response = await callApi('statistics.php', {
        action: 'getVeterinariansRegisteredByMonth',
        year,
        month
      });
      
      if (response.success) {
        return { success: true, data: response.data || 0 };
      }
      
      return { success: false, error: response.error };
    } catch (error) {
      console.error('Error al obtener veterinarios registrados:', error);
      return { success: false, error: 'Error al obtener veterinarios registrados' };
    }
  },

  /**
   * Obtener cantidad de clientes registrados por mes
   */
  async getClientsRegisteredByMonth(year: number, month: number): Promise<ServiceResponse<number>> {
    try {
      const response = await callApi('statistics.php', {
        action: 'getClientsRegisteredByMonth',
        year,
        month
      });
      
      if (response.success) {
        return { success: true, data: response.data || 0 };
      }
      
      return { success: false, error: response.error };
    } catch (error) {
      console.error('Error al obtener clientes registrados:', error);
      return { success: false, error: 'Error al obtener clientes registrados' };
    }
  },

  /**
   * Obtener todas las estadísticas de un mes específico
   */
  async getMonthlyStatistics(year: number, month: number): Promise<ServiceResponse<{
    productsSold: number;
    veterinariansRegistered: number;
    clientsRegistered: number;
  }>> {
    try {
      const response = await callApi('statistics.php', {
        action: 'getMonthlyStatistics',
        year,
        month
      });
      
      if (response.success) {
        return { success: true, data: response.data };
      }
      
      return { success: false, error: response.error };
    } catch (error) {
      console.error('Error al obtener estadísticas mensuales:', error);
      return { success: false, error: 'Error al obtener estadísticas mensuales' };
    }
  },

  /**
   * Obtener estadísticas de un veterinario específico
   */
  async getVeterinarianStatistics(veterinarianCode: string): Promise<ServiceResponse<{
    totalClients: number;
    totalProductsSold: number;
    totalCommission: number;
  }>> {
    try {
      const response = await callApi('statistics.php', {
        action: 'getVeterinarianStatistics',
        veterinarianCode
      });
      
      if (response.success) {
        return { success: true, data: response.data };
      }
      
      return { success: false, error: response.error };
    } catch (error) {
      console.error('Error al obtener estadísticas del veterinario:', error);
      return { success: false, error: 'Error al obtener estadísticas del veterinario' };
    }
  }
};

// ==========================================
// EXPORTAR TODOS LOS SERVICIOS
// ==========================================

export default {
  user: userService,
  product: productService,
  order: orderService,
  statistics: statisticsService
};