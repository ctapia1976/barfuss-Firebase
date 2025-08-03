import React from 'react';
import { Phone, MapPin, Clock } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-green-800 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                <span className="text-green-800 font-bold text-lg">B</span>
              </div>
              <span className="text-2xl font-bold">Barfuss</span>
            </div>
            <p className="text-green-100 mb-4">
              La marca líder de BARF del Ecuador. Alimentación natural y balanceada para una vida sana y feliz.
            </p>
            <p className="text-green-100 text-sm">
              Primera planta BARF de Ecuador • Certificado por Agrocalidad
            </p>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Contacto</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <Phone className="w-5 h-5 text-green-300" />
                <span className="text-green-100">+593 99 796 1476</span>
              </div>
              <div className="flex items-center space-x-3">
                <MapPin className="w-5 h-5 text-green-300" />
                <span className="text-green-100">Disponible en Supermaxi y Megamaxi</span>
              </div>
              <div className="flex items-center space-x-3">
                <Clock className="w-5 h-5 text-green-300" />
                <span className="text-green-100">Servicio a domicilio: Sábados y domingos en Guayaquil</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Beneficios</h3>
            <ul className="space-y-2 text-green-100">
              <li>• Mejora la digestión</li>
              <li>• Fortalece el sistema inmunológico</li>
              <li>• Cuida la salud dental</li>
              <li>• Alimento Super Premium</li>
              <li>• Buenas Prácticas de Manufactura</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-green-700 mt-8 pt-8 text-center">
          <p className="text-green-100">
            © 2024 Barfuss Ecuador. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;