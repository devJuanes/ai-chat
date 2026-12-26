import express from 'express';
import { listCustomers } from './customers.js';
import { listProfits, productProfit } from './profits.js';
import * as orders from './orders.js';
import * as products from './products.js';
import * as shop from './public.js';
import * as reviews from './reviews.js';
import { sendCard } from './cards.js';
import * as stores from './stores.js';
import * as team from './team.js';
import * as coupons from './coupons.js';
import { listActivity } from './activity.js';
import { listen, orderRoom, storeRoom, tell, ticketRoom } from './live.js';
import { forget } from './options.js';
import { dropPush, pushKey, savePush } from './push.js';
import { fail, query, sql } from './sql.js';
import { saveImage, sendImage } from './uploads.js';
import { clientIp, tooMany } from './util.js';
import * as money from './wallet.js';
import * as support from './support.js';

const TEN_MIN = 10 * 60 * 1000;

function reply(work, status = 200) {
  return async (req, res) => {
    try {
      res.status(status).json(await work(req));
    } catch (err) {
      if (!err.status) console.warn('[matienda]', req.method, req.path, err?.message || err);
      res.status(err.status || 500).json({ error: { message: err.status ? err.message : 'No pudimos completar esto. Inténtalo de nuevo.', code: err.code } });
    }
  };
}

