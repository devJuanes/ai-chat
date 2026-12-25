/** Lo que vende cada tienda: arma la vista previa y las primeras categorías. */
export const TRADES = {
  ropa: { name: 'Ropa', art: 'hoodie', tint: '#ffe6e2', categories: ['Camisetas', 'Buzos', 'Pantalones'], items: [['tee', 'Camiseta oversize', 45900], ['hoodie', 'Buzo con capota', 119000], ['pants', 'Pantalón cargo', 98000], ['bag', 'Bolso de lona', 72000]] },
  calzado: { name: 'Calzado', art: 'shoe', tint: '#e0ebff', categories: ['Tenis', 'Botas', 'Sandalias'], items: [['shoe', 'Tenis urbanos', 189000], ['shoe', 'Tenis para correr', 235000, ['#e8306f', '#a81a4a', '#e6e5e2']], ['shoe', 'Tenis clásicos', 149000, ['#1fae54', '#0b7a3b', '#e6e5e2']], ['shoe', 'Botas bajas', 210000, ['#8a5a33', '#5e3a1d', '#3b2412']]] },
  accesorios: { name: 'Accesorios', art: 'bag', tint: '#dcf5e4', categories: ['Bolsos', 'Joyas', 'Gafas'], items: [['bag', 'Bolso de lona', 72000], ['bag', 'Bolso de fiesta', 135000, ['#e8306f', '#a81a4a']], ['bag', 'Morral pequeño', 98000, ['#2b7bff', '#1a4fb0']], ['bag', 'Bolso tejido', 84000, ['#e39a52', '#a86a2b']]] },
  comida: { name: 'Comida', art: 'burger', tint: '#ffefcf', categories: ['Platos', 'Postres', 'Bebidas'], items: [['burger', 'Hamburguesa doble', 28000], ['mug', 'Café de la casa', 7500], ['burger', 'Hamburguesa sencilla', 21000], ['mug', 'Chocolate caliente', 8000, ['#7a3a1d', '#542510', '#cfcdc8']]] },
  belleza: { name: 'Belleza', art: 'bottle', tint: '#ffe3ee', categories: ['Piel', 'Cabello', 'Maquillaje'], items: [['bottle', 'Crema hidratante', 42000], ['bottle', 'Champú natural', 36000, ['#1fae54', '#0b7a3b', '#fff']], ['bottle', 'Sérum de noche', 68000, ['#8650ff', '#4d25ab', '#fff']], ['bottle', 'Protector solar', 55000, ['#ffb400', '#c98500', '#fff']]] },
  tecnologia: { name: 'Tecnología', art: 'phone', tint: '#ebe3ff', categories: ['Celulares', 'Audio', 'Accesorios'], items: [['phone', 'Celular 128 GB', 899000], ['headset', 'Audífonos grandes', 189000], ['phone', 'Celular mini', 649000, ['#ff3d7f', '#1c2434', '#fff']], ['headset', 'Audífonos para jugar', 230000, ['#1fae54', '#17171b']]] },
  hogar: { name: 'Hogar', art: 'lamp', tint: '#fff2c9', categories: ['Decoración', 'Cocina', 'Plantas'], items: [['lamp', 'Lámpara de mesa', 89000], ['plant', 'Planta de interior', 45000], ['mug', 'Taza de cerámica', 25000], ['lamp', 'Lámpara azul', 94000, ['#2b7bff', '#1c2434']]] },
  libros: { name: 'Libros', art: 'box', tint: '#dff3f6', categories: ['Novelas', 'Infantiles', 'Papelería'], items: [['box', 'Novela', 58000], ['box', 'Libro para niños', 39000, ['#ff3d7f', '#a81a4a', '#ffd0e0']], ['box', 'Cuaderno argollado', 22000, ['#2b7bff', '#1a4fb0', '#cfe0ff']], ['box', 'Agenda', 35000, ['#1fae54', '#0b7a3b', '#d3f5df']]] },
  otro: { name: 'Otra cosa', art: 'box', tint: '#ececf1', categories: [], items: [['box', 'Tu producto', 50000], ['bag', 'Otro producto', 72000], ['mug', 'Uno más', 25000], ['plant', 'Y otro', 45000]] },
};

/** Colores para la tienda. Con los claros, el texto encima sale en negro. */
export const STORE_COLORS = ['#2563eb', '#ff5a1f', '#e11d48', '#db2777', '#7c3aed', '#0e8f9e', '#16a34a', '#facc15', '#18181b'];

const ART = [
  ['hoodie', /buzo|hoodie|sudadera|chaqueta|abrigo|sueter|saco/], ['pants', /pantalon|jean|short|jogger|leggin|falda/], ['shoe', /teni|zapat|bota|sandalia|tacon|calzado/],
  ['bag', /bols|morral|cartera|maleta|mochila|billetera/], ['tee', /camis|blusa|top|polo|vestido|ropa|body/], ['mug', /cafe|taza|mug|chocolate|bebida|jugo|\bte\b/], ['burger', /hamburg|perro|pizza|arepa|comida|combo|almuerzo|postre|torta/],
  ['bottle', /crema|champu|serum|perfume|jabon|aceite|locion|maquillaje|botella/], ['headset', /audifono|diadema|parlante/], ['phone', /celular|telefono|iphone|samsung|cargador|tablet|reloj|smart/], ['lamp', /lampara|luz|bombillo/], ['plant', /planta|flor|matera/],
];
/** Dibujo para un producto sin foto, según su nombre. */
export function artFor(name) {
  const text = String(name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  return ART.find(([, words]) => words.test(text))?.[0] || 'box';
}
