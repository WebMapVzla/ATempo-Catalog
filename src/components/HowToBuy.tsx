import { MessageCircle, Instagram, MapPin, Truck, ShieldCheck, CreditCard } from 'lucide-react';
import { storeConfig, isConfiguredValue, buildWhatsAppUrl } from '../config/store';

const STEPS = [
  {
    number: '01',
    title: 'Elige tu modelo y color',
    description:
      'Explora los 24 modelos del catálogo, abre la ficha técnica y selecciona la combinación de esfera y correa que prefieras.',
  },
  {
    number: '02',
    title: 'Confirma disponibilidad al instante',
    description:
      'Toca el botón de WhatsApp para enviar automáticamente tu modelo y color elegido, o escríbenos por mensaje directo en Instagram.',
  },
  {
    number: '03',
    title: 'Recibe tu reloj en Venezuela',
    description:
      'Coordinamos tu entrega o envío nacional de forma rápida y segura con seguimiento directo hasta tus manos.',
  },
];

export function HowToBuy() {
  const infoCards = [
    isConfiguredValue(storeConfig.storeCity)
      ? {
          icon: MapPin,
          label: 'Ubicación',
          value: storeConfig.storeCity,
        }
      : null,
    isConfiguredValue(storeConfig.shippingPolicy)
      ? {
          icon: Truck,
          label: 'Envíos',
          value: storeConfig.shippingPolicy,
        }
      : null,
    isConfiguredValue(storeConfig.slogan)
      ? {
          icon: ShieldCheck,
          label: 'Garantía de Autenticidad',
          value: storeConfig.slogan,
        }
      : null,
    isConfiguredValue(storeConfig.paymentMethods)
      ? {
          icon: CreditCard,
          label: 'Métodos de Pago',
          value: storeConfig.paymentMethods,
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <section id="como-comprar" className="py-16 lg:py-24 border-b border-[#262626] bg-[#121212]/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs tracking-[0.22em] uppercase text-[#D9A45B] font-medium mb-2">
            Atención Personalizada
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#FAFAFA] tracking-[0.04em]">
            Cómo Comprar en Venezuela
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#A1A1AA] leading-relaxed">
            Un proceso directo, claro y asistido por nuestro equipo para que elijas tu reloj con total confianza.
          </p>
        </div>

        {/* 3 steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {STEPS.map((step) => (
            <div
              key={step.number}
              className="bg-[#121212] border border-[#262626] rounded-lg p-6 sm:p-7 flex flex-col justify-between"
            >
              <div>
                <span className="font-display text-2xl font-semibold text-[#D9A45B] tabular-nums">
                  {step.number}.
                </span>
                <h3 className="font-display text-lg font-semibold text-[#FAFAFA] mt-3">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm text-[#A1A1AA] leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Dynamic store details (only renders configured non-placeholder values) */}
        {infoCards.length > 0 && (
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 ${
              infoCards.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
            } gap-4 mb-10`}
          >
            {infoCards.map(({ icon: Icon, label, value }) => (
              <div
                key={label}
                className="bg-[#080808] border border-[#262626] rounded-lg px-5 py-4 flex items-start gap-3.5"
              >
                <Icon className="w-5 h-5 text-[#D9A45B] shrink-0 mt-0.5" strokeWidth={1.75} />
                <div>
                  <p className="text-[11px] tracking-[0.16em] uppercase text-[#A1A1AA]">
                    {label}
                  </p>
                  <p className="text-sm font-medium text-[#FAFAFA] mt-1">{value}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Direct closing CTAs */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
          <a
            href={buildWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2.5 px-7 py-4 text-sm font-semibold bg-[#D9A45B] text-[#080808] hover:bg-[#E8BC7B] rounded transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4" />
            Consultar Disponibilidad por WhatsApp
          </a>
          <a
            href={storeConfig.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-6 py-4 text-sm font-medium text-[#FAFAFA] border border-[#262626] hover:border-[#D9A45B] hover:text-[#D9A45B] rounded transition-colors whitespace-nowrap"
          >
            <Instagram className="w-4 h-4" />
            Seguir a {storeConfig.instagramHandle}
          </a>
        </div>
      </div>
    </section>
  );
}
