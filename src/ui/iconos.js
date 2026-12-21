// Iconos de línea tipo tubo de neón (heredan el color con currentColor).
const TRAZOS = {
  casa: '<path d="M3 11 12 4l9 7M6 9.5V20h12V9.5M10 20v-5h4v5"/>',
  tabla: '<path d="M3 4h4v16H3zM17 4h4v16h-4zM7 11h10v9H7zM3 11h4M17 11h4M12 11v9M3 15.5h18"/>',
  gema: '<path d="M7 4h10l4 6-9 11L3 10zM3 10h18M7 4l5 17 5-17"/>',
  cristales: '<path d="M9 21 5 11l4-8 4 8zM13 11l3-4 4 7-3 7H9M5 11h8M13 11l4 10"/>',
  volcan: '<path d="M2 21 9 9h6l7 12zM9 9l2 3 2-2 2 2M12 6V3M8.500 6 7 4M15.500 6 17 4"/>',
  pico: '<path d="M4 9c5-5 11-5 16 0M12 5.5V21M9.500 5.800 9 9h6l-.5-3.200"/>',
  mapa: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',
  reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',
  mando: '<path d="M7 7h10a5 5 0 0 1 4.8 6.2l-.7 3A2.5 2.5 0 0 1 17 17.500L15.500 15h-7L7 17.500a2.500 2.500 0 0 1-4.100-1.300l-.7-3A5 5 0 0 1 7 7zM8 9.500v3M6.500 11h3"/><circle cx="15" cy="12" r=".6"/><circle cx="17.500" cy="10" r=".6"/>',
  trofeo: '<path d="M7 4h10v6a5 5 0 0 1-10 0zM7 6H3.500c0 3 1.500 5 4 5M17 6h3.500c0 3-1.500 5-4 5M12 15v4M8 20h8"/>',
  estrella: '<path d="M12 3.500l2.500 5.200 5.700.800-4.100 4 1 5.700L12 16.500l-5.100 2.700 1-5.700-4.100-4 5.700-.800z"/><path d="M19 2.500v3M17.500 4h3"/>',
  atomo: '<circle cx="12" cy="12" r="1.600" fill="currentColor"/><ellipse cx="12" cy="12" rx="9.500" ry="3.800"/><ellipse cx="12" cy="12" rx="9.500" ry="3.800" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.500" ry="3.800" transform="rotate(120 12 12)"/>',
  pregunta: '<circle cx="12" cy="12" r="9"/><path d="M9.300 9.500a2.800 2.800 0 1 1 4 2.500c-.9.500-1.300 1-1.300 2M12 17v.1"/>',
  lupa: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/>',
  sonido: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',
  silencio: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>',
  voz: '<path d="M4 5h16v11h-9l-4 4v-4H4zM8 9h8M8 12h5"/>',
  mudo: '<path d="M4 5h16v11h-9l-4 4v-4H4zM9.500 8l5 5M14.500 8l-5 5"/>',
};

export const icono = (n) =>
  `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TRAZOS[n]}</svg>`;
