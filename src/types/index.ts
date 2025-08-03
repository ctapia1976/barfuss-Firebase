// ==========================================
// DEFINICIONES DE TIPOS
// ==========================================
// Este archivo SOLO contiene definiciones de tipos e interfaces.
// NO debe contener código ejecutable ni implementaciones.

import { Timestamp } from 'firebase/firestore';

// ==========================================
// TIPOS DE USUARIO
// ==========================================

export type UserRole = 'esadministrador' | 'esveterinario' | 'escliente' | 'esasesor';

export interface User {
  id: string;
  uid: string;
  email: string;
  nombreCompleto?: string;
  cedula?: string;
  telefono?: string;
  direccion?: string;
  codigoVeterinario?: string;
  asesorAsignado?: string;
  nombreAsesorAsignado?: string;
  codigoAsesor?: string;
  displayName?: string;
  photoURL?: string;
  
  // Roles (solo uno puede ser true a la vez)
  esadministrador?: boolean;
  esveterinario?: boolean;
  escliente?: boolean;
  esasesor?: boolean;
  
  // Estados y configuraciones
  estadoAprobacion?: 'pendiente' | 'aprobado' | 'rechazado';
  primerLogin?: boolean;
  
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserData {
  email: string;
  nombre: string;
  cedula?: string;
  telefono?: string;
  direccion?: string;
  codigoVeterinario?: string;
  asesorAsignado?: string;
  nombreAsesorAsignado?: string;
  codigoAsesor?: string;
  displayName?: string;
  photoURL?: string;
  esadministrador?: boolean;
  esveterinario?: boolean;
  escliente?: boolean;
  esasesor?: boolean;
  estadoAprobacion?: 'pendiente' | 'aprobado' | 'rechazado';
  primerLogin?: boolean;
}

export interface UpdateUserProfileData {
  nombre?: string;
  cedula?: string;
  telefono?: string;
  direccion?: string;
  codigoVeterinario?: string;
  asesorAsignado?: string;
  nombreAsesorAsignado?: string;
  codigoAsesor?: string;
  primerLogin?: boolean;
}

export interface UpdateUserRoleData {
  esadministrador?: boolean;
  esveterinario?: boolean;
  escliente?: boolean;
  esasesor?: boolean;
  estadoAprobacion?: 'pendiente' | 'aprobado' | 'rechazado';
}

// ==========================================
// TIPOS DE PRODUCTO
// ==========================================

export interface Product {
  id: string;
  name: string;
  description: string;
  categoria?: string;
  precionormal: number;
  preciopromocional: number;
  comision: number;
  image: string;
  tamanio?: ProductSize[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateProductData {
  name: string;
  description: string;
  categoria?: string;
  precionormal: number;
  preciopromocional: number;
  comision: number;
  image: string;
  tamanio?: ProductSize[];
}

export interface UpdateProductData {
  name?: string;
  description?: string;
  categoria?: string;
  precionormal?: number;
  preciopromocional?: number;
  comision?: number;
  image?: string;
  tamanio?: ProductSize[];
}

// Tamaños de productos
export interface ProductSize {
  nombre: string;
  dosis: string;
}

// ==========================================
// TIPOS DE PEDIDO
// ==========================================

export type OrderStatus = 'pendiente' | 'en_proceso' | 'completado' | 'cancelado';

export interface OrderItem {
  productId: string;
  nombre: string;
  precioUnitario: number;
  cantidad: number;
}

export interface Order {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  userPhone: string;
  userAddress?: string;
  codigoVeterinario?: string;
  items: OrderItem[];
  totalAmount: number;
  totalItems: number;
  status: OrderStatus;
  whatsappMessage?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateOrderData {
  userId: string;
  userEmail: string;
  userName: string;
  userPhone: string;
  userAddress?: string;
  codigoVeterinario?: string;
  items: OrderItem[];
  totalAmount: number;
  totalItems: number;
  whatsappMessage?: string;
}

// ==========================================
// TIPOS DE UTILIDADES
// ==========================================

export interface DateRangeFilter {
  startDate: Date;
  endDate: Date;
}

export interface ServiceResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// Contexto de autenticación
export interface AuthContextType {
  user: User | null;
  loading: boolean;
  setUser: (user: User | null) => void;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  register: (email: string, password: string, isVeterinarian?: boolean) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}

// Contexto del carrito
export interface CartItem {
  productId: string;
  product: Product;
  quantity: number;
}

export interface CartContextType {
  items: CartItem[];
  addItem: (product: Product, quantity: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  totalAmount: number;
  totalItems: number;
}

// ==========================================
// FUNCIÓN UTILITARIA PARA TIMESTAMPS
// ==========================================

/**
 * Convierte un Timestamp de Firestore a Date de JavaScript
 */
export function convertTimestamp(timestamp: any): Date {
  if (!timestamp) return new Date();
  if (timestamp.toDate) return timestamp.toDate();
  if (timestamp.seconds) return new Date(timestamp.seconds * 1000);
  if (timestamp instanceof Date) return timestamp;
  return new Date(timestamp);
}