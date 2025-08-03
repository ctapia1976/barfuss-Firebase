import React, { useState, useEffect } from 'react';
import { Users, Package, DollarSign, TrendingUp, Stethoscope, Calendar } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { statisticsService } from '../services/firebaseService';

const VeterinarianDashboard: React.FC = () => {
  const { user } = useAuth();
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statistics, setStatistics] = useState({
    totalClients: 0,
    totalProductsSold: 0,
    totalCommission: 0
  });

  const months = [
    { value: 1, label: 'Enero' },
    { value: 2, label: 'Febrero' },
    { value: 3, label: 'Marzo' },
    { value: 4, label: 'Abril' },
    { value: 5, label: 'Mayo' },
    { value: 6, label: 'Junio' },
    { value: 7, label: 'Julio' },
    { value: 8, label: 'Agosto' },
    { value: 9, label: 'Septiembre' },
    { value: 10, label: 'Octubre' },
    { value: 11, label: 'Noviembre' },
    { value: 12, label: 'Diciembre' }
  ];

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  const loadStatistics = async () => {
    if (!user?.codigoVeterinario) {
      setError('No tienes un código de veterinario asignado');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await statisticsService.getVeterinarianStatistics(
        user.codigoVeterinario, 
        selectedYear, 
        selectedMonth
      );
      
      if (response.success && response.data) {
        setStatistics(response.data);
      } else {
        setError(response.error || 'Error al cargar estadísticas');
      }
    } catch (error) {
      console.error('Error al cargar estadísticas del veterinario:', error);
      setError('Error al cargar estadísticas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.esveterinario) {
      loadStatistics();
    }
  }, [user, selectedYear, selectedMonth]);

  // Verificar permisos
  if (!user?.esveterinario) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Acceso denegado</h2>
          <p className="text-gray-600">Solo los veterinarios pueden acceder a este panel</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Stethoscope className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Panel Veterinario</h1>
          <p className="text-gray-600 mb-4">
            Bienvenido, {user.nombreCompleto || user.email}
          </p>
          {user.codigoVeterinario && (
            <div className="inline-flex items-center bg-blue-100 text-blue-800 px-4 py-2 rounded-full">
              <span className="text-sm font-medium mr-2">Tu código:</span>
              <span className="font-mono text-lg font-bold">{user.codigoVeterinario}</span>
            </div>
          )}
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex items-center space-x-4">
            <Calendar className="w-6 h-6 text-gray-500" />
            <span className="font-medium text-gray-700">Estadísticas por:</span>
            
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {months.map(month => (
                <option key={month.value} value={month.value}>
                  {month.label}
                </option>
              ))}
            </select>
            
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {years.map(year => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
            
            <button
              onClick={loadStatistics}
              disabled={loading}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Cargando...' : 'Actualizar'}
            </button>
          </div>
          
          <p className="text-sm text-gray-500 mt-2">
            Mostrando estadísticas de {months.find(m => m.value === selectedMonth)?.label} {selectedYear}
          </p>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : error ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Error al cargar estadísticas</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={loadStatistics}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Reintentar
            </button>
          </div>
        ) : (
          <>
            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {/* Total Clients */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mr-4">
                    <Users className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Clientes</h3>
                    <p className="text-3xl font-bold text-green-600">{statistics.totalClients}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      Clientes que compraron este mes
                    </p>
                  </div>
                </div>
              </div>

              {/* Total Products */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                    <Package className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Productos Vendidos</h3>
                    <p className="text-3xl font-bold text-blue-600">{statistics.totalProductsSold}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      Total de productos en el período
                    </p>
                  </div>
                </div>
              </div>

              {/* Total Commission */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mr-4">
                    <DollarSign className="w-6 h-6 text-yellow-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Comisión del Mes</h3>
                    <p className="text-3xl font-bold text-yellow-600">
                      ${statistics.totalCommission.toFixed(2)}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      Total de comisiones generadas
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Summary Section */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-8">
              <div className="flex items-center mb-4">
                <TrendingUp className="w-6 h-6 text-gray-500 mr-2" />
                <h2 className="text-xl font-semibold text-gray-900">
                  Resumen de {months.find(m => m.value === selectedMonth)?.label} {selectedYear}
                </h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-900">Información General</h3>
                  <div className="space-y-2 text-sm text-gray-600">
                    <p>
                      <strong>Estado:</strong> {user.estadoAprobacion === 'aprobado' ? 'Veterinario Aprobado' : 'Pendiente de Aprobación'}
                    </p>
                    <p>
                      <strong>Código Veterinario:</strong> 
                      <span className="font-mono ml-1">{user.codigoVeterinario || 'No asignado'}</span>
                    </p>
                    {user.nombreAsesorAsignado && (
                      <p>
                        <strong>Asesor Asignado:</strong> {user.nombreAsesorAsignado}
                      </p>
                    )}
                    <p>
                      <strong>Registrado:</strong> {user.createdAt.toLocaleDateString('es-ES')}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-900">Rendimiento del Mes</h3>
                  <div className="space-y-2 text-sm text-gray-600">
                    <p>
                      <strong>Promedio por cliente:</strong> {' '}
                      {statistics.totalClients > 0 
                        ? (statistics.totalProductsSold / statistics.totalClients).toFixed(1) 
                        : '0'} productos
                    </p>
                    <p>
                      <strong>Comisión promedio por producto:</strong> ${' '}
                      {statistics.totalProductsSold > 0 
                        ? (statistics.totalCommission / statistics.totalProductsSold).toFixed(2)
                        : '0.00'}
                    </p>
                    <p>
                      <strong>Comisión promedio por cliente:</strong> ${' '}
                      {statistics.totalClients > 0 
                        ? (statistics.totalCommission / statistics.totalClients).toFixed(2)
                        : '0.00'}
                    </p>
                    <p>
                      <strong>Período consultado:</strong> {months.find(m => m.value === selectedMonth)?.label} {selectedYear}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h3 className="text-lg font-medium text-blue-900 mb-4">
                ¿Cómo funciona el sistema de comisiones?
              </h3>
              <div className="space-y-2 text-sm text-blue-800">
                <p>• Cada producto tiene una comisión específica configurada por el administrador</p>
                <p>• Cuando un cliente usa tu código y completa un pedido, generas comisión por cada producto</p>
                <p>• Las estadísticas se filtran por mes y año para un mejor control</p>
                <p>• Solo se cuentan los pedidos marcados como "completados" por el administrador</p>
                <p>• Puedes compartir tu código <strong>{user.codigoVeterinario}</strong> con tus clientes para que accedan a precios especiales</p>
              </div>
              
              <div className="mt-4">
                <button
                  onClick={loadStatistics}
                  className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                >
                  Actualizar Estadísticas
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default VeterinarianDashboard;