/** Van antes del control de acceso: las usa cualquiera que abra una tienda. */
export function registerPublicStoreRoutes(app) {
  const base = '/api/matienda/public';
  const limit = (name, max, message) => (req) => { if (tooMany(`${name}:${clientIp(req)}`, max, TEN_MIN)) throw fail(message, 429); };
  const orderLimit = limit('order', 20, 'Hiciste muchos pedidos seguidos. Espera unos minutos.');
  const writeLimit = limit('write', 40, 'Vas muy rápido. Espera unos minutos.');
  const findLimit = limit('find', 15, 'Hiciste muchos intentos. Espera unos minutos.');
  const photoLimit = limit('photo', 12, 'Enviaste muchas fotos seguidas. Espera unos minutos.');
  const visitor = (req) => `${clientIp(req)}|${String(req.headers['user-agent'] || '').slice(0, 120)}`;

  app.get('/api/matienda/img/:file', sendImage);
  app.get([`${base}/og/:slug.jpg`, `${base}/og/:slug/:id.jpg`, `${base}/og/:slug/c/:category.jpg`], sendCard);
  // El mapa del sitio de todas las tiendas y el de cada una. Siempre al día: sale de la base.
  const map = (work) => async (req, res) => {
    try { res.type('application/xml').set('Cache-Control', 'public, max-age=3600').send(await work(req)); } catch (err) { res.status(err.status || 503).end(); }
  };
  app.get('/tiendas-sitemap.xml', map(() => shop.shopsSitemap()));
  app.get('/t/:slug/sitemap.xml', map((req) => shop.shopSitemap(req.params.slug)));
  // ?vista=1 es la vista previa del panel: no cuenta como visita.
  app.get(`${base}/stores/:slug`, reply((req) => shop.storefront(req.params.slug, req.query.vista ? '' : visitor(req))));
  app.post(`${base}/stores/:slug/reviews`, reply((req) => { writeLimit(req); return reviews.addStoreReview(req.params.slug, req.body || {}); }, 201));
  app.post(`${base}/stores/:slug/coupon`, reply(async (req) => { writeLimit(req); return orders.checkCoupon(await shop.openStore(req.params.slug), req.body || {}); }));
  app.post(`${base}/stores/:slug/find`, reply(async (req) => { findLimit(req); return orders.findPurchase(await shop.openStore(req.params.slug), req.body || {}); }));
  app.post(`${base}/stores/:slug/purchases`, reply(async (req) => orders.purchases(await shop.openStore(req.params.slug), req.body || {})));
  app.post(`${base}/stores/:slug/recover`, reply(async (req) => { findLimit(req); return orders.mailPurchases(await shop.openStore(req.params.slug), req.body || {}); }));
  app.get(`${base}/stores/:slug/products/:id`, reply((req) => shop.productPage(req.params.slug, req.params.id, visitor(req))));
  app.post(`${base}/stores/:slug/products/:id/reviews`, reply((req) => { writeLimit(req); return reviews.addReview(req.params.slug, req.params.id, req.body || {}); }, 201));
  app.post(`${base}/stores/:slug/products/:id/mine`, reply((req) => reviews.canRate(req.params.slug, req.params.id, req.body || {})));
  app.post(`${base}/stores/:slug/orders`, reply(async (req) => {
    // Campo invisible para las personas: solo lo llenan los robots.
    if (req.body?.website) throw fail('No pudimos recibir el pedido.');
    orderLimit(req);
    return orders.placeOrder(await shop.openStore(req.params.slug), req.body || {});
  }, 201));
  app.get(`${base}/orders/:token`, reply((req) => orders.trackOrder(req.params.token)));
  app.post(`${base}/orders/:token/messages`, reply((req) => { writeLimit(req); return orders.clientMessage(req.params.token, req.body || {}); }, 201));
  app.get(`${base}/orders/:token/live`, async (req, res) => {
    try {
      const id = await orders.orderIdOf(req.params.token);
      if (!listen(req, res, orderRoom(id))) res.status(503).end();
    } catch (err) { res.status(err.status || 500).end(); }
  });
  app.post(`${base}/orders/:token/read`, reply((req) => orders.readByClient(req.params.token)));
  app.post(`${base}/orders/:token/typing`, reply((req) => orders.typingClient(req.params.token)));
  app.post(`${base}/orders/:token/images`, express.raw({ type: ['image/*', 'application/octet-stream'], limit: '6mb' }), reply(async (req) => { photoLimit(req); await orders.orderIdOf(req.params.token); return saveImage(req.body); }, 201));
  app.post(`${base}/orders/:token/pay`, reply((req) => { writeLimit(req); return orders.payOrder(req.params.token); }));
  app.post(`${base}/orders/:token/verify`, reply((req) => { writeLimit(req); return orders.verifyPayment(req.params.token, req.body?.id); }));
  app.get(`${base}/checkouts/:token`, reply((req) => orders.checkoutState(req.params.token)));
  app.post(`${base}/checkouts/:token/verify`, reply((req) => { writeLimit(req); return orders.verifyCheckout(req.params.token, req.body?.id); }));
  app.post(`${base}/checkouts/:token/pay`, reply((req) => { writeLimit(req); return orders.payCheckout(req.params.token); }));
  // Aviso de Landa Pay. La firma se calcula sobre el cuerpo crudo, que guarda server/index.js.
  app.post(`${base}/landapay`, reply((req) => orders.landaEvent(req.rawBody, req.get('Landa-Signature'))));
  // Centro de ayuda: el enlace del caso es la llave, con cuenta o sin ella.
  const ticket = `${base}/tickets/:token`;
  app.post(`${base}/tickets`, reply((req) => {
    if (req.body?.website) throw fail('No pudimos recibir tu mensaje.');
    findLimit(req);
    return support.openTicket(req.body || {});
  }, 201));
  app.get(ticket, reply((req) => support.readTicket(req.params.token)));
  app.post(`${ticket}/messages`, reply((req) => { writeLimit(req); return support.writeTicket(req.params.token, req.body || {}); }, 201));
  app.post(`${ticket}/read`, reply((req) => support.seenByUser(req.params.token)));
  app.post(`${ticket}/solve`, reply((req) => { writeLimit(req); return support.solveTicket(req.params.token); }));
  app.post(`${ticket}/images`, express.raw({ type: ['image/*', 'application/octet-stream'], limit: '6mb' }), reply(async (req) => { photoLimit(req); await support.ticketIdOf(req.params.token); return saveImage(req.body); }, 201));
  app.get(`${ticket}/live`, async (req, res) => {
    try {
      const id = await support.ticketIdOf(req.params.token);
      if (!listen(req, res, ticketRoom(id))) res.status(503).end();
    } catch (err) { res.status(err.status || 500).end(); }
  });
  app.post(`${base}/invite`, reply((req) => { writeLimit(req); return team.readInvite(String(req.body?.token || '')); }));
}

