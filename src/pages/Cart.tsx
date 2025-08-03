import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, AlertCircle } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { orderService } from '../services/firebaseService';
import { OrderItem } from '../types';

const Cart: React.FC = () => {
  const { items, updateQuantity, removeItem, totalAmount, totalItems, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showVeterinarianCodeError, setShowVeterinarianCodeError] = React.useState(false);
  
  // Verificar si el usuario puede usar precios promocionales
  const canUsePromotionalPrice = user && user.codigoVeterinario && user.codigoVeterinario.trim() !== '';

  const handleCheckout = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (items.length === 0) {
      return;
    }

    // Validar que el cliente tenga código de veterinario
    if (user.escliente && (!user.codigoVeterinario || user.codigoVeterinario.trim() === '')) {
      setShowVeterinarianCodeError(true);
      return;
    }

    try {
      // Generar mensaje para WhatsApp
      const itemsText = items.map(item => 
        `${item.quantity} unidades de ${item.product.name} ($${(canUsePromotionalPrice ? item.product.preciopromocional : item.product.precionormal).toFixed(2)} c/u)`
      ).join(', ');
      const message = `Hola Barfuss 👋, soy ${user.email}, quiero pedir: ${itemsText}. Total: $${totalAmount.toFixed(2)}.`;

      // Convertir CartItems a OrderItems optimizados
      const optimizedItems: OrderItem[] = items.map(item => ({
        productId: item.productId,
        nombre: item.product.name,
        precioUnitario: canUsePromotionalPrice ? item.product.preciopromocional : item.product.precionormal,
        cantidad: item.quantity
      }));

      // Registrar pedido en la base de datos
      const response = await orderService.createOrder({
        userId: user.uid,
        userEmail: user.email,
        userName: user.nombreCompleto || user.displayName || '',
        userPhone: user.telefono || '',
        codigoVeterinario: user.codigoVeterinario || '',
        items: optimizedItems,
        totalAmount: totalAmount,
        totalItems: totalItems,
        whatsappMessage: message
      });

      if (!response.success) {
        console.error('Error al crear el pedido:', response.error);
        // Continuar con WhatsApp aunque falle el registro
      }

      const whatsappUrl = `https://wa.me/593997961476?text=${encodeURIComponent(message)}`;
      
      // Limpiar carrito después de hacer el pedido
      clearCart();
      
      // Abrir WhatsApp
      window.open(whatsappUrl, '_blank');
    } catch (error) {
      console.error('Error al crear el pedido:', error);
      // Aún así permitir que continúe con WhatsApp
      const itemsText = items.map(item => 
        `${item.quantity} unidades de ${item.product.name} ($${(canUsePromotionalPrice ? item.product.preciopromocional : item.product.precionormal).toFixed(2)} c/u)`
      ).join(', ');
      
      const message = `Hola Barfuss 👋, soy ${user.email}, quiero pedir: ${itemsText}. Total: $${totalAmount.toFixed(2)}.`;
      const whatsappUrl = `https://wa.me/593997961476?text=${encodeURIComponent(message)}`;
      
      clearCart();
      window.open(whatsappUrl, '_blank');
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-16">
            <ShoppingBag className="w-24 h-24 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Tu carrito está vacío
            </h2>
            <p className="text-gray-600 mb-8">
              Agrega algunos productos para comenzar tu pedido
            </p>
            <Link
              to="/productos"
              className="inline-flex items-center bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
            >
              Ver Productos
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">
            Carrito de Compras ({totalItems} {totalItems === 1 ? 'producto' : 'productos'})
          </h1>

          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.productId} className="flex items-center justify-between border-b border-gray-200 pb-4">
                <div className="flex items-center space-x-4">
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-16 h-16 object-cover rounded-lg"
                  />
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {item.product.name}
                    </h3>
                    {canUsePromotionalPrice ? (
                      <div>
                        <p className="text-green-600 font-semibold">
                          ${item.product.preciopromocional.toFixed(2)} c/u
                        </p>
                        <p className="text-sm text-gray-500 line-through">
                          ${item.product.precionormal.toFixed(2)}
                        </p>
                      </div>
                    ) : (
                      <p className="text-gray-900 font-semibold">
                        ${item.product.precionormal.toFixed(2)} c/u
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      className="p-1 rounded-full bg-gray-200 hover:bg-gray-300 transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-8 text-center font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      className="p-1 rounded-full bg-gray-200 hover:bg-gray-300 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="font-semibold text-gray-900">
                      ${((canUsePromotionalPrice ? item.product.preciopromocional : item.product.precionormal) * item.quantity).toFixed(2)}
                    </p>
                  </div>

                  <button
                    onClick={() => removeItem(item.productId)}
                    className="p-2 text-red-500 hover:text-red-700 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {showVeterinarianCodeError && (
            <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start">
                <AlertCircle className="w-6 h-6 text-yellow-600 mt-1 mr-3 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-semibold text-yellow-800 mb-2">
                    Código de Veterinario Requerido
                  </h3>
                  {canUsePromotionalPrice ? (
                    <p className="text-yellow-700 mb-4">
                      Para continuar con tu pedido con precios especiales, necesitas tener asignado un código de veterinario. 
                      Este código es proporcionado por tu veterinario de confianza.
                    </p>
                  ) : (
                    <p className="text-yellow-700 mb-4">
                      Para acceder a precios especiales, necesitas tener asignado un código de veterinario. 
                      Puedes continuar con el pedido a precio normal o agregar tu código de veterinario.
                    </p>
                  )}
                  <div className="flex gap-3">
                    <Link
                      to="/perfil"
                      className="bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 transition-colors font-medium"
                    >
                      {canUsePromotionalPrice ? 'Verificar Código' : 'Ingresar Código para Descuentos'}
                    </Link>
                    <button
                      onClick={() => setShowVeterinarianCodeError(false)}
                      className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition-colors"
                    >
                      Cerrar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="mt-8 border-t border-gray-200 pt-6">
            <div className="flex justify-between items-center mb-6">
              <span className="text-xl font-bold text-gray-900">Total:</span>
              <span className="text-2xl font-bold text-green-600">
                ${totalAmount.toFixed(2)}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/productos"
                className="flex-1 bg-gray-200 text-gray-800 py-3 px-6 rounded-lg text-center hover:bg-gray-300 transition-colors"
              >
                Seguir Comprando
              </Link>
              
              <button
                onClick={handleCheckout}
                className="flex-1 bg-green-600 text-white py-3 px-6 rounded-lg hover:bg-green-700 transition-colors font-semibold"
              >
                {user ? 'Hacer Pedido por WhatsApp' : 'Iniciar Sesión para Pedir'}
              </button>
            </div>

            {!user && (
              <p className="text-sm text-gray-600 text-center mt-4">
                Necesitas iniciar sesión para realizar tu pedido por WhatsApp
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;