/**
 * Conexión en vivo. Cada cambio pasa por este servidor, así que él mismo avisa a quien esté mirando:
 * el equipo escucha la sala de su tienda y el cliente la de su pedido. El aviso solo dice qué cambió;
 * los datos se piden aparte, con los permisos de siempre.
 */
const rooms = new Map();
const MAX = 3000;
const BEAT = 25_000;
let total = 0;

/** Deja la respuesta abierta. `filter` decide qué avisos ve esta persona. Devuelve false si no hay cupo. */
export function listen(req, res, room, { filter = () => true, person = '', onOpen } = {}) {
  if (total >= MAX) return false;
  res.status(200).set({ 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
  res.flushHeaders();
  const client = { res, filter, person };
  if (!rooms.has(room)) rooms.set(room, new Set());
  const list = rooms.get(room);
  list.add(client);
  total += 1;
  const send = (event) => res.write(`data: ${JSON.stringify(event)}\n\n`);
  client.send = send;
  send({ type: 'listo' });
  const beat = setInterval(() => res.write(': \n\n'), BEAT);
  res.on('close', () => {
    clearInterval(beat);
    total -= 1;
    list.delete(client);
    if (!list.size) rooms.delete(room);
    if (person) emit(room, { type: 'equipo' });
  });
  onOpen?.();
  return true;
}

export function emit(room, event) {
  for (const client of rooms.get(room) || []) if (client.filter(event)) client.send(event);
}
export const storeRoom = (id) => `tienda:${id}`;
export const orderRoom = (id) => `pedido:${id}`;
/** Un caso del centro de ayuda. 'todos' es la sala de la administración. */
export const ticketRoom = (id) => `caso:${id}`;
/** Avisa a la tienda. type: pedidos, mensajes, productos, resenas, equipo, tienda, cupones o aviso. */
export const tell = (storeId, type, extra) => emit(storeRoom(storeId), { type, ...extra });
/** Cambió un pedido: lo saben la tienda y el cliente. */
export function tellOrder(order, type = 'pedidos') {
  tell(order.store_id, type, { id: order.id });
  emit(orderRoom(order.id), { type });
}
/** Personas con el panel abierto. */
export const online = (storeId) => new Set([...(rooms.get(storeRoom(storeId)) || [])].map((client) => client.person).filter(Boolean));
/** Hay alguien mirando este pedido. */
export const watching = (orderId) => watchingRoom(orderRoom(orderId));
export const watchingRoom = (room) => Boolean(rooms.get(room)?.size);
/** Corta la conexión de alguien que salió del equipo o cambió de permisos: al volver se revisa otra vez. */
export function kick(storeId, person) {
  for (const client of [...(rooms.get(storeRoom(storeId)) || [])]) if (client.person === person) client.res.end();
}
