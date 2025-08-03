import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Award, Heart, Shield, Droplets, Zap, ChevronLeft, ChevronRight, Star, CheckCircle } from 'lucide-react';
import { useProducts } from '../hooks/useProducts';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';

const Home: React.FC = () => {
  const { products, loading } = useProducts();
  const { addItem } = useCart();
  const { user } = useAuth();
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [testimonialsInterval, setTestimonialsInterval] = useState<NodeJS.Timeout | null>(null);
  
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
  
  const handleAddToCart = (product: any) => {
    addItem(product, 1);
  };
  
  // Verificar si el usuario puede ver precios promocionales
  const canSeePromotionalPrice = user && user.codigoVeterinario && user.codigoVeterinario.trim() !== '';
  
  // Obtener el primer producto para mostrar como estrella
  const featuredProduct = products.length > 0 ? products[0] : null;

  // Testimonios de clientes
  const testimonials = [
    {
      name: "María González",
      text: "Mi Golden Retriever Max ha mejorado increíblemente desde que come Barfuss. Su pelaje está más brillante y tiene más energía.",
      rating: 5,
      petImage: "https://images.unsplash.com/photo-1552053831-71594a27632d?w=100&h=100&fit=crop&crop=face"
    },
    {
      name: "Carlos Mendoza", 
      text: "Como veterinario, recomiendo Barfuss a todos mis clientes. La calidad nutricional es excepcional y los resultados se ven rápido.",
      rating: 5,
      petImage: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=100&h=100&fit=crop&crop=face"
    },
    {
      name: "Ana Rodríguez",
      text: "Luna, mi Labrador, ya no tiene problemas digestivos. Barfuss ha sido la solución perfecta para su alimentación natural.",
      rating: 5,
      petImage: "https://images.unsplash.com/photo-1518717758536-85ae29035b6d?w=100&h=100&fit=crop&crop=face"
    }
  ];

  const nextTestimonial = () => {
    setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  // Limpiar intervalos al desmontar
  useEffect(() => {
    return () => {
      if (testimonialsInterval) {
        clearInterval(testimonialsInterval);
      }
    };
  }, [testimonialsInterval]);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-96 md:h-[500px] flex items-center justify-center text-white overflow-hidden bg-gradient-to-br from-green-600 via-green-700 to-green-800">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=1920&h=1080&fit=crop)'
          }}
        ></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 py-8">
          <h1 className="text-4xl md:text-6xl font-bold mb-4 animate-fadeInUp">
            Nutrición <span className="text-yellow-400 animate-pulse">BARF</span> para una vida más sana y feliz
          </h1>
          <p className="text-lg md:text-xl mb-6 text-green-100 max-w-3xl mx-auto">
            Alimento natural, crudo y balanceado para todas las razas y edades
          </p>
          <div className="space-y-3 sm:space-y-0 sm:space-x-4 sm:flex sm:justify-center">
            <Link
              to="/productos"
              className="inline-flex items-center px-6 py-3 text-base font-semibold text-green-900 rounded-lg transition-all duration-300 transform hover:scale-110 hover:shadow-2xl bg-gradient-to-r from-yellow-300 to-yellow-400 hover:from-yellow-400 hover:to-yellow-500"
            >
              <ShoppingCart className="w-6 h-6 mr-2" />
              Compra ahora
            </Link>
            <button className="inline-flex items-center border-2 border-white text-white px-6 py-3 rounded-lg text-base font-semibold transition-all duration-300 hover:bg-white hover:text-green-600 transform hover:scale-105 hover:shadow-xl">
              <a href="#composicion" className="hover:text-yellow-600">Conoce más sobre alimentos BARF</a>
            </button>
          </div>
        </div>
      </section>

      {/* Misión y Visión */}
      <section className="py-20 bg-gradient-to-br from-green-900 via-emerald-900 to-green-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-8 text-transparent bg-clip-text bg-gradient-to-r from-green-300 to-emerald-300">
              Nuestra Filosofía
            </h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="text-center p-8 bg-green-800/50 backdrop-blur-sm rounded-2xl shadow-xl border border-green-700">
              <div className="w-16 h-16 mx-auto mb-6 rounded-full flex items-center justify-center bg-gradient-to-r from-yellow-300 to-yellow-400">
                <Heart className="w-8 h-8 text-green-900" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-green-100">Nuestra Misión</h3>
              <p className="text-lg text-green-200 leading-relaxed">
                Elaboramos alimento natural de la más alta calidad bajo el esquema BARF, 
                promoviendo el cuidado y protección animal.
              </p>
            </div>
            <div className="text-center p-8 bg-green-800/50 backdrop-blur-sm rounded-2xl shadow-xl border border-green-700">
              <div className="w-16 h-16 mx-auto mb-6 rounded-full flex items-center justify-center bg-gradient-to-r from-yellow-300 to-yellow-400">
                <Award className="w-8 h-8 text-green-900" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-green-100">Nuestra Visión</h3>
              <p className="text-lg text-green-200 leading-relaxed">
                Mejorar la calidad de vida integral de las mascotas a través de 
                una alimentación natural y balanceada.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Beneficios de la Dieta BARF */}
      <section className="py-20 bg-gradient-to-r from-green-50 via-emerald-50 to-green-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-green-700 to-emerald-700">
              Beneficios de la Dieta BARF
            </h2>
            <p className="text-xl text-green-700 max-w-3xl mx-auto">
              La alimentación natural BARF ofrece beneficios únicos que transformarán la salud de tu mascota
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            <div className="text-center p-6 rounded-2xl shadow-xl bg-gradient-to-br from-green-100 to-emerald-200 hover:shadow-2xl transition-all duration-500 transform hover:scale-105">
              <div className="w-16 h-16 mx-auto mb-6 rounded-full flex items-center justify-center bg-gradient-to-r from-yellow-300 to-yellow-400">
                <Droplets className="w-8 h-8 text-green-900" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-green-800">Hidratación y Digestión</h3>
              <p className="text-green-700">Mayor hidratación natural y mejor salud digestiva para tu mascota.</p>
            </div>

            <div className="text-center p-6 rounded-2xl shadow-xl bg-gradient-to-br from-emerald-100 to-green-200 hover:shadow-2xl transition-all duration-500 transform hover:scale-105">
              <div className="w-16 h-16 mx-auto mb-6 rounded-full flex items-center justify-center bg-gradient-to-r from-yellow-300 to-yellow-400">
                <Heart className="w-8 h-8 text-green-900" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-green-800">Piel Sana y Pelo Brillante</h3>
              <p className="text-green-700">Nutrientes naturales que mejoran la apariencia del pelaje y la piel.</p>
            </div>

            <div className="text-center p-6 rounded-2xl shadow-xl bg-gradient-to-br from-green-100 to-emerald-200 hover:shadow-2xl transition-all duration-500 transform hover:scale-105">
              <div className="w-16 h-16 mx-auto mb-6 rounded-full flex items-center justify-center bg-gradient-to-r from-yellow-300 to-yellow-400">
                <Shield className="w-8 h-8 text-green-900" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-green-800">Refuerzo Inmune Natural</h3>
              <p className="text-green-700">Fortalece el sistema inmunológico de forma completamente natural.</p>
            </div>

            <div className="text-center p-6 rounded-2xl shadow-xl bg-gradient-to-br from-emerald-100 to-green-200 hover:shadow-2xl transition-all duration-500 transform hover:scale-105">
              <div className="w-16 h-16 mx-auto mb-6 rounded-full flex items-center justify-center bg-gradient-to-r from-yellow-300 to-yellow-400">
                <Zap className="w-8 h-8 text-green-900" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-green-800">Reducción de Alergias</h3>
              <p className="text-green-700">Ingredientes naturales que minimizan las reacciones alérgicas.</p>
            </div>

            <div className="text-center p-6 rounded-2xl shadow-xl bg-gradient-to-br from-green-100 to-emerald-200 hover:shadow-2xl transition-all duration-500 transform hover:scale-105">
              <div className="w-16 h-16 mx-auto mb-6 rounded-full flex items-center justify-center bg-gradient-to-r from-yellow-300 to-yellow-400">
                <CheckCircle className="w-8 h-8 text-green-900" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-green-800">Heces Menos Olorosas</h3>
              <p className="text-green-700">Mejor digestión resulta en menos gases y heces con menor olor.</p>
            </div>

            <div className="text-center p-8 rounded-2xl shadow-xl bg-gradient-to-br from-emerald-100 to-green-200 hover:shadow-2xl transition-all duration-500 transform hover:scale-105">
              <div className="w-16 h-16 mx-auto mb-6 rounded-full flex items-center justify-center bg-gradient-to-r from-yellow-300 to-yellow-400">
                <Award className="w-8 h-8 text-green-900" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-green-800">Reducción de Obesidad</h3>
              <p className="text-green-700">Alimentación balanceada que ayuda a mantener el peso ideal.</p>
            </div>
          </div>

          <div className="text-center">
            <button className="px-8 py-4 text-lg font-semibold text-green-900 rounded-lg transition-all duration-300 transform hover:scale-110 hover:shadow-2xl bg-gradient-to-r from-yellow-300 to-yellow-400 hover:from-yellow-400 hover:to-yellow-500">
              Descubre más beneficios
            </button>
          </div>
        </div>
      </section>

      {/* Composición del Producto */}
      <section id="composicion" className="py-20 bg-gradient-to-br from-green-900 via-emerald-900 to-green-800 relative overflow-hidden scroll-mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="text-white">
              <h2 className="text-4xl font-bold mb-8 text-transparent bg-clip-text bg-gradient-to-r from-green-300 to-emerald-300">
                Composición BARFUSS MIXTA
              </h2>
              <div className="grid grid-cols-2 gap-6 mb-8">
                <div className="bg-gradient-to-r from-yellow-300/20 to-yellow-400/20 backdrop-blur-sm p-4 rounded-lg text-center transform transition-all duration-300 hover:scale-105">
                  <div className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-yellow-400">15%</div>
                  <div className="text-sm">Proteína</div>
                </div>
                <div className="bg-gradient-to-r from-yellow-200/20 to-yellow-300/20 backdrop-blur-sm p-4 rounded-lg text-center transform transition-all duration-300 hover:scale-105">
                  <div className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-yellow-400">75%</div>
                  <div className="text-sm">Humedad</div>
                </div>
                <div className="bg-gradient-to-r from-yellow-300/20 to-yellow-400/20 backdrop-blur-sm p-4 rounded-lg text-center transform transition-all duration-300 hover:scale-105">
                  <div className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-yellow-400">5%</div>
                  <div className="text-sm">Grasa</div>
                </div>
                <div className="bg-gradient-to-r from-yellow-200/20 to-yellow-300/20 backdrop-blur-sm p-4 rounded-lg text-center transform transition-all duration-300 hover:scale-105">
                  <div className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-yellow-400">2%</div>
                  <div className="text-sm">Fibra</div>
                </div>
              </div>
              <div className="bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-sm p-6 rounded-lg mb-8 border border-white/20">
                <h4 className="text-xl font-semibold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-yellow-400">Ingredientes Principales:</h4>
                <p className="text-lg">Carne de res, pollo, huevo, remolacha y huesos molidos</p>
              </div>
              <div className="bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-sm p-4 rounded-lg border border-white/20">
                <p className="text-lg"><strong>Presentación:</strong> Empaque laminado con zipper de 500 g</p>
              </div>
            </div>
            <div className="text-center">
              <div className="transform transition-all duration-500 hover:scale-105">
                <img
                  src="/Barfuss.jpg"
                  alt="Producto Barfuss"
                  className="w-full max-w-md mx-auto rounded-2xl shadow-2xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cómo funciona la compra con código veterinario */}
      <section className="py-20 bg-gradient-to-br from-green-50 via-emerald-50 to-green-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-green-700 to-emerald-700">
              Compra con Código Veterinario
            </h2>
            <p className="text-xl text-green-700 max-w-3xl mx-auto">
              Accede a precios preferenciales con el código de tu veterinario de confianza
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-8 rounded-2xl shadow-xl transform transition-all duration-500 hover:scale-105 hover:shadow-2xl bg-gradient-to-br from-green-100 to-emerald-200">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center text-green-900 text-2xl font-bold bg-gradient-to-r from-yellow-300 to-yellow-400">
                1
              </div>
              <h3 className="text-2xl font-semibold mb-4 text-green-800">Pide tu código</h3>
              <p className="text-green-700 text-lg">
                Solicita tu código único a tu veterinario de confianza para acceder a precios especiales.
              </p>
            </div>

            <div className="text-center p-8 rounded-2xl shadow-xl transform transition-all duration-500 hover:scale-105 hover:shadow-2xl bg-gradient-to-br from-emerald-100 to-green-200">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center text-green-900 text-2xl font-bold bg-gradient-to-r from-yellow-300 to-yellow-400">
                2
              </div>
              <h3 className="text-2xl font-semibold mb-4 text-green-800">Compra online</h3>
              <p className="text-green-700 text-lg">
                Usa tu código durante la compra para obtener precios preferenciales y descuentos exclusivos.
              </p>
            </div>

            <div className="text-center p-8 rounded-2xl shadow-xl transform transition-all duration-500 hover:scale-105 hover:shadow-2xl bg-gradient-to-br from-green-100 to-emerald-200">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center text-green-900 text-2xl font-bold bg-gradient-to-r from-yellow-300 to-yellow-400">
                3
              </div>
              <h3 className="text-2xl font-semibold mb-4 text-green-800">Recibe y alimenta</h3>
              <p className="text-green-700 text-lg">
                Recibe tu pedido y dale a tu perro la mejor alimentación natural disponible.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonios */}
      <section className="py-20 bg-gradient-to-r from-green-50 via-emerald-50 to-green-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-green-700 to-emerald-700">
              Lo que dicen nuestros clientes
            </h2>
            <p className="text-xl text-green-700">
              Testimonios reales de familias que han transformado la vida de sus mascotas
            </p>
          </div>

          <div className="relative">
            <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-4xl mx-auto transform transition-all duration-500 hover:shadow-3xl">
              <div className="text-center mb-6">
                <div className="relative inline-block">
                  <img
                    src={testimonials[currentTestimonial].petImage}
                    alt="Mascota feliz"
                    className="w-20 h-20 rounded-full mx-auto mb-4 object-cover border-4 border-green-300"
                  />
                </div>
                <div className="flex justify-center mb-4">
                  {[...Array(testimonials[currentTestimonial].rating)].map((_, i) => (
                    <Star key={i} className="w-6 h-6 fill-current text-yellow-400" />
                  ))}
                </div>
                <p className="text-xl text-green-800 italic mb-6 leading-relaxed">
                  "{testimonials[currentTestimonial].text}"
                </p>
                <h4 className="text-lg font-semibold text-transparent bg-clip-text bg-gradient-to-r from-green-700 to-emerald-700">
                  {testimonials[currentTestimonial].name}
                </h4>
              </div>
            </div>

            <button
              onClick={prevTestimonial}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 w-12 h-12 rounded-full flex items-center justify-center text-green-900 shadow-xl transition-all duration-300 hover:scale-110 bg-gradient-to-r from-yellow-300 to-yellow-400 hover:from-yellow-400 hover:to-yellow-500"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <button
              onClick={nextTestimonial}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 w-12 h-12 rounded-full flex items-center justify-center text-green-900 shadow-xl transition-all duration-300 hover:scale-110 bg-gradient-to-r from-yellow-300 to-yellow-400 hover:from-yellow-400 hover:to-yellow-500"
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            <div className="flex justify-center mt-8 space-x-2">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentTestimonial(index)}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index === currentTestimonial 
                      ? 'bg-gradient-to-r from-yellow-300 to-yellow-400 scale-125' 
                      : 'bg-gray-300 hover:bg-gray-400'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-20 bg-gradient-to-br from-green-900 via-emerald-900 to-green-800 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">  
            Únete a la revolución <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-yellow-400">BARF</span> y transforma la vida de tu mascota
          </h2>
          <p className="text-xl text-green-100 mb-10 max-w-3xl mx-auto">
            Miles de perros ya disfrutan de una vida más saludable con Barfuss. 
            Dale a tu mejor amigo la nutrición que se merece.
          </p>
          <div className="space-y-4 sm:space-y-0 sm:space-x-6 sm:flex sm:justify-center">
            <Link
              to="/productos"
              className="inline-flex items-center px-10 py-4 text-xl font-semibold text-green-900 rounded-lg transition-all duration-300 transform hover:scale-110 hover:shadow-2xl bg-gradient-to-r from-yellow-300 to-yellow-400 hover:from-yellow-400 hover:to-yellow-500 shadow-xl"
            >
              <ShoppingCart className="w-6 h-6 mr-2" />
              Ordena ahora
            </Link>
            <a
              href="https://wa.me/593997961476"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center border-2 border-yellow-300 text-yellow-300 px-10 py-4 rounded-lg text-xl font-semibold transition-all duration-300 hover:bg-yellow-300 hover:text-green-900 transform hover:scale-105 hover:shadow-xl shadow-lg"
            >
              Contactar por WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;