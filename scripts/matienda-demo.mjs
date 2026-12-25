/**
 * Llena una tienda de MaTienda con 120 productos de muestra, para ver cómo se ve ya surtida.
 *
 *   npm run matienda:demo -- --para mi-tienda      los agrega a /t/mi-tienda (si ya estaban, los deja como al principio)
 *   npm run matienda:demo -- --quitar mi-tienda    los borra
 *
 * Solo toca lo que creó: sus ids empiezan por "demo-" y su código por "DEMO-". Los productos propios quedan como están.
 * Los nombres y precios son inventados. No trae ventas ni reseñas: eso solo sale de clientes de verdad.
 * Las fotos son de dummyjson.com, un catálogo público para demostraciones: se muestran desde allá, no se guardan aquí.
 */
import { pathToFileURL } from 'node:url';
import { slugify } from '../src/core/matienda.js';
import { insertAll, one, query, sql } from '../server/matienda/sql.js';

const SOURCE = 'https://dummyjson.com/products?limit=0&select=images,thumbnail';

// [número en dummyjson, nombre, precio en miles, precio normal en miles (0 = sin descuento), marca]
const CATALOG = {
  Celulares: ['tecnologia', [[123, 'Celular iPhone 13 Pro', 2890, 3490, 'Apple'], [124, 'Celular iPhone X', 1190, 1490, 'Apple'], [122, 'Celular iPhone 6', 390, 0, 'Apple'], [121, 'Celular iPhone 5s', 249, 320, 'Apple'], [133, 'Celular Galaxy S10', 1290, 1690, 'Samsung'], [132, 'Celular Galaxy S8', 790, 0, 'Samsung'], [131, 'Celular Galaxy S7', 520, 640, 'Samsung'], [126, 'Celular Oppo F19 Pro+', 980, 0, 'Oppo'], [125, 'Celular Oppo A57', 640, 790, 'Oppo'], [129, 'Celular Realme X', 720, 0, 'Realme'], [130, 'Celular Realme XT', 850, 990, 'Realme'], [128, 'Celular Realme C35', 480, 0, 'Realme'], [134, 'Celular Vivo S1', 690, 0, 'Vivo'], [136, 'Celular Vivo X21', 890, 1090, 'Vivo']]],
  Audio: ['tecnologia', [[100, 'Audífonos AirPods con estuche de carga', 489, 649, 'Apple'], [101, 'Audífonos de diadema AirPods Max plateados', 1890, 2390, 'Apple'], [107, 'Audífonos deportivos Beats Flex', 219, 289, 'Beats'], [103, 'Parlante HomePod Mini gris', 459, 0, 'Apple'], [99, 'Parlante inteligente Echo Plus', 389, 520, 'Amazon']]],
  Tecnología: ['tecnologia', [[78, 'Portátil MacBook Pro 14 pulgadas gris', 7490, 8290, 'Apple'], [79, 'Portátil Asus Zenbook doble pantalla', 6290, 0, 'Asus'], [81, 'Portátil Lenovo Yoga 920 convertible', 3990, 4790, 'Lenovo'], [82, 'Portátil Dell XPS 13', 5290, 0, 'Dell'], [80, 'Portátil Huawei Matebook X Pro', 4890, 5590, 'Huawei'], [159, 'Tablet iPad Mini', 1990, 2290, 'Apple'], [160, 'Tablet Galaxy Tab S8+', 2690, 0, 'Samsung'], [161, 'Tablet Galaxy Tab blanca', 1290, 1590, 'Samsung'], [106, 'Reloj inteligente Apple Watch dorado', 990, 1390, 'Apple'], [102, 'Cargador inalámbrico triple', 189, 260, 'Apple'], [104, 'Cargador rápido con cable', 69, 95, 'Apple'], [105, 'Batería magnética portátil', 249, 0, 'Apple'], [108, 'Estuche de silicona para iPhone', 49, 75, 'Apple'], [109, 'Monopod extensible para cámara', 59, 0, ''], [110, 'Aro de luz con soporte para celular', 89, 129, ''], [111, 'Palo para selfies con control', 39, 59, '']]],
  Mujer: ['ropa', [[177, 'Vestido largo negro de gala', 289, 389, 'Alba'], [178, 'Conjunto de corsé con falda', 219, 0, 'Alba'], [179, 'Corsé con falda negra', 189, 259, 'Alba'], [180, 'Vestido verde de verano', 129, 169, 'Alba'], [181, 'Traje rojo y negro', 349, 0, 'Alba'], [162, 'Vestido azul de vuelo', 119, 159, 'Alba'], [163, 'Vestido de flores para niña', 79, 0, 'Alba'], [164, 'Vestido gris casual', 99, 135, 'Alba'], [165, 'Vestido corto de fiesta', 109, 0, 'Alba'], [166, 'Vestido de cuadros escocés', 139, 189, 'Alba']]],
  Hombre: ['ropa', [[83, 'Camisa de cuadros azul y negra', 89, 119, 'Norte'], [84, 'Camiseta gamer estampada', 59, 0, 'Norte'], [85, 'Camisa leñadora manga larga', 99, 139, 'Norte'], [86, 'Camisa manga corta', 69, 0, 'Norte'], [87, 'Camisa de cuadros clásica', 79, 109, 'Norte']]],
  Zapatos: ['calzado', [[88, 'Tenis Air Jordan 1 rojos y negros', 589, 749, 'Nike'], [90, 'Tenis Future Rider', 329, 429, 'Puma'], [91, 'Tenis deportivos blancos con rojo', 279, 0, ''], [92, 'Tenis urbanos rojos', 259, 349, ''], [89, 'Guayos de béisbol', 299, 0, 'Nike'], [186, 'Tacones elegantes', 239, 320, 'Calvin Klein'], [187, 'Zapatos dorados de fiesta', 169, 0, 'Alba'], [189, 'Zapatos rojos de tacón', 149, 199, 'Alba'], [188, 'Zapatos Pampi cómodos', 119, 0, 'Pampi'], [185, 'Sandalias negras y cafés', 59, 85, 'Alba']]],
  Bolsos: ['accesorios', [[172, 'Bolso azul de mano', 149, 199, 'Alba'], [173, 'Bolso de cuero con correa', 289, 0, 'Heshe'], [174, 'Bolso de diseñador', 690, 890, 'Prada'], [175, 'Morral blanco de cuero sintético', 129, 179, 'Alba'], [176, 'Bolso negro clásico', 169, 0, 'Alba']]],
  'Relojes y joyas': ['accesorios', [[93, 'Reloj con correa de cuero café', 189, 259, 'Leal'], [94, 'Reloj clásico Master Collection', 3890, 0, 'Longines'], [97, 'Reloj de acero Datejust', 8900, 9900, 'Rolex'], [193, 'Reloj dorado para mujer', 329, 459, 'Leal'], [194, 'Reloj de pulsera para mujer', 159, 0, 'Leal'], [182, 'Aretes de cristal verde', 49, 79, 'Brisa'], [183, 'Aretes ovalados verdes', 39, 0, 'Brisa'], [184, 'Aretes tropicales', 35, 55, 'Brisa'], [154, 'Gafas de sol negras', 59, 89, 'Brisa'], [155, 'Gafas de sol clásicas', 55, 0, 'Brisa'], [156, 'Gafas verdes con negro', 65, 95, 'Brisa'], [157, 'Gafas de fiesta', 29, 0, 'Brisa']]],
  Belleza: ['belleza', [[1, 'Pestañina de volumen', 32, 48, 'Essence'], [2, 'Paleta de sombras con espejo', 59, 85, 'Glamour'], [3, 'Polvo compacto', 45, 0, 'Velvet'], [4, 'Labial rojo intenso', 29, 42, 'Chic'], [5, 'Esmalte rojo', 14, 0, 'Nail'], [6, 'Perfume CK One', 189, 259, 'Calvin Klein'], [7, 'Perfume Coco Noir', 489, 0, 'Chanel'], [8, 'Perfume J’adore', 459, 590, 'Dior'], [9, 'Perfume Dolce Shine', 329, 0, 'Dolce'], [10, 'Perfume Bloom', 389, 479, 'Gucci'], [119, 'Jabón corporal ultra humectante', 38, 52, 'Olay'], [120, 'Loción de cuerpo y cara para hombre', 29, 0, 'Vaseline'], [118, 'Jabón de manos natural', 24, 35, 'Attitude']]],
  Hogar: ['hogar', [[12, 'Sofá de tres puestos', 2890, 3590, 'Casa'], [11, 'Cama doble tapizada', 3190, 0, 'Casa'], [13, 'Mesa de noche en cerezo', 429, 549, 'Casa'], [14, 'Silla ejecutiva', 689, 890, 'Casa'], [47, 'Lámpara de mesa', 119, 165, 'Casa'], [43, 'Columpio decorativo', 159, 0, 'Casa'], [44, 'Portarretratos árbol familiar', 69, 99, 'Casa'], [45, 'Planta decorativa', 79, 0, 'Verde'], [46, 'Matera para interior', 35, 52, 'Verde']]],
  Cocina: ['hogar', [[51, 'Licuadora con vaso de vidrio', 179, 249, 'Chef'], [61, 'Batidora de mano', 119, 159, 'Chef'], [66, 'Horno microondas', 389, 490, 'Chef'], [56, 'Estufa eléctrica de un puesto', 139, 0, 'Chef'], [52, 'Wok de acero al carbón', 89, 125, 'Chef'], [68, 'Sartén antiadherente', 69, 0, 'Chef'], [71, 'Olla plateada con tapa de vidrio', 129, 179, 'Chef'], [53, 'Tabla para picar', 35, 0, 'Chef'], [64, 'Cuchillo de chef', 42, 65, 'Chef'], [73, 'Organizador de especias', 59, 0, 'Chef'], [65, 'Lonchera con divisiones', 39, 58, 'Chef'], [54, 'Exprimidor amarillo', 19, 0, 'Chef']]],
  Deportes: ['otro', [[140, 'Balón de baloncesto', 79, 109, 'Pro'], [147, 'Balón de fútbol', 85, 0, 'Pro'], [153, 'Balón de voleibol', 69, 95, 'Pro'], [137, 'Balón de fútbol americano', 89, 0, 'Pro'], [152, 'Raqueta de tenis', 189, 259, 'Pro'], [151, 'Pelota de tenis', 12, 0, 'Pro'], [139, 'Guante de béisbol', 119, 159, 'Pro'], [150, 'Bate metálico', 109, 0, 'Pro'], [149, 'Palo de golf', 199, 269, 'Pro']]],
};
const TEXT = {
  tecnologia: ['Listo para usar desde que lo sacas de la caja. Rinde bien todo el día y es fácil de configurar.', [['Garantía', '1 año'], ['Estado', 'Nuevo'], ['Incluye', 'Producto, manual y empaque']]],
  ropa: ['Tela suave y fresca, con buena caída. Va bien tanto para salir como para el día a día.', [['Material', 'Mezcla de algodón'], ['Horma', 'Regular']]],
  calzado: ['Suela que agarra bien y plantilla acolchada. Cómodos desde el primer día.', [['Suela', 'Goma'], ['Horma', 'Normal']]],
  accesorios: ['El detalle que completa la pinta. Liviano y con buenos acabados.', [['Garantía', '3 meses'], ['Incluye', 'Estuche']]],
  belleza: ['Fácil de aplicar y de larga duración. Un básico para tu rutina.', [['Uso', 'Diario'], ['Vencimiento', '24 meses']]],
  hogar: ['Práctico, resistente y fácil de limpiar. Queda bien en cualquier espacio.', [['Garantía', '6 meses'], ['Limpieza', 'Paño húmedo']]],
  otro: ['Hecho para entrenar en serio o para jugar con amigos el fin de semana.', [['Uso', 'Interior y exterior'], ['Garantía', '3 meses']]],
};
const SIZES = { ropa: ['S', 'M', 'L', 'XL'], calzado: ['36', '37', '38', '39', '40', '41', '42'] };

