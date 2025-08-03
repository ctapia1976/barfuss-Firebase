import React, { useState, useEffect } from 'react';
import { User as UserIcon, Save, Phone, MapPin, CreditCard, Hash, Stethoscope, CheckCircle, XCircle, Search } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { userService } from '../services/firebaseService';
import { User } from '../types';

const UserProfile: React.FC = () => {
  const { user, setUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [codigoVeterinario, setCodigoVeterinario] = useState('');
  const [veterinarioEncontrado, setVeterinarioEncontrado] = useState<string | null>(null);
  const [validandoCodigo, setValidandoCodigo] = useState(false);
  const [errorCodigo, setErrorCodigo] = useState('');
  const [veterinariosCache, setVeterinariosCache] = useState<User[] | null>(null);
  
  const [formData, setFormData] = useState({
    nombreCompleto: '',
    cedula: '',
    telefono: '',
    direccion: '',
    codigoAsesor: '',
    codigoVeterinario: ''
  });

  useEffect(() => {
    if (user) {
      setFormData({
        nombreCompleto: user.nombreCompleto || '',
        cedula: user.cedula || '',
        telefono: user.telefono || '',
        direccion: user.direccion || '',
        codigoAsesor: user.codigoAsesor || '',
        codigoVeterinario: user.codigoVeterinario || ''
      });
      
      // Inicializar el código de veterinario si ya está guardado
      setCodigoVeterinario(user.codigoVeterinario || '');
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCodigoVeterinarioChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.slice(0, 10); // Cualquier carácter, máximo 10
    setCodigoVeterinario(value);
    setFormData(prev => ({
      ...prev,
      codigoVeterinario: value
    }));
    setVeterinarioEncontrado(null);
    setErrorCodigo('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      buscarVeterinario();
    }
  };

  const buscarVeterinario = async () => {
    if (!codigoVeterinario.trim()) {
      setErrorCodigo('Por favor ingresa un código');
      return;
    }

    setValidandoCodigo(true);
    setErrorCodigo('');
    setVeterinarioEncontrado(null);

    try {
      let veterinarios: User[];
      
      // Usar cache si está disponible, sino consultar
      if (veterinariosCache) {
        veterinarios = veterinariosCache;
      } else {
        const response = await userService.getUsersByRole('esveterinario');
        
        if (response.success && response.data) {
          veterinarios = response.data;
          setVeterinariosCache(veterinarios); // Cachear para próximas búsquedas
        } else {
          setErrorCodigo('Error al buscar veterinario');
          return;
        }
      }
        
      const veterinario = veterinarios.find(user => 
          user.codigoVeterinario && 
          user.codigoVeterinario.toString().trim() === codigoVeterinario.trim()
        );


      if (veterinario) {
        const nombreVeterinario = veterinario.nombreCompleto || veterinario.email || 'Veterinario encontrado';
        setVeterinarioEncontrado(nombreVeterinario);
      } else {
        setErrorCodigo(`Código "${codigoVeterinario.trim()}" no encontrado. Verifica que sea correcto.`);
      }
    } catch (error) {
      setErrorCodigo('Error al buscar veterinario');
    } finally {
      setValidandoCodigo(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    console.log('[UserProfile] Submitting form data:', formData);
    
    // Validar código veterinario para clientes
    if (user.escliente && codigoVeterinario.trim() !== '') {
      if (!veterinarioEncontrado) {
        setError('Debes verificar el código veterinario antes de guardar. Haz clic en la lupa para buscarlo.');
        return;
      }
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await userService.updateUserProfile(user.uid, formData);
      console.log('[UserProfile] Update response:', response);
      
      if (response.success) {
        // Actualizar el usuario en el contexto (cache en memoria)
        const updatedUser: User = {
          ...user,
          nombreCompleto: formData.nombreCompleto,
          cedula: formData.cedula,
          telefono: formData.telefono,
          direccion: formData.direccion,
          codigoAsesor: formData.codigoAsesor,
          codigoVeterinario: formData.codigoVeterinario,
          updatedAt: new Date()
        };
        setUser(updatedUser);
        
        setMessage('Perfil actualizado correctamente');
      } else {
        setError(response.error || 'Error al actualizar el perfil');
      }
    } catch (error: any) {
      setError('Error al actualizar el perfil');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Acceso denegado</h2>
          <p className="text-gray-600">Debes iniciar sesión para ver tu perfil</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <UserIcon className="w-10 h-10 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Perfil de Usuario</h1>
            <p className="text-gray-600 mt-2">{user.email}</p>
            {user.esveterinario && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 mt-2">
                <UserIcon className="w-4 h-4 mr-1" />
                Veterinario
              </span>
            )}
            {user.esadministrador && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800 mt-2 ml-2">
                Administrador
              </span>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md">
                {error}
              </div>
            )}

            {message && (
              <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-md">
                {message}
              </div>
            )}

            <div>
              <label htmlFor="nombreCompleto" className="block text-sm font-medium text-gray-700 mb-2">
                Nombre Completo
              </label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  id="nombreCompleto"
                  name="nombreCompleto"
                  value={formData.nombreCompleto}
                  onChange={handleChange}
                  className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Ingresa tu nombre completo"
                />
              </div>
            </div>

            <div>
              <label htmlFor="cedula" className="block text-sm font-medium text-gray-700 mb-2">
                Cédula
              </label>
              <div className="relative">
                <CreditCard className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  id="cedula"
                  name="cedula"
                  value={formData.cedula}
                  onChange={handleChange}
                  className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Ingresa tu número de cédula"
                />
              </div>
            </div>

            <div>
              <label htmlFor="telefono" className="block text-sm font-medium text-gray-700 mb-2">
                Teléfono
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  type="tel"
                  id="telefono"
                  name="telefono"
                  value={formData.telefono}
                  onChange={handleChange}
                  className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Ej: +593 99 123 4567"
                />
              </div>
            </div>

            <div>
              <label htmlFor="direccion" className="block text-sm font-medium text-gray-700 mb-2">
                Dirección
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <textarea
                  id="direccion"
                  name="direccion"
                  rows={3}
                  value={formData.direccion}
                  onChange={handleChange}
                  className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                  placeholder="Ingresa tu dirección completa"
                />
              </div>
            </div>

            {/* Campo condicional según el tipo de usuario */}
            {user.esasesor ? (
              <div>
                <label htmlFor="codigoAsesor" className="block text-sm font-medium text-gray-700 mb-2">
                  Código Asesor
                </label>
                <div className="relative">
                  <Hash className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    id="codigoAsesor"
                    name="codigoAsesor"
                    value={formData.codigoAsesor}
                    readOnly
                    className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-700 cursor-not-allowed"
                    placeholder="Código asignado por el administrador"
                  />
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  Este código fue asignado durante el proceso de creación
                </p>
              </div>
            ) : user.esveterinario ? (
              <div className="space-y-6">
                {/* Código Veterinario */}
                <div>
                  <label htmlFor="codigoVeterinario" className="block text-sm font-medium text-gray-700 mb-2">
                    Mi Código Veterinario
                  </label>
                  <div className="relative">
                    <Stethoscope className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      id="codigoVeterinario"
                      name="codigoVeterinario"
                      value={formData.codigoVeterinario || 'No asignado'}
                      readOnly
                      className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-700 cursor-not-allowed font-mono text-lg"
                      placeholder="Código asignado por el administrador"
                    />
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    Este es tu código único que los clientes usan para acceder a precios especiales
                  </p>
                </div>

                {/* Asesor Asignado */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Asesor Asignado
                  </label>
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center">
                      <UserIcon className="w-6 h-6 text-blue-600 mr-3" />
                      <div>
                        <p className="text-sm font-medium text-blue-800 mb-1">Tu Asesor de Ventas</p>
                        <p className="text-blue-700 font-semibold">
                          {user.nombreAsesorAsignado || 'Asesor no asignado'}
                        </p>
                        {!user.nombreAsesorAsignado && (
                          <p className="text-sm text-blue-600 mt-1">
                            Tu asesor será asignado durante el proceso de aprobación
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    Tu asesor te proporcionará soporte y seguimiento de ventas
                  </p>
                </div>
              </div>
            ) : user.escliente ? (
              <div>
                <label htmlFor="codigoVeterinarioCliente" className="block text-sm font-medium text-gray-700 mb-2">
                  Código del Veterinario que te registró
                </label>
                <div className="flex">
                  <div className="relative flex-1">
                  <Stethoscope className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    id="codigoVeterinarioCliente"
                    name="codigoVeterinarioCliente"
                    value={codigoVeterinario}
                    onChange={handleCodigoVeterinarioChange}
                      onKeyDown={handleKeyDown}
                    maxLength={10}
                      className="pl-10 pr-10 w-full px-3 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="Ingresa código del veterinario"
                  />
                    {validandoCodigo && (
                      <div className="absolute right-3 top-3">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-green-600"></div>
                    </div>
                  )}
                    {veterinarioEncontrado && !validandoCodigo && (
                      <div className="absolute right-3 top-3">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      </div>
                    )}
                    {errorCodigo && !validandoCodigo && (
                      <div className="absolute right-3 top-3">
                        <XCircle className="h-5 w-5 text-red-600" />
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={buscarVeterinario}
                    disabled={validandoCodigo || !codigoVeterinario.trim()}
                    className="px-4 py-2 bg-green-600 text-white border border-green-600 rounded-r-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                  >
                    {validandoCodigo ? (
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    ) : (
                      <Search className="h-5 w-5" />
                    )}
                  </button>
                </div>
                
                {veterinarioEncontrado && (
                  <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-md">
                    <div className="flex items-center">
                      <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
                      <span className="text-sm text-green-800 font-medium">
                        Veterinario encontrado: {veterinarioEncontrado}
                      </span>
                    </div>
                  </div>
                )}
                
                {errorCodigo && (
                  <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-md">
                    <div className="flex items-center">
                      <XCircle className="w-5 h-5 text-red-600 mr-2" />
                      <span className="text-sm text-red-800">{errorCodigo}</span>
                    </div>
                  </div>
                )}
                
                <p className="text-sm text-gray-500 mt-1">
                  Ingresa el código de tu veterinario y presiona Enter o haz clic en la lupa para buscarlo
                </p>
              </div>
            ) : null}

            <div className="pt-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Guardando...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5 mr-2" />
                    Guardar Perfil
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Información de la Cuenta</h3>
              <div className="space-y-2 text-sm text-gray-600">
                <p><strong>Email:</strong> {user.email}</p>
                <p><strong>Tipo de cuenta:</strong> {user.esveterinario ? 'Veterinario' : 'Cliente'}</p>
                {user.esadministrador && <p><strong>Permisos:</strong> Administrador</p>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};






export default UserProfile