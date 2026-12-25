import { useMemo, useState } from 'react';
import { TICKET_TOPICS } from '../../../core/matienda';

/** Respuestas del centro de ayuda. topic es una clave de TICKET_TOPICS: con ella se propone el tema al abrir un caso. */
export const GUIDES = [
  { topic: 'empezar', q: '¿Cómo creo mi tienda?', a: 'Crea tu cuenta, escribe el nombre de tu negocio, elige un color y di cómo quieres vender. Después sube tu primer producto y comparte el enlace desde Más → Compartir y QR.' },
  { topic: 'empezar', q: '¿Puedo cambiar el nombre, el color o la forma de vender?', a: 'Sí, cuando quieras, en Mi tienda. Casi todo se guarda solo. Si cambias el enlace de tu tienda te pedimos confirmar, porque el anterior deja de servir.' },
  { topic: 'empezar', q: '¿Puedo tener varias tiendas?', a: 'Sí. Toca el nombre de tu tienda, arriba a la derecha, y elige Crear otra tienda. Cada una tiene sus productos, pedidos y equipo aparte.' },
  { topic: 'productos', q: '¿Cómo subo muchos productos a la vez?', a: 'En Inventario descarga el Excel, llénalo y súbelo con el botón Subir Excel. Antes de guardar ves qué cambia y qué filas tienen un error. Los productos nuevos quedan en borrador para que les pongas foto.' },
  { topic: 'productos', q: 'Mi producto no aparece en la tienda', a: 'Revisa que esté Publicado: si dice Borrador o Archivado, solo lo ves tú. También confirma en Mi tienda → Ventas que la tienda esté abierta.' },
  { topic: 'productos', q: '¿Cómo manejo tallas y colores?', a: 'Al crear el producto, en Opciones, agrega las tallas o los colores que tengas. Cada combinación lleva sus propias unidades.' },
  { topic: 'pedidos', q: '¿Cómo me entero de un pedido nuevo?', a: 'Suena un aviso en el panel y te llega un correo. Para recibirlo con el navegador minimizado, toca la campana y luego Activar.' },
  { topic: 'pedidos', q: '¿Cómo le aviso al cliente que su pedido va en camino?', a: 'Abre el pedido y toca el botón del siguiente paso. Al cliente le llega un correo y lo ve en su página del pedido al instante.' },
  { topic: 'pagos', q: '¿Cómo cobro en línea?', a: 'En Mi tienda → Pagos prende Cobrar en línea. Tus clientes pagan con los medios que muestre la pasarela, como tarjeta, PSE o Nequi. El costo de cada pago lo ves ahí, en Costos y comisión.' },
  { topic: 'pagos', q: '¿Cómo retiro mi dinero?', a: 'En Billetera agrega tu cuenta: Nequi, Bre-B, Daviplata o una cuenta de ahorros. Después escribe cuánto quieres sacar. Los retiros los pide solo quien es dueño de la tienda.' },
  { topic: 'pagos', q: 'Un cliente pagó y no veo el pedido', a: 'Algunos pagos, como PSE, tardan en confirmarse. El pedido aparece cuando el banco lo aprueba. Si el dinero ya salió de la cuenta de tu cliente y pasó un día, abre un caso con la fecha, el valor y su correo.' },
  { topic: 'cuenta', q: '¿Cómo invito a alguien de mi equipo?', a: 'En Más → Equipo escribe su correo y elige qué puede hacer. Le llega una invitación que dura 7 días y debe entrar con ese mismo correo.' },
  { topic: 'cuenta', q: 'Olvidé mi contraseña', a: 'En la página de entrada toca Olvidé mi contraseña y escribe tu correo. Te enviamos un enlace para elegir otra. Si no llega, mira en spam.' },
  { topic: 'compra', q: 'Compré en una tienda y necesito ayuda', a: 'Abre el enlace de tu pedido, que te llegó por correo, y escríbele a la tienda desde ahí. Si perdiste el enlace, entra a la tienda y toca Mis compras. Si la tienda no responde, cuéntanos en un caso.' },
];

const plain = (value) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Lo que se busca y las respuestas que coinciden. */
export function useGuides() {
  const [q, setQ] = useState('');
  const found = useMemo(() => {
    const words = plain(q).split(/\s+/).filter((word) => word.length > 1);
    return words.length ? GUIDES.filter((item) => { const text = plain(`${item.q} ${item.a} ${TICKET_TOPICS[item.topic]}`); return words.every((word) => text.includes(word)); }) : GUIDES;
  }, [q]);
  return { q, setQ, found };
}