const chunks = (list, size) => Array.from({ length: Math.ceil(list.length / size) }, (_, index) => list.slice(index * size, (index + 1) * size));
/** Números siempre iguales para que la tienda no cambie cada vez que se rehace. */
function dice(seed) {
  let now = seed * 9301 + 49297;
  return (max) => { now = (now * 1103515245 + 12345) % 2147483648; return Math.floor((now / 2147483648) * max); };
}

async function photos() {
  const res = await fetch(SOURCE);
  if (!res.ok) throw new Error(`No se pudieron leer las fotos (${res.status}). Prueba en un rato.`);
  const { products } = await res.json();
  return new Map(products.map((item) => [item.id, item.images.filter((src) => src.startsWith('https://cdn.dummyjson.com/')).slice(0, 4)]));
}

/** Lo que creó este script en una tienda. */
const mark = (store) => `demo-${store.id.slice(0, 8)}-`;
async function find(slug) {
  const store = await one(sql`SELECT id, slug, name FROM matienda_stores WHERE slug = ${slug}`);
  if (!store) throw new Error(`No existe la tienda /t/${slug}.`);
  return store;
}

export async function removeDemo(slug) {
  const store = await find(slug); const like = `${mark(store)}%`;
  const gone = await query(sql`DELETE FROM matienda_products WHERE store_id = ${store.id} AND id LIKE ${like} RETURNING id`);
  // Una categoría de muestra se queda si la tienda ya guardó algo propio en ella.
  await query(sql`DELETE FROM matienda_categories c WHERE c.store_id = ${store.id} AND c.id LIKE ${like} AND NOT EXISTS (SELECT 1 FROM matienda_products p WHERE p.category_id = c.id)`);
  return gone.length;
}

