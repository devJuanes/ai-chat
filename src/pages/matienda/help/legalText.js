import { SITE } from '../../../lib/site';

/**
 * Términos y privacidad de MaTienda. Describen lo que la aplicación hace de verdad: si cambia un cobro,
 * un retiro o un dato que se guarda, hay que cambiarlo aquí. Cada sección: [id, título, [párrafos o listas]].
 */
export const UPDATED = '25 de diciembre de 2026';

export const TERMS = {
  title: 'Términos de MaTienda',
  lead: 'Estas son las reglas para usar MaTienda, el servicio de MatByte S.A.S. (Matubyte), en Colombia, para crear un catálogo, una tienda en línea o un inventario. Al crear una cuenta o comprar en una tienda, las aceptas.',
  sections: [
    ['quienes', 'Quiénes participan', [
      ['Matubyte: hacemos y operamos MaTienda.', 'La tienda: la persona o el negocio que abre una cuenta para mostrar o vender sus productos.', 'El equipo: las personas que la tienda invita, cada una con los permisos que le dieron.', 'El cliente: quien mira una tienda, pide una cotización o compra. No necesita cuenta.'],
      'Matubyte no es quien vende los productos. La compra es un contrato entre el cliente y la tienda.',
    ]],
    ['cuenta', 'Tu cuenta', [
      'Debes ser mayor de edad y dar datos verdaderos. Si abres la tienda a nombre de una empresa, declaras que puedes hacerlo.',
      'Cuida tu contraseña: respondes por lo que se haga con tu cuenta y por las personas que invitas. Si crees que alguien más entró, cámbiala y escríbenos.',
    ]],
    ['tienda', 'Lo que le toca a la tienda', [
      ['Publicar precios, fotos, existencias y descripciones ciertas, con los impuestos incluidos.', 'Entregar lo que vendió, en el tiempo y la forma que ofreció.', 'Informar quién es, cómo contactarla y cuáles son sus garantías, cambios y devoluciones.', 'Expedir factura y pagar sus impuestos cuando le corresponda.', 'Usar los datos de sus clientes solo para atender sus compras, y cumplir la ley de protección de datos.'],
    ]],
    ['prohibido', 'Lo que no se puede vender ni hacer', [
      ['Productos ilegales, falsificados, robados o que necesiten un permiso que no tienes.', 'Armas, drogas, medicamentos con fórmula, animales protegidos y contenido sexual con menores.', 'Copiar marcas, fotos o textos de otros sin permiso.', 'Hacer pedidos o reseñas falsas, engañar a los clientes o mover dinero que no viene de una venta real.', 'Intentar entrar a cuentas ajenas, dañar el servicio o sacar datos de forma masiva.'],
      'Si esto pasa podemos ocultar el producto, cerrar la tienda o retener un pago mientras se revisa. Salvo que sea urgente o lo pida una autoridad, te avisamos antes por correo.',
    ]],
    ['pagos', 'Pagos en línea', [
      'Los pagos en línea los procesa Landa Pay, una pasarela de pagos. Matubyte recibe el dinero en su cuenta por encargo de la tienda y lo anota en la billetera de esa tienda.',
      'Cada pago tiene el costo de la pasarela y, si está activa, una comisión de MaTienda. Los dos se ven en el panel antes de prender el cobro en línea y en el detalle de cada venta. Una comisión nueva solo aplica a las ventas y los retiros que se hagan después del cambio.',
      'El pedido se crea cuando el pago queda aprobado. Lo que se paga contra entrega o se acuerda con la tienda lo recibe la tienda directamente.',
    ]],
    ['retiros', 'Retiros', [
      'Quien es dueño de la tienda puede pedir el retiro de su saldo disponible a Nequi, Bre-B, Daviplata o una cuenta de ahorros. La cuenta debe estar a nombre de la tienda o de su dueño.',
      'Revisamos cada retiro antes de enviarlo. Si los datos de la cuenta están mal o hay una venta en disputa, lo rechazamos con el motivo y el dinero vuelve a la billetera.',
      'Si a un cliente se le devuelve un pago, ese valor se descuenta del saldo de la tienda.',
    ]],
    ['cliente', 'Si compras en una tienda', [
      'Las garantías, los cambios y las devoluciones se piden a la tienda, desde la página de tu pedido o por su WhatsApp.',
      'En las compras a distancia la ley colombiana te da, por regla general, cinco días hábiles desde la entrega para arrepentirte. Hay excepciones, como los productos perecederos, los hechos a tu medida y los de uso personal.',
      'Si pagaste en línea y hubo fraude, no recibiste el producto o llegó mal, también puedes pedir la reversión del pago a la tienda y a tu banco. Hazlo dentro de los cinco días hábiles siguientes a que te enteraste.',
      'Si la tienda no te responde, abre un caso en el centro de ayuda. También puedes acudir a la Superintendencia de Industria y Comercio.',
    ]],
    ['contenido', 'Tu contenido', [
      'Tus fotos, textos y productos siguen siendo tuyos. Nos das permiso para guardarlos y mostrarlos solo con el fin de que tu tienda funcione, se comparta y aparezca en buscadores.',
      'MaTienda, su diseño y su código son de Matubyte.',
    ]],
    ['servicio', 'El servicio', [
      'Trabajamos para que MaTienda esté siempre disponible, pero puede tener pausas por mantenimiento o por fallas de terceros, como internet, el correo o la pasarela. No prometemos un número de ventas ni de visitas.',
      'Respondemos por los daños que causemos por nuestra culpa, según la ley. No respondemos por los productos que vende cada tienda. Nada de esto limita los derechos que la ley les da a los consumidores.',
    ]],
    ['cierre', 'Cerrar tu tienda', [
      'Puedes eliminar tu tienda cuando quieras desde Mi tienda. Antes debes retirar tu saldo. Al eliminarla se borran sus productos, pedidos y mensajes, y no se pueden recuperar: descarga antes lo que necesites para tu contabilidad.',
    ]],
    ['cambios', 'Cambios y ley aplicable', [
      'Si cambiamos algo importante de estos términos, te avisamos por correo o en el panel antes de que empiece a valer. Si no estás de acuerdo, puedes cerrar tu tienda.',
      'Se aplica la ley de Colombia.',
    ]],
  ],
};

