import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp,
  addDoc,
  limit
} from 'firebase/firestore';
import { db } from './config';
import { User, Order, CartItem, Product } from '../types';

// Colección de usuarios
export const USERS_COLLECTION = 'usuarios';
export const ORDERS_COLLECTION = 'pedidos';
export const PRODUCTS_COLLECTION = 'productos';

// Actualizar perfil de usuario
export const updateUserProfile = async (uid: string, profileData: {
  nombreCompleto?: string;
  cedula?: string;
  telefono?: string;
  direccion?: string;
  codigoAsesor?: string;
  codigoVeterinario?: string;
}) => {
  const userRef = doc(db, USERS_COLLECTION, uid);
  await updateDoc(userRef, {
    ...profileData,
    updatedAt: Timestamp.now()
  });
};

// Crear o actualizar usuario
export const createUserDocument = async (uid: string, userData: Partial<User>) => {
  const userRef = doc(db, USERS_COLLECTION, uid);
  await setDoc(userRef, {
    ...userData,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now()
  }, { merge: true });
};

// Obtener usuario por ID
export const getUserById = async (uid: string): Promise<User | null> => {
  const userRef = doc(db, USERS_COLLECTION, uid);
  const userSnap = await getDoc(userRef);
  
  if (userSnap.exists()) {
    return { uid, ...userSnap.data() } as User;
  }
  return null;
};

// Obtener todos los usuarios (solo para administradores)
export const getAllUsers = async (): Promise<User[]> => {
  const usersRef = collection(db, USERS_COLLECTION);
  const querySnapshot = await getDocs(usersRef);
  
  return querySnapshot.docs.map(doc => ({
    uid: doc.id,
    ...doc.data()
  })) as User[];
};

// Actualizar rol de usuario
export const updateUserRole = async (uid: string, roles: {
  escliente?: boolean;
  esveterinario?: boolean;
  esadministrador?: boolean;
}) => {
  const userRef = doc(db, USERS_COLLECTION, uid);
  await updateDoc(userRef, {
    ...roles,
    updatedAt: Timestamp.now()
  });
};

// Obtener usuarios por rol
export const getUsersByRole = async (role: 'escliente' | 'esveterinario' | 'esadministrador'): Promise<User[]> => {
  const usersRef = collection(db, USERS_COLLECTION);
  const q = query(usersRef, where(role, '==', true));
  const querySnapshot = await getDocs(q);
  
  return querySnapshot.docs.map(doc => ({
    uid: doc.id,
    ...doc.data()
  })) as User[];
};

// === FUNCIONES DE PEDIDOS ===

export const ORDERS_COLLECTION = 'pedidos';

// Crear un nuevo pedido
export const createOrder = async (orderData: {
  userId: string;
  userEmail: string;
  userName?: string;
  userPhone?: string;
  items: CartItem[];
  totalAmount: number;
  totalItems: number;
  whatsappMessage: string;
}): Promise<string> => {
  const ordersRef = collection(db, ORDERS_COLLECTION);
  const docRef = await addDoc(ordersRef, {
    ...orderData,
    status: 'pendiente',
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now()
  });
  return docRef.id;
};

// Obtener pedidos de un usuario (último mes)
export const getUserOrders = async (userId: string, limitToLastMonth: boolean = true): Promise<Order[]> => {
  const ordersRef = collection(db, ORDERS_COLLECTION);
  
  // Simplified query to avoid composite index requirement
  const q = query(
    ordersRef,
    where('userId', '==', userId)
  );
  
  const querySnapshot = await getDocs(q);
  
  let orders = querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt.toDate(),
    updatedAt: doc.data().updatedAt.toDate()
  })) as Order[];
  
  // Filter by date range in memory if needed
  if (limitToLastMonth) {
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
    orders = orders.filter(order => order.createdAt >= oneMonthAgo);
  }
  
  // Sort by createdAt in descending order in memory
  orders.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  
  return orders;
};

// Obtener pedidos por rango de fechas
export const getUserOrdersByDateRange = async (
  userId: string, 
  startDate: Date, 
  endDate: Date
): Promise<Order[]> => {
  const ordersRef = collection(db, ORDERS_COLLECTION);
  
  // Simplified query to avoid composite index requirement
  const q = query(
    ordersRef,
    where('userId', '==', userId)
  );
  
  const querySnapshot = await getDocs(q);
  
  let orders = querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt.toDate(),
    updatedAt: doc.data().updatedAt.toDate()
  })) as Order[];
  
  // Filter by date range in memory
  orders = orders.filter(order => 
    order.createdAt >= startDate && order.createdAt <= endDate
  );
  
  // Sort by createdAt in descending order in memory
  orders.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  
  return orders;
};

// Eliminar pedido (solo pendientes)
export const deleteOrder = async (orderId: string): Promise<void> => {
  const orderRef = doc(db, ORDERS_COLLECTION, orderId);
  await deleteDoc(orderRef);
};

// Actualizar estado de pedido
export const updateOrderStatus = async (
  orderId: string, 
  status: 'pendiente' | 'en_proceso' | 'completado' | 'cancelado'
): Promise<void> => {
  const orderRef = doc(db, ORDERS_COLLECTION, orderId);
  await updateDoc(orderRef, {
    status,
    updatedAt: Timestamp.now()
  });
};

// === FUNCIONES DE PRODUCTOS ===

export const PRODUCTS_COLLECTION = 'productos';

// Crear producto
export const createProduct = async (productData: {
  name: string;
  description: string;
  image: string;
  precionormal: number;
  preciopromocional: number;
  tamanio: Array<{ nombre: string; dosis: string }>;
}): Promise<string> => {
  const productsRef = collection(db, PRODUCTS_COLLECTION);
  const docRef = await addDoc(productsRef, {
    ...productData,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now()
  });
  return docRef.id;
};

// Obtener todos los productos
export const getAllProducts = async (): Promise<Product[]> => {
  const productsRef = collection(db, PRODUCTS_COLLECTION);
  const q = query(productsRef, orderBy('createdAt', 'desc'));
  const querySnapshot = await getDocs(q);
  
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as Product[];
};

// Actualizar producto
export const updateProduct = async (productId: string, productData: {
  name: string;
  description: string;
  image: string;
  precionormal: number;
  preciopromocional: number;
  tamanio: Array<{ nombre: string; dosis: string }>;
}): Promise<void> => {
  const productRef = doc(db, PRODUCTS_COLLECTION, productId);
  await updateDoc(productRef, {
    ...productData,
    updatedAt: Timestamp.now()
  });
};

// Eliminar producto
export const deleteProduct = async (productId: string): Promise<void> => {
  const productRef = doc(db, PRODUCTS_COLLECTION, productId);
  await deleteDoc(productRef);
};