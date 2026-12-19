import { storeConfig, isConfiguredValue } from '../config/store';

export type LegalDocSlug = 'terminos' | 'privacidad' | 'envios' | 'cookies';

export interface LegalSection {
  id: string;
  number: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface CookieTableRow {
  name: string;
  category: 'Esencial' | 'Analítica' | 'Marketing';
  provider: string;
  purpose: string;
  duration: string;
}

export interface LegalDocumentData {
  slug: LegalDocSlug;
  shortTitle: string;
  title: string;
  summary: string;
  sections: LegalSection[];
  cookieTable?: CookieTableRow[];
}

const contactChannelText = isConfiguredValue(storeConfig.legalEmail)
  ? `WhatsApp oficial (${storeConfig.whatsappDisplay}), Instagram (${storeConfig.instagramHandle}) o correo electrónico (${storeConfig.legalEmail})`
  : `WhatsApp oficial (${storeConfig.whatsappDisplay}) o Instagram (${storeConfig.instagramHandle})`;

const taxIdClause = isConfiguredValue(storeConfig.legalTaxId)
  ? ` Identificación fiscal (RIF): ${storeConfig.legalTaxId}.`
  : '';

export const LEGAL_DOCUMENTS: Record<LegalDocSlug, LegalDocumentData> = {
  terminos: {
    slug: 'terminos',
    shortTitle: 'Términos y Condiciones',
    title: 'Términos y Condiciones de Uso y Compra',
    summary:
      'Regulan el acceso al catálogo digital de ATempo, las solicitudes de pedido por WhatsApp, el alcance territorial en Venezuela y el uso de marcas de terceros.',
    sections: [
      {
        id: 'identificacion',
        number: '01',
        heading: 'Identificación del Comercio y Alcance Territorial',
        paragraphs: [
          `El presente sitio web es operado por ${storeConfig.storeName}, ${storeConfig.legalEntityType}, con sede operativa en ${storeConfig.storeCity}.${taxIdClause}`,
          'Todas las ofertas, consultas y despachos gestionados a través de esta plataforma están dirigidos exclusivamente a compradores ubicados dentro de la República Bolivariana de Venezuela. Al navegar en el sitio o enviar una solicitud de pedido, declaras ser mayor de 18 años y aceptar íntegramente estos términos.',
        ],
      },
      {
        id: 'naturaleza-catalogo',
        number: '02',
        heading: 'Naturaleza Informativa del Catálogo y Proceso de Compra',
        paragraphs: [
          `La página web de ${storeConfig.storeName} funciona como un catálogo informativo con selección temporal en carrito y no procesa pagos automáticos ni almacena datos de tarjetas bancarias.`,
          'El envío de una lista de relojes desde el carrito hacia nuestro WhatsApp oficial constituye una solicitud de verificación de disponibilidad y cotización, no una venta cerrada. La compraventa se perfecciona únicamente cuando un asesor de ATempo confirma existencia física, precio vigente, modalidad de pago y datos de envío por escrito en el chat oficial, conforme a la validez jurídica reconocida por el Decreto con Fuerza de Ley sobre Mensajes de Datos y Firmas Electrónicas de Venezuela.',
        ],
        bullets: [
          'La disponibilidad mostrada en la web es referencial y se confirma antes de recibir cualquier pago.',
          'Los pagos solo deben realizarse a cuentas o instrumentos confirmados directamente desde nuestro número oficial de WhatsApp.',
          'En operaciones expresadas en divisas o su equivalente en bolívares, el monto final y la tasa de referencia aplicable se informan de manera transparente antes de concretar el pago.',
        ],
      },
      {
        id: 'especificaciones-imagenes',
        number: '03',
        heading: 'Especificaciones Técnicas, Fotografía y Resistencia al Agua',
        paragraphs: [
          'Procuramos que las fotografías de estudio y descripciones técnicas (movimiento de cuarzo o mecánico automático, tipo de correa, manecillas luminosas y materiales) representen fielmente cada pieza. Pueden existir ligeras variaciones de tonalidad según la calibración de pantalla de cada dispositivo.',
          'Salvo indicación expresa en la ficha técnica, los relojes de colección con clasificación 3 ATM resisten únicamente salpicaduras cotidianas y lluvia ligera. No son aptos para ducharse, nadar, sumergirse ni exponerse a vapor o agua caliente.',
        ],
      },
      {
        id: 'propiedad-intelectual',
        number: '04',
        heading: 'Propiedad Intelectual y Aviso de Marcas de Terceros',
        paragraphs: [
          'El diseño de esta página web, los textos originales, la identidad visual y el nombre comercial ATempo pertenecen a sus titulares y están protegidos frente a reproducción o uso comercial no autorizado.',
          'ATempo opera como tienda y distribuidor independiente de piezas originales. Las marcas comerciales mencionadas en el catálogo —incluyendo POEDAGAR y WINNER— son marcas registradas pertenecientes a sus respectivos propietarios; su mención tiene carácter estrictamente descriptivo e identificativo de los productos comercializados y no implica afiliación societaria ni representación exclusiva con sus fabricantes.',
        ],
      },
      {
        id: 'limitacion-responsabilidad',
        number: '05',
        heading: 'Limitación de Responsabilidad y Jurisdicción',
        paragraphs: [
          'ATempo no será responsable por interrupciones temporales de internet, caídas de plataformas externas (como WhatsApp o Instagram) ni por retrasos atribuibles a fuerza mayor o a empresas de encomienda de terceros una vez consignado el paquete.',
          'Estos términos se interpretan conforme a las leyes vigentes de la República Bolivariana de Venezuela. Para cualquier aclaratoria o reclamo amistoso, el cliente podrá comunicarse directamente por nuestros canales oficiales.',
        ],
      },
    ],
  },

  envios: {
    slug: 'envios',
    shortTitle: 'Envíos y No Devoluciones',
    title: 'Política de Envíos, Revisión Previa y No Devoluciones',
    summary:
      'Establece el protocolo obligatorio de verificación en foto y video antes del despacho, los plazos de entrega nacional y las condiciones estrictas de venta final.',
    sections: [
      {
        id: 'cobertura-plazos',
        number: '01',
        heading: 'Cobertura Nacional y Tiempos de Despacho',
        paragraphs: [
          `Realizamos envíos exclusivamente dentro de Venezuela (${storeConfig.shippingPolicy}) mediante agencias de encomienda nacionales acordadas previamente con el comprador en WhatsApp.`,
          'El despacho se procesa una vez verificado y confirmado el pago. Los tiempos estimados de tránsito (24 a 48 horas hábiles) son referenciales y dependen de la logística operativa de la empresa de transporte en la ciudad de destino.',
        ],
      },
      {
        id: 'revision-previa',
        number: '02',
        heading: 'Protocolo Obligatorio de Revisión Audiovisual Previa al Envío',
        paragraphs: [
          'Con el fin de garantizar transparencia total y evitar desacuerdos posteriores, cada reloj adquirido en ATempo pasa por un control de calidad documentado antes de ser embalado:',
        ],
        bullets: [
          'Enviamos al comprador fotos nítidas y/o un video breve por WhatsApp mostrando el modelo exacto, color elegido, estado impecable de la caja/cristal/correa y correcto funcionamiento del mecanismo.',
          'Solo tras recibir la conformidad del comprador en el chat procedemos al embalaje protegido y entrega a la agencia de encomienda.',
          'Compartimos el comprobante y número de guía oficial para que el cliente realice el seguimiento directo del paquete.',
        ],
      },
      {
        id: 'politica-no-devoluciones',
        number: '03',
        heading: 'Política de Ventas Finales (Sin Devoluciones ni Cambios por Gusto)',
        paragraphs: [
          'Debido a la verificación previa personalizada de cada unidad antes de su despacho, todas las ventas confirmadas son finales. No realizamos reembolsos de dinero ni cambios por cambio de opinión, apreciación estética, tamaño en muñeca o selección incorrecta realizada por el comprador.',
          'Al marcar la casilla de aceptación en el carrito y aprobar el video/foto previo al despacho en WhatsApp, el comprador acepta esta condición comercial de forma expresa.',
        ],
      },
      {
        id: 'resguardo-excepciones',
        number: '04',
        heading: 'Resguardo Legal ante Error de Despacho o Defecto de Origen',
        paragraphs: [
          'En cumplimiento de los principios de protección al consumidor en Venezuela y para evitar cláusulas abusivas, si excepcionalmente el paquete recibido presentara un error atribuible a ATempo (modelo o color distinto al aprobado) o un defecto mecánico evidente de fábrica al momento de abrirlo, el comprador podrá reportarlo bajo las siguientes condiciones estrictas:',
        ],
        bullets: [
          'El reporte debe realizarse dentro de las primeras 24 horas continuas tras la recepción registrada por la agencia de encomienda.',
          'Es requisito indispensable presentar un video continuo de apertura (unboxing) sin cortes ni ediciones, desde el paquete sellado con la guía visible hasta la inspección del reloj.',
          'La pieza debe conservar intactos sus plásticos protectores, empaque original y no presentar señales de uso, golpes, manipulación interna ni contacto con agua.',
        ],
      },
      {
        id: 'exclusiones',
        number: '05',
        heading: 'Exclusiones y Riesgo en Tránsito',
        paragraphs: [
          'Quedan excluidos de cualquier reclamo los daños causados por golpes, caídas, inmersión o exposición a agua por encima del nivel 3 ATM, desgaste natural de la correa o batería, manipulación por terceros no autorizados o datos de envío incorrectos suministrados por el comprador.',
          'Los costos de envío y las políticas de seguro de encomienda (cuando el cliente desee asegurar el paquete) se acuerdan expresamente antes del despacho.',
        ],
      },
    ],
  },

  privacidad: {
    slug: 'privacidad',
    shortTitle: 'Política de Privacidad',
    title: 'Política de Privacidad y Protección de Datos',
    summary:
      'Explica de forma transparente cómo protegemos tu privacidad, qué información se recopila al solicitar un pedido y cómo ejercer tus derechos de Habeas Data en Venezuela.',
    sections: [
      {
        id: 'marco-privacidad',
        number: '01',
        heading: 'Compromiso de Privacidad y Marco Constitucional',
        paragraphs: [
          `En ${storeConfig.storeName} respetamos la privacidad de cada visitante y garantizamos el tratamiento transparente de los datos personales conforme a los derechos constitucionales de intimidad y Habeas Data consagrados en los artículos 28 y 60 de la Constitución de la República Bolivariana de Venezuela.`,
        ],
      },
      {
        id: 'datos-recopilados',
        number: '02',
        heading: 'Qué Información Recopilamos (y Qué No Recopilamos)',
        paragraphs: [
          'Esta página web ha sido diseñada con minimización de datos: no exigimos registro de cuentas de cliente, no guardamos el historial de tu carrito en servidores externos (se reinicia al recargar la página) y no solicitamos datos bancarios dentro del sitio.',
          'Únicamente tratamos los datos que decides compartir voluntariamente cuando inicias una conversación comercial en nuestro WhatsApp oficial o Instagram para concretar un envío:',
        ],
        bullets: [
          'Datos de identificación y contacto: nombre completo, número de cédula (cuando lo requiere la empresa de encomienda) y número telefónico.',
          'Datos logísticos: ciudad, estado, oficina de encomienda o dirección de entrega en Venezuela.',
          'Datos técnicos de navegación anónimos o seudonimizados (como páginas visitadas o interacciones con el catálogo), exclusivamente si aceptas las cookies opcionales de analítica o marketing.',
        ],
      },
      {
        id: 'finalidad-comparticion',
        number: '03',
        heading: 'Finalidad del Uso y Terceros Involucrados',
        paragraphs: [
          'Utilizamos tu información exclusivamente para responder consultas, coordinar la revisión audiovisual previa al envío, gestionar el despacho nacional y atender solicitudes post-entrega.',
          'Nunca vendemos, alquilamos ni cedemos bases de datos de clientes a terceros con fines comerciales. Los datos estrictamente necesarios para la entrega únicamente se comparten con la empresa de encomienda elegida por ti. Al comunicarte por WhatsApp o Instagram, también aplican las políticas de privacidad de Meta Platforms.',
        ],
      },
      {
        id: 'derechos-arco',
        number: '04',
        heading: 'Derechos de Acceso, Rectificación, Cancelación y Oposición (ARCO)',
        paragraphs: [
          'En todo momento tienes derecho a solicitar acceso a los datos personales que conservemos de tus pedidos, pedir la corrección de información inexacta, solicitar su eliminación de nuestros registros comerciales o retirar tu consentimiento para cookies de medición.',
          `Para ejercer cualquiera de estos derechos o realizar consultas de privacidad, escríbenos directamente a través de ${contactChannelText}. Responderemos tu solicitud en un plazo razonable.`,
        ],
      },
      {
        id: 'cambios-politica',
        number: '05',
        heading: 'Actualizaciones de esta Política',
        paragraphs: [
          'Podemos actualizar esta política para reflejar mejoras técnicas o requisitos normativos. La fecha de última actualización y el número de versión siempre permanecerán visibles en la cabecera de este documento.',
        ],
      },
    ],
  },

  cookies: {
    slug: 'cookies',
    shortTitle: 'Política de Cookies',
    title: 'Política de Cookies y Almacenamiento Local',
    summary:
      'Detalla las tecnologías de almacenamiento esenciales del sitio y cómo controlamos las cookies opcionales de Google Analytics y Meta Pixel mediante consentimiento previo.',
    sections: [
      {
        id: 'que-son',
        number: '01',
        heading: '¿Qué Son las Cookies y el Almacenamiento Local?',
        paragraphs: [
          'Las cookies y el almacenamiento local del navegador (localStorage) son pequeños registros guardados en tu dispositivo que permiten recordar tus preferencias de privacidad, mantener el funcionamiento técnico de la página y —únicamente si lo autorizas— medir el rendimiento del catálogo y de nuestras campañas publicitarias.',
        ],
      },
      {
        id: 'control-previo',
        number: '02',
        heading: 'Bloqueo Preventivo (Opt-In) de Analíticas y Marketing',
        paragraphs: [
          'En ATempo aplicamos consentimiento previo real: los scripts externos de medición (como Google Analytics 4) y publicidad (como Meta Pixel) permanecen bloqueados por defecto y solo se cargan en tu navegador si seleccionas "Aceptar todas" o activas expresamente su categoría en el panel de preferencias.',
          'Puedes modificar o revocar tu decisión en cualquier momento desde el enlace "Preferencias de Cookies" ubicado en el pie de página o mediante el botón disponible en esta misma sección.',
        ],
      },
      {
        id: 'gestion-navegador',
        number: '03',
        heading: 'Desactivación desde tu Navegador',
        paragraphs: [
          'Además de nuestro gestor integrado, puedes borrar o bloquear cookies en cualquier momento desde la configuración de privacidad de Chrome, Safari, Firefox o Edge. Ten en cuenta que eliminar el almacenamiento esencial hará que el sitio te vuelva a solicitar tu preferencia de cookies en tu próxima visita.',
        ],
      },
    ],
    cookieTable: [
      {
        name: 'atempo_cookie_consent_v1',
        category: 'Esencial',
        provider: 'ATempo (Local)',
        purpose: 'Guarda tu elección de consentimiento (esenciales, analíticas y marketing) y versión aceptada.',
        duration: 'Persistente hasta revocación',
      },
      {
        name: 'atempo_inventory_v1',
        category: 'Esencial',
        provider: 'ATempo (Local)',
        purpose: 'Mantiene sincronizado el estado del catálogo y existencias en el navegador.',
        duration: 'Persistente en el navegador',
      },
      {
        name: '_ga / _ga_*',
        category: 'Analítica',
        provider: 'Google Analytics 4',
        purpose: 'Mide visitas agregadas, modelos más vistos y rendimiento de la navegación (solo con consentimiento).',
        duration: 'Hasta 14–24 meses (según Google)',
      },
      {
        name: '_fbp / _fbc',
        category: 'Marketing',
        provider: 'Meta Pixel',
        purpose: 'Evalúa la efectividad de anuncios en Instagram/Facebook y consultas generadas (solo con consentimiento).',
        duration: 'Hasta 90 días (según Meta)',
      },
    ],
  },
};

export const LEGAL_DOC_LIST: LegalDocumentData[] = [
  LEGAL_DOCUMENTS.terminos,
  LEGAL_DOCUMENTS.envios,
  LEGAL_DOCUMENTS.privacidad,
  LEGAL_DOCUMENTS.cookies,
];

export function isValidLegalDocSlug(value: string | undefined | null): value is LegalDocSlug {
  return value === 'terminos' || value === 'privacidad' || value === 'envios' || value === 'cookies';
}
