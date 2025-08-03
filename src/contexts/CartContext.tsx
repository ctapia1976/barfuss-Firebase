import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartContextType, CartItem, Product } from '../types';
import { useAuth } from './AuthContext';

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart debe ser usado dentro de CartProvider');
  }
  return context;
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const { user } = useAuth();

  // Solo cargar del localStorage una vez
  useEffect(() => {
    if (isInitialized) return;
    
    try {
      const savedCart = localStorage.getItem('barfuss_cart');
      if (savedCart) {
        try {
          const parsedCart = JSON.parse(savedCart);
          if (Array.isArray(parsedCart)) {
            setItems(parsedCart);
          }
        } catch (error) {
          console.error('Error parsing saved cart:', error);
          localStorage.removeItem('barfuss_cart');
          setItems([]);
        }
      }
    } catch (error) {
      console.error('Error loading cart from localStorage:', error);
      setItems([]);
    } finally {
      setIsInitialized(true);
    }
  }, [isInitialized]);

  // Solo guardar cuando los items cambien (no en cada render)
  useEffect(() => {
    if (!isInitialized) return;
    
    try {
      if (items.length > 0) {
        localStorage.setItem('barfuss_cart', JSON.stringify(items));
      } else {
        localStorage.removeItem('barfuss_cart');
      }
    } catch (error) {
      console.error('Error saving cart to localStorage:', error);
    }
  }, [items, isInitialized]);

  const addItem = (product: Product, quantity: number) => {
    if (!product || !product.id || quantity <= 0) {
      console.error('Invalid product or quantity for addItem');
      return;
    }

    setItems(prevItems => {
      const existingItem = prevItems.find(item => item.productId === product.id);
      
      if (existingItem) {
        return prevItems.map(item =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        return [...prevItems, { productId: product.id, product, quantity }];
      }
    });
  };

  const removeItem = (productId: string) => {
    if (!productId) return;
    setItems(prevItems => prevItems.filter(item => item.productId !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (!productId) return;
    
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }

    setItems(prevItems =>
      prevItems.map(item =>
        item.productId === productId
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
    try {
      localStorage.removeItem('barfuss_cart');
    } catch (error) {
      console.error('Error clearing cart from localStorage:', error);
    }
  };
  
  // Verificar si el usuario puede usar precios promocionales
  const canUsePromotionalPrice = user?.codigoVeterinario?.trim() !== '';

  const totalAmount = items.reduce((total, item) => {
    try {
      if (!item.product || typeof item.quantity !== 'number') return total;
      const price = canUsePromotionalPrice ? item.product.preciopromocional : item.product.precionormal;
      return total + (price * item.quantity);
    } catch (error) {
      console.error('Error calculating item total:', error);
      return total;
    }
  }, 0);

  const totalItems = items.reduce((total, item) => {
    try {
      return total + (item.quantity || 0);
    } catch (error) {
      console.error('Error calculating total items:', error);
      return total;
    }
  }, 0);

  // Memorizar el value del context
  const value = React.useMemo(() => ({
    items,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    totalAmount,
    totalItems
  }), [items, totalAmount, totalItems]);

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};