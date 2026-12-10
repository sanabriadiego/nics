/** Textos de las secciones del inicio. */
export const HOME_CONTENT = {
  hero: {
    eyebrow: 'Atelier boliviano · Santa Cruz',
    titleLead: 'Carteras tejidas',
    titleAccent: 'a mano',
    text: 'Diseñamos y tejemos piezas en trapillo, cola de rata y seda. Unimos tradición y estilo contemporáneo: cada cartera es única y pensada para acompañarte todos los días.'
  },
  featured: {
    eyebrow: 'Colección NICS',
    title: 'Favoritas de la casa'
  },
  story: {
    eyebrow: 'Nuestro oficio',
    title: 'Tejidos en cola de rata, trapillo y seda',
    text: 'Cada pieza nace punto a punto en nuestro taller de Santa Cruz. Elegimos materiales con buena textura y caída, y cuidamos cada costura para que tu cartera dure.',
    signature: 'Apoyando la industria boliviana',
    image: '/assets/images/catalogo/vicky/vicky2.jpeg',
    imageAlt: 'Cartera Vicky de NICS en tejido calado color caki, llevada al hombro en la playa',
    colorsTitle: 'Colores disponibles',
    colors: [
      { name: 'Vino', value: '#7d2f37' },
      { name: 'Guindo oscuro', value: '#5a2a3a' },
      { name: 'Mostaza dorado', value: '#b0752c' },
      { name: 'Caki', value: '#e1cfa9' },
      { name: 'Caki oscuro', value: '#a68c64' },
      { name: 'Arena', value: '#cfae8f' },
      { name: 'Pistacho', value: '#7e8f6d' },
      { name: 'Café', value: '#6a4a3a' },
      { name: 'Rosado', value: '#ef6fae' },
      { name: 'Lila', value: '#5c4a8e' }
    ]
  },
  benefits: [
    { icon: 'hand', title: 'Hechas a mano', text: 'Cada pieza se teje con cuidado y dedicación, sin producción en serie.' },
    { icon: 'spark', title: 'Diseños únicos', text: 'Modelos con identidad propia, pensados para destacar.' },
    { icon: 'thread', title: 'Materiales seleccionados', text: 'Priorizamos calidad, textura y durabilidad en cada hilo.' }
  ],
  cta: {
    title: '¿Quieres una pieza a pedido?',
    text: 'Elige el modelo y el color que más te gusten y lo tejemos para ti.',
    whatsappMessage: 'Hola NICS, me gustaría hacer un pedido.'
  }
} as const;
