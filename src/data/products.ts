import { Product } from '../types';

export const products: Product[] = [
  {
    id: '1',
    name: 'Alimento Natural para Perros',
    description: 'Alimento Super Premium BARF, certificado por Agrocalidad y Buenas Prácticas de Manufactura. Mejora la digestión, fortalece el sistema inmunológico y cuida la salud dental.',
    precionormal: 3.08,
    preciopromocional: 2.50,
    image: 'https://tapiajump.com/barfuss_api/img/product_default.jpg',
    tamanio: [
      { nombre: 'Pequeño', dosis: '½ funda diaria' },
      { nombre: 'Mediano', dosis: '1 funda diaria' },
      { nombre: 'Grande', dosis: '2 fundas diarias' }
    ]
  }
];