export const PRIVACY = {
  title: 'Privacidad en MaTienda',
  lead: 'Aquí te contamos qué datos usa MaTienda, para qué y cómo pedir que los corrijamos o los borremos. Seguimos la Ley 1581 de 2012 de protección de datos de Colombia.',
  sections: [
    ['responsable', 'Quién responde por tus datos', [
      'MatByte S.A.S. (Matubyte), en Colombia, responde por los datos de las cuentas, los equipos y los casos de ayuda.',
      'Cada tienda responde por los datos de sus clientes. Matubyte los guarda y los procesa por encargo de esa tienda.',
    ]],
    ['datos', 'Qué datos guardamos', [
      ['Si tienes una tienda: tu nombre, tu correo y los datos del negocio, como logo, contacto y dirección, si los escribes.', 'Si pides retiros: el nombre de quien recibe y su cuenta o llave. La guardamos cifrada.', 'Si haces parte de un equipo: tu correo, tus permisos y los cambios que haces en la tienda.', 'Si compras o cotizas: tu nombre, WhatsApp, correo, la dirección de entrega si aplica, tus productos y los mensajes con la tienda.', 'Si pides ayuda: tu nombre, tu correo, lo que escribes y las fotos que envías.', 'Si visitas una tienda: contamos cuántas hay al día, sin guardar quién eres.'],
      'No vemos ni guardamos los datos de tu tarjeta ni la clave de tu banco: los escribes en la página de Landa Pay.',
    ]],
    ['uso', 'Para qué los usamos', [
      ['Mostrar la tienda, recibir pedidos y avisar cómo van.', 'Cobrar, llevar la billetera y pagar los retiros.', 'Enviar correos sobre tu cuenta, tus pedidos y tus mensajes.', 'Responder tus casos y cuidar el servicio de fraudes y abusos.', 'Cumplir la ley, por ejemplo guardar los registros de los pagos.'],
      'No vendemos tus datos.',
    ]],
    ['compartir', 'Con quién se comparten', [
      ['Con la tienda donde compras, para que te atienda.', 'Con Landa Pay, para procesar el pago.', 'Con los servicios que nos prestan alojamiento, base de datos y correo. Algunos pueden estar fuera de Colombia y deben protegerlos.', 'Con una autoridad, cuando la ley lo ordene.'],
      'Lo que una tienda publica, como sus productos, su contacto y sus reseñas, lo puede ver cualquiera. En las reseñas sale el nombre de quien opina.',
    ]],
    ['tiempo', 'Cuánto tiempo los guardamos', [
      'Los datos de tu tienda se quedan mientras exista. Si la eliminas, se borran con ella sus productos, pedidos y mensajes. Los registros que la ley nos pide conservar, como los de los pagos, los guardamos el tiempo que ella señale.',
      'Los datos de una compra que no se terminó de pagar se borran después de unos 15 días.',
    ]],
    ['derechos', 'Tus derechos', [
      ['Saber qué datos tuyos tenemos y para qué.', 'Corregirlos o actualizarlos.', 'Pedir que los borremos o retirar tu permiso, si la ley o un contrato no nos obligan a guardarlos.', 'Presentar una queja ante la Superintendencia de Industria y Comercio, después de pedírnoslo a nosotros.'],
      `Abre un caso en el centro de ayuda o escríbenos a ${SITE.supportEmail}. Las consultas las respondemos en máximo 10 días hábiles y los reclamos en máximo 15. Si compraste en una tienda, también puedes pedírselo a ella.`,
    ]],
    ['navegador', 'Lo que se guarda en tu navegador', [
      'Usamos el almacenamiento de tu navegador para mantener tu sesión, tu carrito, tus compras y tus preferencias. Si lo borras, solo se pierden en ese equipo.',
      'Podemos usar Google Analytics para saber cuántas personas entran y qué páginas visitan. Si activas los avisos, guardamos el código que permite enviarlos a tu navegador, y puedes apagarlos cuando quieras.',
    ]],
    ['menores', 'Menores de edad', ['MaTienda no está hecha para menores de edad. Si crees que uno nos dio sus datos, escríbenos y los borramos.']],
    ['cambios', 'Cambios', ['Si cambiamos algo importante, te avisamos por correo o en el panel. Arriba siempre está la fecha de la última versión.']],
  ],
};
