import React, { useState } from 'react';
import { Plus, Edit, Trash2, Save, X } from 'lucide-react';
import { useProducts } from '../hooks/useProducts';
import { CreateProductData, UpdateProductData, ProductSize } from '../types';

const AdminProducts: React.FC = () => {
  const { products, loading, error, createProduct, updateProduct, deleteProduct } = useProducts();
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<string | null>(null);
  const [formData, setFormData] = useState<CreateProductData>({
    name: '',
    description: '',
    image: '',
    precionormal: 0,
    preciopromocional: 0,
    comision: 0,
    tamanio: [{ nombre: '', dosis: '' }]
  });
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      image: '',
      precionormal: 0,
      preciopromocional: 0,
      comision: 0,
      tamanio: [{ nombre: '', dosis: '' }]
    });
    setShowForm(false);
    setEditingProduct(null);
    setFormError('');
    setFormSuccess('');
    setImageFile(null);
    setImagePreview('');
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validar tipo de archivo
      if (!file.type.startsWith('image/')) {
        setFormError('Por favor selecciona un archivo de imagen válido');
        return;
      }
      
      // Validar tamaño (máximo 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setFormError('La imagen no debe superar los 5MB');
        return;
      }
      
      setImageFile(file);
      
      // Crear preview de la imagen
      const reader = new FileReader();
      reader.onload = (event) => {
        setImagePreview(event.target?.result as string);
      };
      reader.readAsDataURL(file);
      
      // Actualizar formData con el nombre del archivo
      const fileName = `product_${Date.now()}_${file.name}`;
      setFormData(prev => ({
        ...prev,
        image: `/images/products/${fileName}`
      }));
      
      setFormError(''); // Limpiar errores previos
    }
  };

  const saveImageToPublic = async (file: File, fileName: string): Promise<boolean> => {
    try {
      // Intentar subir al servidor (hosting real)
      try {
        const formData = new FormData();
        formData.append('image', file);
        formData.append('fileName', fileName);
        
        const response = await fetch('/api/upload-image', {
          method: 'POST',
          body: formData
        });
        
        if (response.ok) {
          return true;
        }
      } catch (serverError) {
        console.log('Servidor no disponible, usando almacenamiento local');
      }
      
      // Fallback para desarrollo: usar localStorage
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          const base64 = event.target?.result as string;
          localStorage.setItem(`product_image_${fileName}`, base64);
          resolve(true);
        };
        reader.onerror = () => resolve(false);
        reader.readAsDataURL(file);
      });
      
    } catch (error) {
      console.error('Error subiendo imagen:', error);
    }
  };
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    // Validación especial para campos de precio y comisión
    if (name === 'precionormal' || name === 'preciopromocional' || name === 'comision') {
      // Solo permitir números y un punto decimal, máximo 2 decimales
      if (value === '' || /^\d*\.?\d{0,2}$/.test(value)) {
        setFormData(prev => ({
          ...prev,
          [name]: value
        }));
      }
      return;
    }
    
    // Para otros campos
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSizeChange = (index: number, field: 'nombre' | 'dosis', value: string) => {
    setFormData(prev => ({
      ...prev,
      tamanio: prev.tamanio.map((size, i) => 
        i === index ? { ...size, [field]: value } : size
      )
    }));
  };

  const addSize = () => {
    setFormData(prev => ({
      ...prev,
      tamanio: [...prev.tamanio, { nombre: '', dosis: '' }]
    }));
  };

  const removeSize = (index: number) => {
    if (formData.tamanio.length > 1) {
      setFormData(prev => ({
        ...prev,
        tamanio: prev.tamanio.filter((_, i) => i !== index)
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');
    setFormSuccess('');

    try {
      // Validación
      if (!formData.name || !formData.description || !formData.image) {
        setFormError('Todos los campos son obligatorios');
        return;
      }

      if (formData.precionormal <= 0 || formData.preciopromocional <= 0 || formData.comision < 0) {
        setFormError('Los precios deben ser mayores a cero');
        return;
      }

      // Si hay una imagen nueva, guardarla primero
      if (imageFile) {
        const fileName = formData.image.split('/').pop() || '';
        const imageSaved = await saveImageToPublic(imageFile, fileName);
        if (!imageSaved) {
          setFormError('Error al guardar la imagen');
          return;
        }
      }
      // Convertir precios a números antes de enviar
      const productDataToSend = {
        ...formData,
        precionormal: parseFloat(formData.precionormal.toString()) || 0,
        preciopromocional: parseFloat(formData.preciopromocional.toString()) || 0,
        comision: parseFloat(formData.comision.toString()) || 0
      };

      if (formData.tamanio.some(size => !size.nombre || !size.dosis)) {
        setFormError('Todos los tamaños deben tener nombre y dosis');
        return;
      }

      let response;
      if (editingProduct) {
        response = await updateProduct(editingProduct, productDataToSend as UpdateProductData);
        setFormSuccess('Producto actualizado correctamente');
      } else {
        response = await createProduct(productDataToSend);
        setFormSuccess('Producto creado correctamente');
      }

      if (response.success) {
        setTimeout(() => {
          resetForm();
        }, 2000);
      } else {
        setFormError(response.error || 'Error al guardar el producto');
      }
    } catch (error) {
      setFormError('Error al guardar el producto');
    } finally {
      setFormLoading(false);
    }
  };

  const handleEdit = (product: any) => {
    setFormData({
      name: product.name,
      description: product.description,
      image: product.image,
      precionormal: product.precionormal.toString(),
      preciopromocional: product.preciopromocional.toString(),
      comision: product.comision.toString(),
      tamanio: product.tamanio || [{ nombre: '', dosis: '' }]
    });
    setEditingProduct(product.id);
    setShowForm(true);
  };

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
  const handleDelete = async (productId: string, productName: string) => {
    if (!confirm(`¿Estás seguro de eliminar el producto "${productName}"?`)) {
      return;
    }

    try {
      const response = await deleteProduct(productId);
      if (!response.success) {
        alert(response.error || 'Error al eliminar el producto');
      }
    } catch (error) {
      alert('Error al eliminar el producto');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Gestión de Productos</h1>
          <button
            onClick={() => setShowForm(true)}
            className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors flex items-center"
          >
            <Plus className="w-5 h-5 mr-2" />
            Nuevo Producto
          </button>
        </div>

        {/* Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {editingProduct ? 'Editar Producto' : 'Nuevo Producto'}
                  </h2>
                  <button
                    onClick={resetForm}
                    className="text-gray-500 hover:text-gray-700"
                  >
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
                      Nombre del Producto *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Descripción *
                    </label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Imagen del Producto *
                    </label>
                    <div className="space-y-3">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 file:mr-3 file:py-1 file:px-3 file:rounded file:border-0 file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
                        required={!editingProduct}
                      />
                      
                      {imagePreview && (
                        <div className="mt-3">
                          <p className="text-sm text-gray-600 mb-2">Vista previa:</p>
                          <img
                            src={imagePreview}
                            alt="Vista previa"
                            className="w-32 h-32 object-cover rounded-md border border-gray-300"
                          />
                        </div>
                      )}
                      
                      {editingProduct && formData.image && !imagePreview && (
                        <div className="mt-3">
                          <p className="text-sm text-gray-600 mb-2">Imagen actual:</p>
                          <img
                            src={getImageSrc(formData.image)}
                            alt="Imagen actual"
                            className="w-32 h-32 object-cover rounded-md border border-gray-300"
                          />
                          <p className="text-xs text-gray-500 mt-1">
                            Selecciona un nuevo archivo para cambiar la imagen
                          </p>
                        </div>
                      )}
                      
                      <p className="text-xs text-gray-500">
                        Formatos permitidos: JPG, PNG, GIF. Tamaño máximo: 5MB
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Precio Normal *
                      </label>
                      <input
                        type="text"
                        name="precionormal"
                        value={formData.precionormal}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                        placeholder="0.00"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Precio Promocional *
                      </label>
                      <input
                        type="text"
                        name="preciopromocional"
                        value={formData.preciopromocional}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                        placeholder="0.00"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Comisión para Veterinarios *
                    </label>
                    <input
                      type="text"
                      name="comision"
                      value={formData.comision}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="0.00"
                      required
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Monto que gana cada veterinario por cliente que compre este producto
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tamaños
                    </label>
                    {formData.tamanio.map((size, index) => (
                      <div key={index} className="flex gap-2 mb-2">
                        <input
                          type="text"
                          value={size.nombre}
                          onChange={(e) => handleSizeChange(index, 'nombre', e.target.value)}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                          placeholder="Nombre (ej: Pequeño)"
                        />
                        <input
                          type="text"
                          value={size.dosis}
                          onChange={(e) => handleSizeChange(index, 'dosis', e.target.value)}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                          placeholder="Dosis (ej: ½ funda diaria)"
                        />
                        <button
                          type="button"
                          onClick={() => removeSize(index)}
                          className="px-3 py-2 text-red-600 hover:text-red-700"
                          disabled={formData.tamanio.length === 1}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={addSize}
                      className="text-green-600 hover:text-green-700 text-sm flex items-center"
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Agregar Tamaño
                    </button>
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
                          {editingProduct ? 'Actualizar' : 'Crear'} Producto
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Products Grid */}
        {error ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Error al cargar productos</h2>
            <p className="text-gray-600">{error}</p>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">No hay productos</h2>
            <p className="text-gray-600 mb-6">Comienza creando tu primer producto</p>
            <button
              onClick={() => setShowForm(true)}
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors flex items-center mx-auto"
            >
              <Plus className="w-5 h-5 mr-2" />
              Crear Primer Producto
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <div key={product.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                <img
                  src={getImageSrc(product.image)}
                  alt={product.name}
                  className="w-full h-48 object-contain"
                />
                <div className="p-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{product.name}</h3>
                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">{product.description}</p>
                  
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <span className="text-sm text-gray-500 line-through">
                        ${product.precionormal.toFixed(2)}
                      </span>
                      <span className="text-lg font-bold text-green-600 ml-2">
                        ${product.preciopromocional.toFixed(2)}
                      </span>
                    </div>
                  </div>
                  
                  <div className="mb-3 p-2 bg-blue-50 border border-blue-200 rounded-md">
                    <p className="text-sm font-medium text-blue-800">
                      Comisión Veterinario: ${product.comision.toFixed(2)}
                    </p>
                    <p className="text-xs text-blue-600">
                      Por cada cliente que compre este producto
                    </p>
                  </div>
                  
                  {product.tamanio && product.tamanio.length > 0 && (
                    <div className="mb-4">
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
                  
                  <div className="flex justify-between">
                    <button
                      onClick={() => handleEdit(product)}
                      className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors flex items-center"
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Editar
                    </button>
                    
                    <button
                      onClick={() => handleDelete(product.id, product.name)}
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
        )}
      </div>
    </div>
  );
};

export default AdminProducts;