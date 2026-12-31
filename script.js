const botones   = [...document.querySelectorAll('.filtros .chip')];
const secciones = [...document.querySelectorAll('.cat')];
const productos = document.getElementById('productos');

// Marca el botón activo
function activar(f) {
  botones.forEach(b => b.setAttribute('aria-pressed', b.dataset.filter === f));
}

// Al tocar un botón, baja a su categoría
document.querySelectorAll('[data-filter]').forEach(b => b.addEventListener('click', () => {
  const f = b.dataset.filter;
  const destino = f === 'todos' ? productos : document.getElementById(f);
  destino.scrollIntoView({ behavior: 'smooth' });
  activar(f);
}));

// Al bajar, resalta el botón de la categoría que estás viendo
function actualizar() {
  let actual = 'todos';
  secciones.forEach(s => { if (s.getBoundingClientRect().top <= 260) actual = s.dataset.cat; });
  if (productos.getBoundingClientRect().bottom < 260) actual = 'todos';
  activar(actual);
}
window.addEventListener('scroll', () => requestAnimationFrame(actualizar), { passive: true });
// ===== VER IMAGEN GRANDE (botón Visualizar, foto del producto y campaña) =====
document.addEventListener('click', e => {
  const visor = document.getElementById('visor');
  if (!visor) return;

  // tocar el visor (o el fondo oscuro) lo cierra
  if (e.target.closest('#visor')) { visor.close(); return; }

  // tocar "Visualizar", la foto de un producto o la imagen de la campaña
  const boton = e.target.closest('.ver, .zoom, .ampliar');
  if (!boton) return;

  const img = boton.querySelector('img') || boton.closest('.card').querySelector('img');
  visor.querySelector('img').src = img.src;
  visor.querySelector('img').alt = img.alt;
  visor.querySelector('.visor-nombre').textContent = img.alt;
  visor.showModal();
});
// ===== BURBUJA FLOTANTE: pegar al FINAL de script.js =====
  // Cierra la burbuja al tocar fuera o al elegir una red
  document.addEventListener('click', e => {
    const flot = document.querySelector('.flot');
    if (!e.target.closest('.flot summary')) flot.open = false;
  });
  // ===== GALERÍA DE MOCHILAS: pegar al FINAL de script.js =====
(() => {
  const C = 'img catalogo/';
  const galerias = {
    'Mochila escolar.png': [
      ['Mochila escolar.png', 'Todos los colores'],
      ['mochila morada .jpeg', 'Color: Morado'],
      ['mochila morada partes.jpeg', 'Color: Morado (detalles)'],
      ['mochila rosada.jpeg', 'Color: Rosado'],
      ['mochila parte frente rosado.jpeg', 'Color: Rosado (detalles)'],
      ['mochila azul frente .jpeg', 'Color: Azul'],
      ['mochila azul .jpeg', 'Color: Azul (detalles)'],
      ['mochila azul frente.jpeg', 'Color: Azul marino'],
      ['mochila azul partes.jpeg', 'Color: Azul marino (detalles)']
    ]
  };

  const visor = document.getElementById('visor');
  const foto = visor.querySelector('img');
  const nombre = visor.querySelector('.visor-nombre');
  let lista = [], i = 0, inicioX = 0;

  document.head.insertAdjacentHTML('beforeend', `<style>
    .flecha { position: absolute; top: 45%; width: 2.8rem; height: 2.8rem; border-radius: 50%;
      border: 3px solid var(--tinta); background: var(--amarillo); color: var(--tinta);
      font: 800 1.6rem/1 var(--fuente-texto); cursor: pointer; }
    .flecha[hidden] { display: none; }
    .flecha-izq { left: .5rem; }
    .flecha-der { right: .5rem; }
    #visor.galeria img { width: min(90vw, 72vh); height: min(90vw, 72vh); object-fit: contain; touch-action: pan-y pinch-zoom; }
  </style>`);

  function mostrar(n) {
    i = (n + lista.length) % lista.length;
    const [archivo, texto] = lista[i];
    foto.src = C + archivo;
    foto.alt = texto;
    nombre.textContent = `${texto}  (${i + 1}/${lista.length})`;
  }

  const flechas = [['izq', '‹', -1, 'Anterior'], ['der', '›', 1, 'Siguiente']].map(([lado, signo, paso, etiqueta]) => {
    const b = document.createElement('button');
    b.className = 'flecha flecha-' + lado;
    b.textContent = signo;
    b.hidden = true;
    b.setAttribute('aria-label', etiqueta);
    b.addEventListener('click', e => { e.stopPropagation(); mostrar(i + paso); });
    visor.appendChild(b);
    return b;
  });

  // Se ejecuta después del visor que ya tienes
  document.addEventListener('click', e => {
    const boton = e.target.closest('.ver, .zoom, .ampliar');
    if (!boton) return;
    const img = boton.querySelector('img') || boton.closest('.card').querySelector('img');
    lista = galerias[img.getAttribute('src').replace(C, '')] || [];
    visor.classList.toggle('galeria', lista.length > 0);
    flechas.forEach(f => f.hidden = lista.length === 0);
    if (lista.length) mostrar(0);
  });

  // Deslizar con el dedo en el celular
  foto.addEventListener('touchstart', e => { inicioX = e.touches[0].clientX; }, { passive: true });
  foto.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - inicioX;
    if (lista.length && Math.abs(dx) > 40) { e.preventDefault(); mostrar(i + (dx < 0 ? 1 : -1)); }
  });

  // Flechas del teclado en la computadora
  document.addEventListener('keydown', e => {
    if (!visor.open || !lista.length) return;
    if (e.key === 'ArrowLeft') mostrar(i - 1);
    if (e.key === 'ArrowRight') mostrar(i + 1);
  });
})();
// ===== BOTÓN PEDIR EN LA GALERÍA =====
(() => {
  const visor = document.getElementById('visor');
  const nombre = visor.querySelector('.visor-nombre');
  let modelo = 'mochila';
  visor.insertAdjacentHTML('beforeend', '<a target="_blank" rel="noopener" style="display:block;margin:.6rem;padding:.7rem;text-align:center;border:3px solid #0B1B42;border-radius:999px;background:#25D366;color:#0B1B42;font-weight:800"></a>');
  const pedir = visor.lastElementChild;
  pedir.addEventListener('click', e => e.stopPropagation());
  document.addEventListener('click', e => {
    const card = e.target.closest('.ver, .zoom')?.closest('.card');
    if (card) modelo = card.querySelector('h4').textContent;
  });
  new MutationObserver(() => {
    const color = (nombre.textContent.match(/Color: ([^(]+)/) || [])[1]?.trim() || '';
    pedir.style.display = visor.classList.contains('galeria') ? 'block' : 'none';
    pedir.textContent = color ? 'Pedir color ' + color : 'Pedir por WhatsApp';
    pedir.href = 'https://api.whatsapp.com/send/?phone=51919443437&text=' +
      encodeURIComponent('Hola Krea Market, me interesa la ' + modelo + (color ? ', color ' + color : ''));
  }).observe(nombre, { childList: true });
  document.head.insertAdjacentHTML('beforeend', '<style>#visor.galeria img{max-height:64vh}</style>');
})();