export async function seedDemo(slug) {
  const store = await find(slug);
  const images = await photos();
  await removeDemo(slug);
  const own = await query(sql`SELECT id, name, position FROM matienda_categories WHERE store_id = ${store.id}`);
  // Enlace con el nombre; si ya está tomado, lleva el número de la muestra.
  const links = new Set((await query(sql`SELECT link FROM matienda_products WHERE store_id = ${store.id}`)).map((row) => row.link));
  const linkFor = (title, number) => { const base = slugify(title, 50); const link = links.has(base) ? `${base}-muestra-${number}` : base; links.add(link); return link; };
  const first = await one(sql`SELECT MIN(created_at) AS day FROM matienda_products WHERE store_id = ${store.id}`);
  // Más viejos que los propios, para que los de la tienda salgan de primeros.
  const start = first?.day ? new Date(first.day).getTime() - 3600000 : Date.now();
  let next = Math.max(-1, ...own.map((item) => Number(item.position))) + 1;
  const products = []; const variants = []; const categories = [];
  for (const [index, [name, [kind, rows]]] of Object.entries(CATALOG).entries()) {
    const known = own.find((item) => item.name.toLowerCase() === name.toLowerCase());
    const category = known?.id || `${mark(store)}cat-${index + 1}`;
    if (!known) { categories.push({ id: category, store_id: store.id, name, position: next }); next += 1; }
    for (const [number, title, price, before, brand] of rows) {
      const roll = dice(number); const id = `${mark(store)}${number}`; const sizes = SIZES[kind] || [];
      const parts = sizes.map((size, at) => ({ id: `${id}-${size}`, store_id: store.id, product_id: id, size, stock: roll(14), position: at }));
      const stock = parts.length ? parts.reduce((sum, item) => sum + item.stock, 0) : number % 23 === 0 ? 0 : roll(10) < 3 ? 1 + roll(5) : 8 + roll(60);
      variants.push(...parts);
      products.push({
        id, store_id: store.id, category_id: category, name: title, link: linkFor(title, number), brand, kind, size_name: sizes.length ? 'Talla' : '', sku: `DEMO-${String(number).padStart(3, '0')}`,
        description: TEXT[kind][0], specs: JSON.stringify(TEXT[kind][1]), price: price * 100000 - 10000, compare_price: before ? before * 100000 - 10000 : 0,
        stock, low_stock: 5, images: JSON.stringify(images.get(number) || []),
        // Mezcla las categorías en el orden de "más nuevos".
        created_at: new Date(start - ((number * 37) % 199) * 3600000 - number * 1000).toISOString(),
      });
    }
  }
  try {
    if (categories.length) await query(insertAll('matienda_categories', categories));
    for (const [table, rows] of [['matienda_products', products], ['matienda_variants', variants]]) for (const part of chunks(rows, 60)) await query(insertAll(table, part));
  } catch (err) {
    await removeDemo(slug);
    throw err;
  }
  return { products: products.length, categories: categories.length };
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const [way, slug] = process.argv.slice(2);
  try {
    if (!['--para', '--quitar'].includes(way) || !slug) throw new Error('Escribe la tienda: npm run matienda:demo -- --para mi-tienda, o --quitar mi-tienda');
    if (way === '--quitar') console.log(`Se quitaron ${await removeDemo(slug)} productos de muestra de /t/${slug}.`);
    else { const done = await seedDemo(slug); console.log(`Listo: /t/${slug} tiene ${done.products} productos de muestra más y ${done.categories} categorías nuevas.`); }
    process.exit(0);
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}
