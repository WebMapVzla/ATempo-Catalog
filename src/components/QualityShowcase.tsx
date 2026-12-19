import { motion } from 'motion/react';
import { MoonStar, Droplets, ShieldCheck } from 'lucide-react';
import { WatchImage } from './WatchImage';

const QUALITY_BLOCKS = [
  {
    icon: MoonStar,
    kicker: 'Visibilidad en Oscuridad',
    title: 'Luminiscencia Nocturna (Strong Luminous)',
    description:
      'Las manecillas y los índices con recubrimiento luminoso absorben luz natural rápidamente para ofrecer lectura nítida durante la noche y en ambientes de poca luz.',
    images: [
      { src: '/images/showcase/luminous-924.webp', alt: 'Efecto luminoso nocturno POEDAGAR 924' },
      { src: '/images/showcase/luminous-983.webp', alt: 'Efecto luminoso nocturno POEDAGAR 983' },
      { src: '/images/showcase/luminous-959.webp', alt: 'Efecto luminoso nocturno POEDAGAR 959' },
    ],
  },
  {
    icon: Droplets,
    kicker: 'Protección Cotidiana',
    title: 'Resistencia 3 ATM, Acero Inoxidable y Cristal Hardlex',
    description:
      'Sellado diseñado para resistir salpicaduras diarias, lavado de manos y lluvia ligera (3 ATM / 30M), complementado con cajas de acero inoxidable y cristal Hardlex de alta dureza en modelos seleccionados.',
    images: [
      { src: '/images/showcase/waterproof-910.webp', alt: 'Prueba de resistencia al agua 3 ATM POEDAGAR 910' },
      { src: '/images/showcase/waterproof-970.webp', alt: 'Protección 3 ATM POEDAGAR 970' },
      { src: '/images/showcase/hardlex-930.webp', alt: 'Detalle de cristal Hardlex y acero inoxidable POEDAGAR 930' },
    ],
  },
];

export function QualityShowcase() {
  return (
    <section id="calidad" className="py-16 lg:py-24 border-b border-[#262626] bg-[#080808]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl mb-12"
        >
          <p className="text-xs tracking-[0.22em] uppercase text-[#D9A45B] font-medium mb-2">
            Ingeniería y Detalles Reales
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#FAFAFA] tracking-[0.04em]">
            Construcción Pensada para el Uso Diario
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#A1A1AA] leading-relaxed">
            Fotografías reales de nuestro catálogo que muestran el rendimiento nocturno, el sellado 3 ATM y el acabado en acero inoxidable de cada pieza.
          </p>
        </motion.div>

        <div className="space-y-12">
          {QUALITY_BLOCKS.map(({ icon: Icon, kicker, title, description, images }) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="bg-[#121212] border border-[#262626] rounded-lg p-6 sm:p-8"
            >
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
                <div className="max-w-2xl">
                  <div className="flex items-center gap-2 text-xs tracking-[0.18em] uppercase text-[#D9A45B] font-medium mb-2">
                    <Icon className="w-4 h-4" />
                    <span>{kicker}</span>
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#FAFAFA]">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm text-[#A1A1AA] leading-relaxed">
                    {description}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {images.map((img, idx) => (
                  <motion.div
                    key={img.src}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.45,
                      delay: idx * 0.09,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="aspect-[4/4.3] rounded-md overflow-hidden border border-[#262626] bg-[#050505]"
                  >
                    <WatchImage
                      src={img.src}
                      alt={img.alt}
                      variant="dark"
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Honest 3 ATM care note */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8 flex items-start gap-3 text-xs sm:text-sm text-[#A1A1AA]"
        >
          <ShieldCheck className="w-5 h-5 text-[#D9A45B] shrink-0 mt-0.5" />
          <p>
            <strong className="text-[#FAFAFA]">Nota técnica 3 ATM:</strong> Todos los modelos del catálogo cuentan con resistencia 3 ATM (salpicaduras, lavado de manos y lluvia ligera). No están diseñados para natación, inmersión ni duchas de agua caliente.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
