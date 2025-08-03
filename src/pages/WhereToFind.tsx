import React from 'react';
import { MapPin, Clock, Phone } from 'lucide-react';

const WhereToFind: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Dónde Encontrarnos
          </h1>
          <p className="text-xl text-gray-600">
            Disponible a nivel nacional y con servicio a domicilio
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Supermaxi */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="h-48 bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center">
              <h2 className="text-3xl font-bold text-white">Supermaxi</h2>
            </div>
            <div className="p-6">
              <div className="flex items-center mb-4">
                <MapPin className="w-6 h-6 text-green-600 mr-2" />
                <span className="text-lg font-semibold text-gray-900">
                  Disponible a nivel nacional
                </span>
              </div>
              <p className="text-gray-600 mb-4">
                Encuentra nuestros productos Barfuss en todas las sucursales de Supermaxi 
                a lo largo del Ecuador. Busca nuestro alimento natural en la sección de 
                productos para mascotas.
              </p>
              <div className="bg-green-50 border border-green-200 rounded-md p-4">
                <p className="text-green-800 text-sm">
                  ✓ Alimento Super Premium BARF<br/>
                  ✓ Certificado por Agrocalidad<br/>
                  ✓ Disponibilidad garantizada
                </p>
              </div>
            </div>
          </div>

          {/* Megamaxi */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="h-48 bg-gradient-to-r from-red-500 to-red-600 flex items-center justify-center">
              <h2 className="text-3xl font-bold text-white">Megamaxi</h2>
            </div>
            <div className="p-6">
              <div className="flex items-center mb-4">
                <MapPin className="w-6 h-6 text-green-600 mr-2" />
                <span className="text-lg font-semibold text-gray-900">
                  En todas las ubicaciones
                </span>
              </div>
              <p className="text-gray-600 mb-4">
                También disponible en Megamaxi, donde podrás encontrar la mejor 
                selección de productos para tu mascota, incluyendo nuestro alimento 
                natural Barfuss.
              </p>
              <div className="bg-green-50 border border-green-200 rounded-md p-4">
                <p className="text-green-800 text-sm">
                  ✓ Primera planta BARF de Ecuador<br/>
                  ✓ Buenas Prácticas de Manufactura<br/>
                  ✓ Calidad premium garantizada
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Servicio a Domicilio */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Phone className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Servicio a Domicilio
            </h2>
            <p className="text-xl text-gray-600">
              Recibe tu pedido directamente en casa
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="text-center">
              <div className="flex items-center justify-center mb-4">
                <MapPin className="w-8 h-8 text-green-600 mr-2" />
                <h3 className="text-xl font-semibold text-gray-900">Cobertura</h3>
              </div>
              <p className="text-gray-600">
                Servicio disponible en <strong>Guayaquil</strong> y sus alrededores. 
                Entregamos directamente en tu domicilio para tu comodidad.
              </p>
            </div>

            <div className="text-center">
              <div className="flex items-center justify-center mb-4">
                <Clock className="w-8 h-8 text-green-600 mr-2" />
                <h3 className="text-xl font-semibold text-gray-900">Horarios</h3>
              </div>
              <p className="text-gray-600">
                <strong>Sábados y domingos</strong><br/>
                Horario de entrega flexible según disponibilidad
              </p>
            </div>
          </div>

          <div className="text-center mt-8">
            <a
              href="https://wa.me/593997961476?text=Hola%20Barfuss%20👋,%20quiero%20información%20sobre%20el%20servicio%20a%20domicilio"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center bg-green-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-green-700 transition-colors"
            >
              <Phone className="w-6 h-6 mr-2" />
              Contactar por WhatsApp
            </a>
            <p className="text-sm text-gray-500 mt-2">
              +593 99 796 1476
            </p>
          </div>
        </div>

        {/* Mapa/Información adicional */}
        <div className="bg-green-600 text-white rounded-lg p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">
            ¿No encuentras Barfuss en tu tienda local?
          </h2>
          <p className="text-green-100 mb-6">
            Contáctanos y te ayudaremos a encontrar el punto de venta más cercano 
            o coordinaremos la entrega a domicilio si estás en nuestra zona de cobertura.
          </p>
          <div className="space-y-4 sm:space-y-0 sm:space-x-4 sm:flex sm:justify-center">
            <a
              href="https://wa.me/593997961476"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block bg-white text-green-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              WhatsApp: +593 99 796 1476
            </a>
            <a
              href="/productos"
              className="inline-block border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-green-600 transition-colors"
            >
              Ver Productos
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WhereToFind;