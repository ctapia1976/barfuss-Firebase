import React, { useState, useEffect } from 'react';
import { Users, Check, X, Stethoscope, Mail, Phone, MapPin, UserCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { userService } from '../services/firebaseService';
import { User } from '../types';

const ApproveVeterinarians: React.FC = () => {
  const { user } = useAuth();
  const [veterinarians, setVeterinarians] = useState<User[]>([]);
  const [asesores, setAsesores] = useState<User[]>([]);
  const [veterinarianCodes, setVeterinarianCodes] = useState<{ [key: string]: string }>({});
  const [assignedAsesores, setAssignedAsesores] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Cargar veterinarios pendientes
  const loadVeterinarians = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Obtener todos los veterinarios y filtrar solo los pendientes
      const response = await userService.getUsersByRole('esveterinario');
      
      if (response.success && response.data) {
        // Filtrar solo veterinarios pendientes de aprobación
        const pendingVeterinarians = response.data.filter(vet => 
          !vet.estadoAprobacion || vet.estadoAprobacion === 'pendiente'
        );
        setVeterinarians(pendingVeterinarians);
      } else {
        setError(response.error || 'Error al cargar veterinarios');
      }
    } catch (error) {
      console.error('Error al cargar veterinarios:', error);
      setError('Error al cargar veterinarios');
    } finally {
      setLoading(false);
    }
  };

  // Cargar asesores disponibles
  const loadAsesores = async () => {
    try {
      const response = await userService.getUsersByRole('esasesor');
      
      if (response.success && response.data) {
        setAsesores(response.data);
      } else {
        console.error('Error al cargar asesores:', response.error);
      }
    } catch (error) {
      console.error('Error al cargar asesores:', error);
    }
  };

  // Aprobar veterinario
  const handleApproveVeterinarian = async (veterinarianId: string) => {
    const codigo = veterinarianCodes[veterinarianId];
    const asesorId = assignedAsesores[veterinarianId];
    
    if (!codigo || codigo.trim().length === 0) {
      alert('Debe asignar un código al veterinario antes de aprobarlo');
      return;
    }
    
    if (codigo.trim().length > 10) {
      alert('El código no puede tener más de 10 caracteres');
      return;
    }

    if (!asesorId || asesorId.trim().length === 0) {
      alert('Debe seleccionar un asesor para asignar al veterinario');
      return;
    }
    
    setActionLoading(veterinarianId);
    
    try {
      // Obtener datos del asesor seleccionado
      const selectedAsesor = asesores.find(asesor => asesor.uid === asesorId);
      
      // Actualizar el perfil con el código y asesor asignado
      const profileResponse = await userService.updateUserProfile(veterinarianId, {
        codigoVeterinario: codigo.trim(),
        asesorAsignado: asesorId,
        nombreAsesorAsignado: selectedAsesor?.nombreCompleto || selectedAsesor?.email || ''
      });
      
      if (!profileResponse.success) {
        alert(profileResponse.error || 'Error al asignar código y asesor');
        return;
      }
      
      // Luego aprobar el veterinario
      const approvalResponse = await userService.approveVeterinarian(veterinarianId);
      
      if (approvalResponse.success) {
        // Remover de la lista local
        setVeterinarians(prevVets => 
          prevVets.filter(vet => vet.uid !== veterinarianId)
        );
        
        // Limpiar el código del estado local
        setVeterinarianCodes(prev => {
          const updated = { ...prev };
          delete updated[veterinarianId];
          return updated;
        });
        
        // Limpiar el asesor del estado local
        setAssignedAsesores(prev => {
          const updated = { ...prev };
          delete updated[veterinarianId];
          return updated;
        });
      } else {
        alert(approvalResponse.error || 'Error al aprobar veterinario');
      }
    } catch (error) {
      console.error('Error al aprobar veterinario:', error);
      alert('Error al aprobar veterinario');
    } finally {
      setActionLoading(null);
    }
  };
  
  // Manejar cambios en el código del veterinario
  const handleCodeChange = (veterinarianId: string, code: string) => {
    // Limitar a 10 caracteres
    const limitedCode = code.slice(0, 10);
    setVeterinarianCodes(prev => ({
      ...prev,
      [veterinarianId]: limitedCode
    }));
  };

  // Manejar cambios en la selección del asesor
  const handleAsesorChange = (veterinarianId: string, asesorId: string) => {
    setAssignedAsesores(prev => ({
      ...prev,
      [veterinarianId]: asesorId
    }));
  };

  // Rechazar veterinario (convertir a cliente)
  const handleRejectVeterinarian = async (veterinarianId: string) => {
    if (!confirm('¿Estás seguro de rechazar este veterinario? Se convertirá en cliente regular.')) {
      return;
    }

    setActionLoading(veterinarianId);
    
    try {
      const response = await userService.updateUserRole(veterinarianId, {
        esveterinario: false,
        escliente: true,
        esadministrador: false
      });
      
      if (response.success) {
        // Remover de la lista
        setVeterinarians(prevVets => 
          prevVets.filter(vet => vet.uid !== veterinarianId)
        );
      } else {
        alert(response.error || 'Error al rechazar veterinario');
      }
    } catch (error) {
      console.error('Error al rechazar veterinario:', error);
      alert('Error al rechazar veterinario');
    } finally {
      setActionLoading(null);
    }
  };

  // Cargar veterinarios al montar el componente
  useEffect(() => {
    if (user?.esadministrador) {
      loadVeterinarians();
      loadAsesores();
    }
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
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Aprobar Veterinarios</h1>
            <p className="text-gray-600 mt-2">Gestiona las solicitudes de veterinarios registrados</p>
          </div>
          
          <button
            onClick={loadVeterinarians}
            disabled={loading}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Cargando...' : 'Actualizar'}
          </button>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        ) : error ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Error al cargar veterinarios</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={loadVeterinarians}
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
            >
              Reintentar
            </button>
          </div>
        ) : veterinarians.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <Stethoscope className="w-24 h-24 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">No hay veterinarios registrados</h2>
            <p className="text-gray-600">
              Los veterinarios registrados aparecerán aquí para su aprobación
            </p>
          </div>
        ) : (
          /* Lista de Veterinarios */
          <div className="space-y-6">
            {veterinarians.map((veterinarian) => (
              <div key={veterinarian.uid} className="bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <Stethoscope className="w-6 h-6 text-blue-600" />
                    </div>
                    
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {veterinarian.nombreCompleto || 'Sin nombre completo'}
                      </h3>
                      <div className="flex items-center space-x-2 mt-1">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-600">{veterinarian.email}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
                      <Stethoscope className="w-4 h-4 mr-1" />
                      Estado: Pendiente de asignación de código y aprobación
                    </span>
                    <p className="text-sm text-gray-500 mt-1">
                      Registrado: {veterinarian.createdAt.toLocaleDateString('es-ES')}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  {veterinarian.cedula && (
                    <div className="flex items-center text-sm text-gray-600">
                      <span className="font-medium mr-2">Cédula:</span>
                      {veterinarian.cedula}
                    </div>
                  )}
                  
                  {veterinarian.telefono && (
                    <div className="flex items-center text-sm text-gray-600">
                      <Phone className="w-4 h-4 mr-2 text-gray-400" />
                      {veterinarian.telefono}
                    </div>
                  )}
                  
                  {veterinarian.direccion && (
                    <div className="flex items-center text-sm text-gray-600 md:col-span-2">
                      <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                      {veterinarian.direccion}
                    </div>
                  )}
                  
                  {veterinarian.codigoAsesor && (
                    <div className="flex items-center text-sm text-gray-600">
                      <span className="font-medium mr-2">Código Veterinario:</span>
                      {veterinarian.codigoVeterinario}
                    </div>
                  )}
                </div>

                {/* Campo para asignar código */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  {/* Campo código veterinario */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Asignar Código Veterinario *
                    </label>
                    <input
                      type="text"
                      value={veterinarianCodes[veterinarian.uid] || ''}
                      onChange={(e) => handleCodeChange(veterinarian.uid, e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="Código único (máx. 10 caracteres)"
                      maxLength={10}
                      required
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      {10 - (veterinarianCodes[veterinarian.uid]?.length || 0)} caracteres restantes
                    </p>
                    {!veterinarianCodes[veterinarian.uid] && (
                      <p className="text-sm text-red-500 mt-1">
                        ⚠️ Debe asignar un código antes de aprobar
                      </p>
                    )}
                  </div>

                  {/* Campo selección de asesor */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Asignar Asesor *
                    </label>
                    <div className="relative">
                      <UserCheck className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                      <select
                        value={assignedAsesores[veterinarian.uid] || ''}
                        onChange={(e) => handleAsesorChange(veterinarian.uid, e.target.value)}
                        className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        required
                      >
                        <option value="">Seleccionar asesor...</option>
                        {asesores.map((asesor) => (
                          <option key={asesor.uid} value={asesor.uid}>
                            {asesor.nombreCompleto || asesor.email} 
                            {asesor.codigoAsesor && ` (${asesor.codigoAsesor})`}
                          </option>
                        ))}
                      </select>
                    </div>
                    {asesores.length === 0 && (
                      <p className="text-sm text-yellow-600 mt-1">
                        ⚠️ No hay asesores disponibles
                      </p>
                    )}
                    {!assignedAsesores[veterinarian.uid] && asesores.length > 0 && (
                      <p className="text-sm text-red-500 mt-1">
                        ⚠️ Debe seleccionar un asesor antes de aprobar
                      </p>
                    )}
                  </div>
                </div>

                {/* Acciones */}
                <div className="border-t border-gray-200 pt-4">
                  <div className="flex justify-between items-center">
                    <div className="text-sm text-gray-600">
                      Estado: Pendiente de aprobación
                    </div>
                    
                    <div className="flex space-x-3">
                      <button
                        onClick={() => handleApproveVeterinarian(veterinarian.uid)}
                        disabled={
                          actionLoading === veterinarian.uid || 
                          !veterinarianCodes[veterinarian.uid] || 
                          veterinarianCodes[veterinarian.uid].trim().length === 0 ||
                          !assignedAsesores[veterinarian.uid] ||
                          assignedAsesores[veterinarian.uid].trim().length === 0
                        }
                        className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                      >
                        {actionLoading === veterinarian.uid ? (
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        ) : (
                          <Check className="w-4 h-4 mr-2" />
                        )}
                        {(veterinarianCodes[veterinarian.uid]?.trim() && assignedAsesores[veterinarian.uid]?.trim()) 
                          ? 'Aprobar Veterinario' 
                          : 'Completar datos primero'}
                      </button>
                      
                      <button
                        onClick={() => handleRejectVeterinarian(veterinarian.uid)}
                        disabled={actionLoading === veterinarian.uid}
                        className="bg-red-600 text-white px-6 py-2 rounded-md hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center"
                      >
                        {actionLoading === veterinarian.uid ? (
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        ) : (
                          <X className="w-4 h-4 mr-2" />
                        )}
                        Rechazar
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ApproveVeterinarians;