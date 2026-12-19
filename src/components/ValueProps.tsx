import { Shield, Droplets, MoonStar, Compass } from 'lucide-react';

const SPECS = [
  {
    icon: Shield,
    title: 'Acero Inoxidable',
    description: 'Cajas construidas en acero inoxidable de alta durabilidad y acabado refinado.',
  },
  {
    icon: Droplets,
    title: 'Resistencia 3 ATM',
    description: 'Protección comprobada contra salpicaduras diarias y lluvia ligera.',
  },
  {
    icon: MoonStar,
    title: 'Visión Nocturna',
    description: 'Manecillas e índices con recubrimiento luminoso Strong Luminous.',
  },
  {
    icon: Compass,
    title: 'Precisión Superior',
    description: 'Relojería de cuarzo de alta precisión junto a nuestra edición mecánica automática.',
  },
];

export function ValueProps() {
  return (
    <section aria-label="Especificaciones clave" className="border-b border-[#262626] bg-[#121212]/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#262626]">
          {SPECS.map(({ icon: Icon, title, description }) => (
            <div key={title} className="py-7 sm:px-6 first:sm:pl-0 last:sm:pr-0">
              <div className="flex items-center gap-3 mb-2.5">
                <Icon className="w-5 h-5 text-[#D9A45B] shrink-0" strokeWidth={1.75} />
                <h2 className="font-display text-sm font-semibold tracking-[0.1em] text-[#FAFAFA]">
                  {title}
                </h2>
              </div>
              <p className="text-sm text-[#A1A1AA] leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
