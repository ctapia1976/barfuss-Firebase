import React, { useState, useEffect } from 'react';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  Title, 
  Tooltip, 
  Legend,
  ArcElement 
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Calendar, TrendingUp, Users, Package, Stethoscope } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { statisticsService } from '../services/firebaseService';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const Statistics: React.FC = () => {
  const { user } = useAuth();
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [statistics, setStatistics] = useState({
    productsSold: 0,
    veterinariansRegistered: 0,
    clientsRegistered: 0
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
    setLoading(true);
    setError(null);
    
    try {
      const response = await statisticsService.getMonthlyStatistics(selectedYear, selectedMonth);
      
      if (response.success && response.data) {
        setStatistics(response.data);
      } else {
        setError(response.error || 'Error al cargar estadísticas');
      }
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
      setError('Error al cargar estadísticas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.esadministrador) {
      loadStatistics();
    }
  }, [user, selectedYear, selectedMonth]);

  // Configuración para gráfico de barras
  const barChartData = {
    labels: ['Productos Vendidos', 'Veterinarios Registrados', 'Clientes Registrados'],
    datasets: [
      {
        label: `${months.find(m => m.value === selectedMonth)?.label} ${selectedYear}`,
        data: [statistics.productsSold, statistics.veterinariansRegistered, statistics.clientsRegistered],
        backgroundColor: [
          'rgba(34, 197, 94, 0.8)',  // Verde para productos
          'rgba(59, 130, 246, 0.8)', // Azul para veterinarios
          'rgba(168, 85, 247, 0.8)'  // Púrpura para clientes
        ],
        borderColor: [
          'rgba(34, 197, 94, 1)',
          'rgba(59, 130, 246, 1)',
          'rgba(168, 85, 247, 1)'
        ],
        borderWidth: 2
      }
    ]
  };

  const barChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: `Estadísticas de ${months.find(m => m.value === selectedMonth)?.label} ${selectedYear}`,
        font: {
          size: 16
        }
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1
        }
      }
    }
  };

  // Configuración para gráfico circular
  const doughnutChartData = {
    labels: ['Productos Vendidos', 'Veterinarios Registrados', 'Clientes Registrados'],
    datasets: [
      {
        data: [statistics.productsSold, statistics.veterinariansRegistered, statistics.clientsRegistered],
        backgroundColor: [
          'rgba(34, 197, 94, 0.8)',
          'rgba(59, 130, 246, 0.8)',
          'rgba(168, 85, 247, 0.8)'
        ],
        borderColor: [
          'rgba(34, 197, 94, 1)',
          'rgba(59, 130, 246, 1)',
          'rgba(168, 85, 247, 1)'
        ],
        borderWidth: 2
      }
    ]
  };

  const doughnutChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom' as const,
      },
      title: {
        display: true,
        text: 'Distribución Mensual',
        font: {
          size: 16
        }
      },
    }
  };

  // Verificar permisos
  if (!user?.esadministrador) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Acceso denegado</h2>
          <p className="text-gray-600">Solo los administradores pueden acceder a las estadísticas</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Estadísticas del Sistema
          </h1>
          <p className="text-gray-600">
            Análisis de datos por mes y año
          </p>
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex items-center space-x-4">
            <Calendar className="w-6 h-6 text-gray-500" />
            <span className="font-medium text-gray-700">Filtrar por:</span>
            
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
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
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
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
              className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Cargando...' : 'Actualizar'}
            </button>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        ) : error ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Error al cargar estadísticas</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={loadStatistics}
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
            >
              Reintentar
            </button>
          </div>
        ) : (
          <>
            {/* Cards de resumen */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mr-4">
                    <Package className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Productos Vendidos</h3>
                    <p className="text-3xl font-bold text-green-600">{statistics.productsSold}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                    <Stethoscope className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Veterinarios Registrados</h3>
                    <p className="text-3xl font-bold text-blue-600">{statistics.veterinariansRegistered}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mr-4">
                    <Users className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Clientes Registrados</h3>
                    <p className="text-3xl font-bold text-purple-600">{statistics.clientsRegistered}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Gráficos */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Gráfico de barras */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center mb-4">
                  <TrendingUp className="w-6 h-6 text-gray-500 mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Gráfico de Barras</h2>
                </div>
                <Bar data={barChartData} options={barChartOptions} />
              </div>

              {/* Gráfico circular */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center mb-4">
                  <TrendingUp className="w-6 h-6 text-gray-500 mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Gráfico Circular</h2>
                </div>
                <Doughnut data={doughnutChartData} options={doughnutChartOptions} />
              </div>
            </div>

            {/* Información adicional */}
            <div className="bg-white rounded-lg shadow-md p-6 mt-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Resumen del período seleccionado
              </h3>
              <div className="text-gray-600">
                <p className="mb-2">
                  <strong>Período:</strong> {months.find(m => m.value === selectedMonth)?.label} {selectedYear}
                </p>
                <p className="mb-2">
                  <strong>Total de elementos:</strong> {statistics.productsSold + statistics.veterinariansRegistered + statistics.clientsRegistered}
                </p>
                <p>
                  <strong>Última actualización:</strong> {new Date().toLocaleString('es-ES')}
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Statistics;