import React, { useState } from 'react';
import { ShoppingCart, Plus, Minus } from 'lucide-react';
import { useProducts } from '../hooks/useProducts';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';

const Products: React.FC = () => {
  const { addItem } = useCart();
  const { products, loading, error } = useProducts();
  const [quantities, setQuantities] = useState<{ [key: string]: number }>({});
  const { user } = useAuth();

  // ✅ Función para obtener la ruta correcta de la imagen
  const getImageSrc = (imagePath: string): string => {
    // Si no hay imagen o está vacía, usar imagen por defecto
    if (!imagePath || imagePath.trim() === '') {
      return 'https://tapiajump.com/barfuss_api/img/product_default.jpg';
    }
    
    // Si la imagen ya tiene URL completa, retornarla tal cual
    if (imagePath.startsWith('http')) {
      return imagePath;
    }
    
    // Si es solo el nombre del archivo, concatenar con la ruta base
    const fileName = imagePath.startsWith('/') ? imagePath.substring(1) : imagePath;
    return `https://tapiajump.com/barfuss_api/img/${fileName}`;
  };

  const updateQuantity = (productId: string, quantity: number) => {
    setQuantities(prev => ({
      ...prev,
      [productId]: Math.max(1, quantity)
    }));
  };

  const handleAddToCart = (product: any) => {
    const quantity = quantities[product.id] || 1;
    addItem(product, quantity);
    setQuantities(prev => ({ ...prev, [product.id]: 1 }));
  };

  const canSeePromotionalPrice = user && user.codigoVeterinario && user.codigoVeterinario.trim() !== '';

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Error al cargar productos</h2>
            <p className="text-gray-600">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Productos</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <div key={product.id} className="bg-white rounded-lg shadow-md overflow-hidden">
              {/* ✅ Usar la ruta completa de la imagen */}
              <img
                src={getImageSrc(product.imagen)} 
                alt={product.name}
                className="w-full h-48 object-cover"
              />
              <div className="p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">{product.name}</h3>
                
                {canSeePromotionalPrice ? (
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <span className="text-sm text-gray-500 line-through">
                        ${product.precionormal.toFixed(2)}
                      </span>
                      <span className="text-lg font-bold text-green-600 ml-2">
                        ${product.preciopromocional.toFixed(2)}
                      </span>
                      <span className="bg-red-500 text-white px-2 py-1 rounded text-xs ml-2">Especial</span>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <span className="text-lg font-bold text-gray-900">
                        ${product.precionormal.toFixed(2)}
                      </span>
                    </div>
                  </div>
                )}
                
                {product.tamanio && product.tamanio.length > 0 && (
                  <div className="mb-3">
                    <p className="text-sm font-medium text-gray-700 mb-1">Tamaños:</p>
                    <div className="space-y-1">
                      {product.tamanio.map((size, index) => (
                        <div key={index} className="text-xs text-gray-600">
                          <span className="font-medium">{size.nombre}:</span> {size.dosis}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <button
                      onClick={() => updateQuantity(product.id, (quantities[product.id] || 1) - 1)}
                      className="p-1 rounded-md hover:bg-gray-200"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="mx-3 font-medium">
                      {quantities[product.id] || 1}
                    </span>
                    <button
                      onClick={() => updateQuantity(product.id, (quantities[product.id] || 1) + 1)}
                      className="p-1 rounded-md hover:bg-gray-200"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <button
                    onClick={() => handleAddToCart(product)}
                    className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors flex items-center"
                  >
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    Agregar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Products;
