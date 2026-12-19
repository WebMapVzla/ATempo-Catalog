import type { WatchProduct, WatchVariant } from '../data/products';

export interface CartItem {
  product: WatchProduct;
  variant: WatchVariant;
  quantity: number;
}

export interface StoreConfig {
  storeName: string;
  country: string;
  instagramUrl: string;
  instagramHandle: string;
  /** Formato internacional sin "+" ni espacios (ej. 584121327828) */
  whatsappNumber: string;
  whatsappDisplay: string;
  storeCity: string;
  slogan: string;
  shippingPolicy: string;
  /** Dejar "[COMPLETAR]" hasta confirmar los métodos de pago oficiales */
  paymentMethods: string;
  /** Cambiar a true cuando se carguen precios oficiales en USD en products.ts */
  showPrices: boolean;
  priceFallbackLabel: string;
  /** Datos institucionales y legales configurables */
  legalEntityType: string;
  legalJurisdiction: string;
  legalTaxId: string;
  legalEmail: string;
  legalVersion: string;
  legalLastUpdated: string;
}

export const storeConfig: StoreConfig = {
  storeName: 'ATempo',
  country: 'Venezuela',
  instagramUrl: 'https://www.instagram.com/atempo.ven',
  instagramHandle: '@atempo.ven',
  whatsappNumber: '584121327828',
  whatsappDisplay: '+58 412-1327828',
  storeCity: 'Lechería, Estado Anzoátegui, Venezuela',
  slogan: 'Relojes 100% originales',
  shippingPolicy: 'Envíos 24-48 horas a toda Venezuela',
  paymentMethods: '[COMPLETAR]',
  showPrices: false,
  priceFallbackLabel: 'Consultar precio',
  legalEntityType: 'Emprendimiento / Firma Personal comercial en Venezuela',
  legalJurisdiction: 'República Bolivariana de Venezuela (Lechería, Estado Anzoátegui)',
  legalTaxId: '[COMPLETAR]',
  legalEmail: '[COMPLETAR]',
  legalVersion: 'v1.0',
  legalLastUpdated: '16 de diciembre de 2026',
};

/**
 * Devuelve true solo si un campo comercial ha sido completado con datos reales.
 * Evita mostrar marcadores "[COMPLETAR]" o datos inventados en la vista pública.
 */
export function isConfiguredValue(value: string | undefined | null): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  return trimmed.length > 0 && !trimmed.includes('[COMPLETAR]');
}

/**
 * Elimina saltos de línea y caracteres de control para evitar manipulación del mensaje de WhatsApp.
 */
function sanitizeWhatsAppText(value: string, maxLength = 80): string {
  return value
    .replace(/[\r\n\t\u0000-\u001F\u007F]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

/**
 * Genera el enlace oficial de WhatsApp con mensaje dinámico prellenado.
 */
export function buildWhatsAppUrl(modelName?: string, variantName?: string): string {
  const cleanNumber = storeConfig.whatsappNumber.replace(/\D/g, '');
  const safeModel = modelName ? sanitizeWhatsAppText(modelName, 60) : '';
  const safeVariant = variantName ? sanitizeWhatsAppText(variantName, 60) : '';

  const message = safeModel
    ? safeVariant
      ? `Hola ${storeConfig.storeName}, vengo de la página web y me interesa el reloj ${safeModel} en color ${safeVariant}. ¿Cuál es su precio y disponibilidad?`
      : `Hola ${storeConfig.storeName}, vengo de la página web y me interesa el reloj ${safeModel}. ¿Cuál es su precio y disponibilidad?`
    : `Hola ${storeConfig.storeName}, vengo de la página web y me gustaría consultar disponibilidad y precios del catálogo.`;

  if (!cleanNumber) {
    return storeConfig.instagramUrl;
  }

  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

/**
 * Genera el enlace de WhatsApp con la lista completa de relojes seleccionados en el carrito
 * e incluye la constancia verificable de aceptación de políticas legales cuando corresponde.
 */
export function buildCartWhatsAppUrl(items: CartItem[], acceptedTerms = false): string {
  const cleanNumber = storeConfig.whatsappNumber.replace(/\D/g, '');
  if (!cleanNumber) {
    return storeConfig.instagramUrl;
  }

  if (items.length === 0) {
    return buildWhatsAppUrl();
  }

  const safeItems = items.filter((item) => Number.isSafeInteger(item.quantity) && item.quantity > 0);
  if (safeItems.length === 0) {
    return buildWhatsAppUrl();
  }

  const totalUnits = safeItems.reduce((acc, item) => acc + item.quantity, 0);
  const lines = safeItems.map((item, idx) => {
    const safeName = sanitizeWhatsAppText(item.product.displayName, 60);
    const safeColor = sanitizeWhatsAppText(item.variant.name, 60);
    const movementTag = item.product.movement === 'Automático' ? ' (Automático)' : '';
    const priceSuffix =
      storeConfig.showPrices && typeof item.product.priceUsd === 'number'
        ? ` — $${(item.product.priceUsd * item.quantity).toFixed(0)} USD`
        : '';
    return `${idx + 1}. ${safeName}${movementTag} — Color: ${safeColor} (Cantidad: ${item.quantity})${priceSuffix}`;
  });

  const messageParts = [
    `Hola ${storeConfig.storeName}, vengo de la página web y me gustaría consultar disponibilidad y concretar el pedido de los siguientes relojes de mi carrito:`,
    '',
    ...lines,
    '',
    `Total de relojes: ${totalUnits}`,
  ];

  if (acceptedTerms) {
    messageParts.push(
      '',
      `Confirmo haber leído y aceptado los Términos y Condiciones, la Política de Envíos y Revisión Previa y la Política de Privacidad de ${storeConfig.storeName} (${storeConfig.legalVersion}).`
    );
  }

  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(messageParts.join('\n'))}`;
}


