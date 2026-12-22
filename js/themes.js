/* [id, nombre, descripción, fondo, acento, modo] */
export const THEMES = [
  ['ciber', 'Ciber', 'Noche con menta eléctrica', '#060a13', '#35e8cf', 'Oscuro'],
  ['aurora', 'Aurora', 'Predeterminado: malva sobre casi negro, plano y con aire de terminal', '#0e0d14', '#cba6f7', 'Oscuro'],
  ['synthwave', 'Synthwave', 'Neón rosa y violeta de los 80', '#120a22', '#ff4fd8', 'Oscuro'],
  ['matrix', 'Matrix', 'Verde fósforo sobre negro, tipografía de terminal', '#020804', '#22ff7a', 'Oscuro'],
  ['dracula', 'Drácula', 'El clásico de los editores', '#191a21', '#bd93f9', 'Oscuro'],
  ['nord', 'Nord', 'Azules fríos y calma ártica', '#232831', '#88c0d0', 'Oscuro'],
  ['forest', 'Bosque', 'Verdes profundos y naturales', '#07110c', '#6ee7a8', 'Oscuro'],
  ['sunset', 'Atardecer', 'Naranja y coral cálidos', '#140b0c', '#ff8a4c', 'Oscuro'],
  ['mocha', 'Café', 'Marrones suaves, ideal para leer de noche', '#17110d', '#e0a96d', 'Oscuro'],
  ['dark', 'Oscuro clásico', 'Sobrio y neutro', '#0f0f10', '#8b8cf7', 'Oscuro'],
  ['light', 'Claro', 'Limpio y neutro', '#fbfbfa', '#4338ca', 'Claro'],
  ['paper', 'Papel', 'Crema cálida con títulos serif', '#f6f1e7', '#b4541a', 'Claro'],
  ['ocean', 'Océano', 'Blancos y azul brillante', '#eef5fb', '#0a6cff', 'Claro'],
  ['rose', 'Sakura', 'Rosas suaves y frescos', '#fdf3f6', '#d6336c', 'Claro'],
  ['mintl', 'Menta', 'Verde fresco sobre blanco', '#f0f8f4', '#0f9b6c', 'Claro'],
  ['contrast', 'Alto contraste', 'Negro y amarillo, máxima legibilidad', '#000000', '#ffe600', 'Accesible']
];
export const THEME_IDS = THEMES.map(t => t[0]);

export function applyTheme(id) {
  const t = THEMES.find(x => x[0] === id) || THEMES[0], el = document.documentElement;
  el.dataset.theme = t[0];
  if (t[0] === 'light' || t[0] === 'dark') delete el.dataset.fx; else el.dataset.fx = '1';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', t[3]);
}
/* Tema efectivo: el elegido, o el predeterminado si nunca eligió */
export const effective = s => (s.settings.themeChosen && THEME_IDS.includes(s.settings.theme)) ? s.settings.theme : 'aurora';