/** Panel. El control de acceso ya dejó el perfil en req.profile. */
export function registerMatiendaRoutes(app, { sendMail }) {
  orders.setMailer(sendMail);
  money.setWalletMailer(sendMail);
  support.setSupportMailer(sendMail);
  const base = '/api/matienda';
  const mine = `${base}/stores/:storeId`;
  /** need: el permiso que hace falta; con varios, basta uno. Vacío = cualquiera del equipo. */
  const guard = (need, work, status) => reply(async (req) => {
    const ctx = await stores.access(req.params.storeId, req.profile.id);
    const list = [need].flat().filter(Boolean);
    if (list.length && !list.some(ctx.can)) throw fail('No tienes permiso para esto. Pídeselo a quien administra la tienda.', 403);
    return work(ctx, req);
  }, status);

  app.get(`${base}/stores`, reply(async (req) => ({ stores: await stores.listStores(req.profile.id) })));
  app.post(`${base}/stores`, reply((req) => stores.createStore(req.profile, req.body || {}, sendMail), 201));
  app.post(`${base}/invites/accept`, reply((req) => team.acceptInvite(req.profile, String(req.body?.token || ''))));

  app.get(`${base}/push`, reply(() => pushKey()));
  app.post(`${base}/push`, reply((req) => savePush(req.profile.id, req.body || {}), 201));
  app.post(`${base}/push/off`, reply((req) => dropPush(req.profile.id, req.body || {})));

  // Lo que cada quien escucha depende de sus permisos.
  const HEARS = { pedidos: ['pedidos', 'mensajes'], mensajes: ['pedidos', 'mensajes'], escribe: ['mensajes'], resenas: ['resenas'], billetera: ['billetera'] };
  app.get(`${mine}/live`, async (req, res) => {
    try {
      const ctx = await stores.access(req.params.storeId, req.profile.id);
      const { id } = ctx.store;
      const filter = (event) => (event.type === 'aviso' ? ctx.can(event.permission) : !HEARS[event.type] || HEARS[event.type].some(ctx.can));
      const onOpen = () => { query(sql`UPDATE matienda_members SET last_seen = NOW() WHERE id = ${ctx.member.id}`).catch(() => {}); tell(id, 'equipo'); };
      if (!listen(req, res, storeRoom(id), { filter, person: ctx.member.user_id, onOpen })) res.status(503).end();
    } catch (err) { res.status(err.status || 500).end(); }
  });

  app.get(`${base}/tickets`, reply((req) => support.myTickets(req.profile)));
  app.post(`${base}/tickets`, reply(async (req) => {
    const store = req.body?.store ? (await stores.access(String(req.body.store), req.profile.id)).store : null;
    return support.openTicket(req.body || {}, { profile: req.profile, store });
  }, 201));
  app.get(`${base}/admin/tickets`, reply((req) => support.listTickets(req.profile, req.query)));
  app.get(`${base}/admin/tickets-live`, async (req, res) => {
    try {
      await money.onlyAdmin(req.profile);
      if (!listen(req, res, ticketRoom('todos'))) res.status(503).end();
    } catch (err) { res.status(err.status || 500).end(); }
  });
  app.post(`${base}/admin/images`, express.raw({ type: ['image/*', 'application/octet-stream'], limit: '6mb' }), reply(async (req) => { await money.onlyAdmin(req.profile); return saveImage(req.body); }, 201));
  app.get(`${base}/admin/tickets/:id`, reply((req) => support.adminTicket(req.profile, req.params.id)));
  app.post(`${base}/admin/tickets/:id/messages`, reply((req) => support.answerTicket(req.profile, req.params.id, req.body || {}), 201));
  app.post(`${base}/admin/tickets/:id/status`, reply((req) => support.moveTicket(req.profile, req.params.id, req.body || {})));
  app.post(`${base}/admin/tickets/:id/read`, reply((req) => support.seenByAdmin(req.profile, req.params.id)));

  app.get(`${base}/admin/payouts`, reply((req) => money.listPayouts(req.profile, req.query)));
  app.put(`${base}/admin/fees`, reply((req) => money.saveFees(req.profile, req.body || {})));
  app.get(`${mine}/fees`, guard('pagos', () => money.rates()));
  app.post(`${base}/admin/payouts/:id`, reply((req) => money.closePayout(req.profile, req.params.id, req.body || {})));
  app.get(`${mine}/wallet`, guard('billetera', (ctx, req) => money.wallet(ctx, req.query)));
  app.put(`${mine}/wallet/account`, guard('billetera', (ctx, req) => money.saveAccount(ctx, req.body || {})));
  app.post(`${mine}/wallet/payouts`, guard('billetera', (ctx, req) => {
    if (tooMany(`payout:${req.profile.id}`, 10, TEN_MIN)) throw fail('Hiciste muchos intentos. Espera unos minutos.', 429);
    return money.askPayout(ctx, req.body || {});
  }, 201));

  app.get(`${mine}/overview`, guard('', (ctx) => stores.overview(ctx)));
  app.get(`${mine}/pulse`, guard('', async (ctx, req) => { const [pulse, help] = await Promise.all([stores.pulse(ctx), support.supportCount(req.profile.id)]); return { ...pulse, ...help }; }));
  app.post(`${mine}/seen`, guard('', (ctx, req) => stores.markSeen(ctx, req.body || {})));
  app.patch(mine, guard('tienda', (ctx, req) => stores.updateStore(ctx, req.body || {})));
  app.patch(`${mine}/payments`, guard('pagos', (ctx, req) => stores.updatePayments(ctx, req.body || {})));
  app.post(`${mine}/delete`, guard('', (ctx, req) => stores.deleteStore(ctx, req.body || {})));
  app.post(`${mine}/images`, express.raw({ type: ['image/*', 'application/octet-stream'], limit: '6mb' }), guard(['productos', 'tienda', 'mensajes'], (_ctx, req) => saveImage(req.body), 201));

  app.get(`${mine}/products`, guard('', (ctx, req) => products.listProducts(ctx, req.query)));
  app.get(`${mine}/showcase`, guard('tienda', (ctx) => products.showcase(ctx)));
  app.get(`${mine}/product-meta`, guard('', (ctx) => products.productMeta(ctx)));
  app.post(`${mine}/products`, guard('productos', (ctx, req) => products.createProduct(ctx, req.body || {}), 201));
  app.post(`${mine}/products/bulk`, guard(['productos', 'borrar'], (ctx, req) => products.bulkProducts(ctx, req.body || {})));
  app.get(`${mine}/products/:id`, guard('', (ctx, req) => products.getProduct(ctx, req.params.id)));
  app.put(`${mine}/products/:id`, guard('productos', (ctx, req) => products.updateProduct(ctx, req.params.id, req.body || {})));
  app.patch(`${mine}/products/:id/status`, guard('productos', (ctx, req) => products.setStatus(ctx, req.params.id, req.body || {})));
  app.delete(`${mine}/products/:id`, guard('borrar', (ctx, req) => products.deleteProduct(ctx, req.params.id)));
  app.post(`${mine}/products/:id/stock`, guard('inventario', (ctx, req) => products.moveStock(ctx, req.params.id, req.body || {})));
  app.get(`${mine}/moves`, guard('inventario', async (ctx, req) => ({ items: await products.listMoves(ctx, req.query.product) })));
  app.get(`${mine}/inventory`, guard('inventario', (ctx) => products.inventory(ctx)));
  app.post(`${mine}/inventory/import`, guard('inventario', (ctx, req) => products.importInventory(ctx, req.body || {})));
  app.post(`${mine}/options/forget`, guard('productos', (ctx, req) => forget(ctx, req.body || {})));
  app.post(`${mine}/categories`, guard('productos', (ctx, req) => products.saveCategory(ctx, null, req.body || {}), 201));
  app.patch(`${mine}/categories/:id`, guard('productos', (ctx, req) => products.saveCategory(ctx, req.params.id, req.body || {})));
  app.delete(`${mine}/categories/:id`, guard('productos', (ctx, req) => products.deleteCategory(ctx, req.params.id)));

  app.get(`${mine}/profits`, guard('pedidos', (ctx, req) => listProfits(ctx, req.query)));
  app.get(`${mine}/products/:id/profit`, guard('pedidos', (ctx, req) => productProfit(ctx, req.params.id)));
  // Categorías publicadas: con ellas se arma el texto automático para Google y WhatsApp.
  app.get(`${mine}/seo`, guard('', async (ctx) => ({ categories: await shop.openCategories(ctx.store.id) })));
  app.get(`${mine}/customers`, guard('pedidos', (ctx, req) => listCustomers(ctx, req.query)));
  app.get(`${mine}/orders`, guard('pedidos', (ctx, req) => orders.listOrders(ctx, req.query)));
  app.get(`${mine}/orders/:id`, guard(['pedidos', 'mensajes'], (ctx, req) => orders.getOrder(ctx, req.params.id)));
  app.post(`${mine}/orders/:id/status`, guard('pedidos', (ctx, req) => orders.moveOrder(ctx, req.params.id, req.body || {})));
  app.post(`${mine}/orders/:id/payment`, guard('pedidos', (ctx, req) => orders.setPayment(ctx, req.params.id, req.body || {})));
  app.post(`${mine}/orders/:id/quote`, guard('pedidos', (ctx, req) => orders.quoteOrder(ctx, req.params.id, req.body || {})));
  app.post(`${mine}/orders/:id/messages`, guard('mensajes', (ctx, req) => orders.replyOrder(ctx, req.params.id, req.body || {}), 201));
  app.post(`${mine}/orders/:id/read`, guard('mensajes', (ctx, req) => orders.readByStore(ctx, req.params.id)));
  app.post(`${mine}/orders/:id/typing`, guard('mensajes', (ctx, req) => orders.typingStore(ctx, req.params.id)));
  app.get(`${mine}/inbox`, guard('mensajes', async (ctx) => ({ items: await orders.inbox(ctx) })));

  app.get(`${mine}/reviews`, guard('resenas', async (ctx) => { const [items, store] = await Promise.all([products.listReviews(ctx), products.listStoreReviews(ctx)]); return { items, store }; }));

  app.get(`${mine}/coupons`, guard('tienda', (ctx) => coupons.listCoupons(ctx)));
  app.post(`${mine}/coupons`, guard('tienda', (ctx, req) => coupons.saveCoupon(ctx, null, req.body || {}), 201));
  app.put(`${mine}/coupons/:id`, guard('tienda', (ctx, req) => coupons.saveCoupon(ctx, req.params.id, req.body || {})));
  app.patch(`${mine}/coupons/:id`, guard('tienda', (ctx, req) => coupons.toggleCoupon(ctx, req.params.id, req.body || {})));
  app.delete(`${mine}/coupons/:id`, guard('tienda', (ctx, req) => coupons.deleteCoupon(ctx, req.params.id)));
  app.patch(`${mine}/reviews/:id`, guard('resenas', (ctx, req) => products.hideReview(ctx, req.params.id, req.body || {})));

  app.get(`${mine}/team`, guard('equipo', (ctx) => team.listTeam(ctx)));
  app.get(`${mine}/activity`, guard('equipo', (ctx, req) => listActivity(ctx, req.query)));
  app.post(`${mine}/invites`, guard('equipo', (ctx, req) => {
    if (tooMany(`invite:${req.profile.id}`, 20, 60 * 60 * 1000)) throw fail('Enviaste muchas invitaciones. Espera una hora.', 429);
    return team.invite(ctx, req.body || {}, sendMail);
  }, 201));
  app.delete(`${mine}/invites/:id`, guard('equipo', (ctx, req) => team.cancelInvite(ctx, req.params.id)));
  app.patch(`${mine}/members/:id`, guard('equipo', (ctx, req) => team.updateMember(ctx, req.params.id, req.body || {})));
  app.delete(`${mine}/members/:id`, guard('equipo', (ctx, req) => team.removeMember(ctx, req.params.id)));
}
