// ==========================================
// HOOK PARA GESTIÓN DE PRODUCTOS
// ==========================================

import { useState, useEffect } from 'react';
import { Product, CreateProductData, UpdateProductData, ServiceResponse } from '../types';
import { productService } from '../services/firebaseService';

// Global flag para evitar múltiples cargas simultáneas
let globalLoadAttempted = false;
let globalProducts: Product[] = [];
let globalError: string | null = null;

export const useProducts = () => {
  const [products, setProducts] = useState<Product[]>(globalProducts);
  const [loading, setLoading] = useState(!globalLoadAttempted);
  const [error, setError] = useState<string | null>(globalError);

  // Cargar todos los productos
  const loadProducts = async () => {
    if (globalLoadAttempted) {
      // Si ya se intentó cargar, usar los datos globales
      setProducts(globalProducts);
      setError(globalError);
      setLoading(false);
      return;
    }
    
    globalLoadAttempted = true;
    setLoading(true);
    setError(null);
    
    try {
      const response = await productService.getAllProducts();
      
      if (response.success && response.data) {
        globalProducts = response.data;
        setProducts(globalProducts);
        globalError = null;
      } else {
        globalError = response.error || 'Error al cargar productos';
        setError(globalError);
      }
    } catch (error) {
      globalError = 'Error de conexión al cargar productos';
      setError(globalError);
    } finally {
      setLoading(false);
    }
  };

  // Crear nuevo producto
  const createProduct = async (productData: CreateProductData): Promise<ServiceResponse<string>> => {
    const response = await productService.createProduct(productData);
    
    if (response.success) {
      // Recargar productos después de crear
      globalLoadAttempted = false;
      globalProducts = [];
      await loadProducts();
    }
    
    return response;
  };

  // Actualizar producto existente
  const updateProduct = async (productId: string, productData: UpdateProductData): Promise<ServiceResponse<void>> => {
    const response = await productService.updateProduct(productId, productData);
    
    if (response.success) {
      // Recargar productos después de actualizar
      globalLoadAttempted = false;
      globalProducts = [];
      await loadProducts();
    }
    
    return response;
  };

  // Eliminar producto
  const deleteProduct = async (productId: string): Promise<ServiceResponse<void>> => {
    const response = await productService.deleteProduct(productId);
    
    if (response.success) {
      // Recargar productos después de eliminar
      globalLoadAttempted = false;
      globalProducts = [];
      await loadProducts();
    }
    
    return response;
  };

  // Obtener producto por ID
  const getProductById = async (productId: string): Promise<ServiceResponse<Product | null>> => {
    return await productService.getProductById(productId);
  };

  // Solo cargar productos una vez
  useEffect(() => {
    if (!globalLoadAttempted) {
      loadProducts();
    }
  }, []); // Sin dependencias para evitar loops

  return {
    products,
    loading,
    error,
    loadProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    getProductById
  };
};

export default useProducts;