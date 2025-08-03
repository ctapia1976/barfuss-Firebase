import React, { useState, useEffect } from 'react';
import { Users, Plus, Edit, Trash2, Save, X, Search, UserCheck } from 'lucide-react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { secondaryAuth } from '../firebase/config';
import { useAuth } from '../contexts/AuthContext';
import { userService } from '../services/firebaseService';
import { User, CreateUserData } from '../types';

const ManageAsesores: React.FC = () => {
  const { user } = useAuth();
  const [asesores, setAsesores] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingAsesor, setEditingAsesor] = useState<User | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [searchCedula, setSearchCedula] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);

  const [formData, setFormData] = useState({
    email: '',
    nombreCompleto: '',
    cedula: '',
    telefono: '',
    direccion: '',
    codigoAsesor: ''
  });

  // Cargar asesores
  const loadAsesores = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await userService.getUsersByRole('esasesor');
      if (response.success && response.data) {
        setAsesores(response.data);
      } else {
        setError(response.error || 'Error al cargar asesores');
      }
    } catch (error) {
      console.error('Error al cargar asesores:', error);
      setError('Error al cargar asesores');
    } finally {
      setLoading(false);
    }
  };

  // Buscar asesor por cédula
  const searchAsesorByCedula = async () => {
    if (!searchCedula.trim()) {
      alert('Ingrese una cédula para buscar');
      return;
    }

    setSearchLoading(true);
    try {
      const response = await userService.getAllUsers();

      if (response.success && response.data) {
        const foundAsesor = response.data.find(
          u => u.esasesor && u.cedula === searchCedula.trim()
        );

        if (foundAsesor) {
          setEditingAsesor(foundAsesor);
          setFormData({
            email: foundAsesor.email || '',
            nombreCompleto: foundAsesor.nombreCompleto || '',
            cedula: foundAsesor.cedula || '',
            telefono: foundAsesor.telefono || '',
            direccion: foundAsesor.direccion || '',
            codigoAsesor: foundAsesor.codigoAsesor || ''
          });
          setShowForm(true);
        } else {
          alert('No se encontró ningún asesor con esa cédula');
        }
      }
    } catch (error) {
      console.error('Error al buscar asesor:', error);
      alert('Error al buscar asesor');
    } finally {
      setSearchLoading(false);
    }
  };

  // Resetear formulario
  const resetForm = () => {
    setFormData({
      email: '',
      nombreCompleto: '',
      cedula: '',
      telefono: '',
      direccion: '',
      codigoAsesor: ''
    });
    setShowForm(false);
    setEditingAsesor(null);
    setFormError('');
    setFormSuccess('');
    setSearchCedula('');
  };

  // Manejar inputs
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name === 'codigoAsesor' && value.length > 10) return;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Enviar formulario
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');
    setFormSuccess('');

    try {
      if (!formData.email || !formData.nombreCompleto || !formData.cedula) {
        setFormError('Email, nombre completo y cédula son obligatorios');
        return;
      }
      if (!formData.email.includes('@')) {
        setFormError('Ingrese un email válido');
        return;
      }

      if (editingAsesor) {
        // Actualizar asesor existente
        const response = await userService.updateUserProfile(editingAsesor.uid, {
          nombreCompleto: formData.nombreCompleto,
          cedula: formData.cedula,
          telefono: formData.telefono,
          direccion: formData.direccion,
          codigoAsesor: formData.codigoAsesor
        });

        if (response.success) {
          setFormSuccess('Asesor actualizado correctamente');
          await loadAsesores();
          setTimeout(() => resetForm(), 2000);
        } else {
          setFormError(response.error || 'Error al actualizar asesor');
        }
      } else {
        // Crear nuevo asesor
        try {
          const userCredential = await createUserWithEmailAndPassword(
            secondaryAuth,
            formData.email,
            'barfuss123456'
          );
          const newUser = userCredential.user;

          // ✅ Cerrar sesión secundaria para mantener sesión del administrador
          await secondaryAuth.signOut();

          // Crear documento en Firestore
          const newUserData: CreateUserData = {
            email: formData.email,
            escliente: false,
            esveterinario: false,
            esadministrador: false,
            esasesor: true
          };

          const createResponse = await userService.createUser(newUser.uid, newUserData);

          if (createResponse.success) {
            const updateResponse = await userService.updateUserProfile(newUser.uid, {
              nombreCompleto: formData.nombreCompleto,
              cedula: formData.cedula,
              telefono: formData.telefono,
              direccion: formData.direccion,
              codigoAsesor: formData.codigoAsesor,
              primerLogin: true
            });

            if (updateResponse.success) {
              setFormSuccess('Asesor creado correctamente. La contraseña temporal es: barfuss123456');
              await loadAsesores();
              setFormData({
                email: '',
                nombreCompleto: '',
                cedula: '',
                telefono: '',
                direccion: '',
                codigoAsesor: ''
              });
              setTimeout(() => setFormSuccess(''), 5000);
            } else {
              setFormError('Error al guardar datos del asesor');
            }
          } else {
            setFormError(createResponse.error || 'Error al crear asesor');
          }
        } catch (authError: any) {
          if (authError.code === 'auth/email-already-in-use') {
            setFormError('Este email ya está registrado en el sistema');
          } else {
            setFormError('Error al crear usuario de autenticación.');
          }
        }
      }
    } catch (error) {
      console.error('Error:', error);
      setFormError('Error al procesar la solicitud');
    } finally {
      setFormLoading(false);
    }
  };

  // Eliminar asesor
  const handleDeleteAsesor = async (asesorToDelete: User) => {
    if (!confirm(`¿Estás seguro de eliminar al asesor "${asesorToDelete.nombreCompleto || asesorToDelete.email}"?`)) {
      return;
    }

    try {
      const response = await userService.updateUserRole(asesorToDelete.uid, {
        escliente: true,
        esveterinario: false,
        esadministrador: false,
        esasesor: false
      });

      if (response.success) {
        await loadAsesores();
        alert('Asesor eliminado correctamente');
      } else {
        alert(response.error || 'Error al eliminar asesor');
      }
    } catch (error) {
      console.error('Error al eliminar asesor:', error);
      alert('Error al eliminar asesor');
    }
  };

  useEffect(() => {
    if (user?.esadministrador) loadAsesores();
  }, [user]);

  // Verificar permisos
  if (!user?.esadministrador) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Acceso denegado</h2>
          <p className="text-gray-600">Solo los administradores pueden acceder a esta página</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Encabezado */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gestión de Asesores</h1>
            <p className="text-gray-600 mt-2">Administra los asesores del sistema</p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors flex items-center"
          >
            <Plus className="w-5 h-5 mr-2" />
            Nuevo Asesor
          </button>
        </div>

        {/* Búsqueda por cédula */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Buscar Asesor por Cédula</h3>
          <div className="flex gap-4">
            <div className="flex-1">
              <input
                type="text"
                value={searchCedula}
                onChange={(e) => setSearchCedula(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Ingrese número de cédula"
              />
            </div>
            <button
              onClick={searchAsesorByCedula}
              disabled={searchLoading}
              className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center"
            >
              {searchLoading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              ) : (
                <Search className="w-4 h-4 mr-2" />
              )}
              Buscar
            </button>
          </div>
        </div>

        {/* Formulario Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {editingAsesor ? 'Editar Asesor' : 'Nuevo Asesor'}
                  </h2>
                  <button onClick={resetForm} className="text-gray-500 hover:text-gray-700">
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {formError && (
                    <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md">
                      {formError}
                    </div>
                  )}

                  {formSuccess && (
                    <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-md">
                      {formSuccess}
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                      disabled={!!editingAsesor}
                      required
                    />
                    {editingAsesor && (
                      <p className="text-sm text-gray-500 mt-1">El email no se puede modificar</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nombre Completo *
                    </label>
                    <input
                      type="text"
                      name="nombreCompleto"
                      value={formData.nombreCompleto}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Cédula *
                    </label>
                    <input
                      type="text"
                      name="cedula"
                      value={formData.cedula}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Teléfono
                    </label>
                    <input
                      type="tel"
                      name="telefono"
                      value={formData.telefono}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Dirección
                    </label>
                    <textarea
                      name="direccion"
                      value={formData.direccion}
                      onChange={handleInputChange}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Código Asesor
                    </label>
                    <input
                      type="text"
                      name="codigoAsesor"
                      value={formData.codigoAsesor}
                      onChange={handleInputChange}
                      maxLength={10}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="Máximo 10 caracteres"
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      {10 - formData.codigoAsesor.length} caracteres restantes
                    </p>
                  </div>

                  <div className="flex justify-end space-x-4">
                    <button
                      type="button"
                      onClick={resetForm}
                      className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={formLoading}
                      className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 disabled:opacity-50 flex items-center"
                    >
                      {formLoading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Guardando...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4 mr-2" />
                          {editingAsesor ? 'Actualizar' : 'Crear'} Asesor
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Lista de Asesores */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        ) : error ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Error al cargar asesores</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={loadAsesores}
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
            >
              Reintentar
            </button>
          </div>
        ) : asesores.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <UserCheck className="w-24 h-24 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">No hay asesores registrados</h2>
            <p className="text-gray-600 mb-6">Comienza creando tu primer asesor</p>
            <button
              onClick={() => setShowForm(true)}
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors flex items-center mx-auto"
            >
              <Plus className="w-5 h-5 mr-2" />
              Crear Primer Asesor
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                Asesores Registrados ({asesores.length})
              </h3>
            </div>
            <div className="divide-y divide-gray-200">
              {asesores.map((asesor) => (
                <div key={asesor.uid} className="p-6 hover:bg-gray-50">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4 mb-2">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                          <UserCheck className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <h4 className="text-lg font-semibold text-gray-900">
                            {asesor.nombreCompleto || 'Sin nombre'}
                          </h4>
                          <p className="text-sm text-gray-600">{asesor.email}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                        <div>
                          <span className="text-sm font-medium text-gray-700">Cédula:</span>
                          <span className="text-sm text-gray-600 ml-2">{asesor.cedula || 'No especificada'}</span>
                        </div>
                        <div>
                          <span className="text-sm font-medium text-gray-700">Teléfono:</span>
                          <span className="text-sm text-gray-600 ml-2">{asesor.telefono || 'No especificado'}</span>
                        </div>
                        <div>
                          <span className="text-sm font-medium text-gray-700">Código:</span>
                          <span className="text-sm text-gray-600 ml-2">{asesor.codigoAsesor || 'Sin código'}</span>
                        </div>
                        <div>
                          <span className="text-sm font-medium text-gray-700">Registrado:</span>
                          <span className="text-sm text-gray-600 ml-2">{asesor.createdAt.toLocaleDateString('es-ES')}</span>
                        </div>
                        {asesor.direccion && (
                          <div className="md:col-span-2">
                            <span className="text-sm font-medium text-gray-700">Dirección:</span>
                            <span className="text-sm text-gray-600 ml-2">{asesor.direccion}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex space-x-2 ml-4">
                      <button
                        onClick={() => {
                          setEditingAsesor(asesor);
                          setFormData({
                            email: asesor.email || '',
                            nombreCompleto: asesor.nombreCompleto || '',
                            cedula: asesor.cedula || '',
                            telefono: asesor.telefono || '',
                            direccion: asesor.direccion || '',
                            codigoAsesor: asesor.codigoAsesor || ''
                          });
                          setShowForm(true);
                        }}
                        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors flex items-center"
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        Editar
                      </button>

                      <button
                        onClick={() => handleDeleteAsesor(asesor)}
                        className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors flex items-center"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageAsesores;
