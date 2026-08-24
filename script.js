/* =========================================================
   1) CIELO ESTRELLADO DE FONDO
   ========================================================= */
const canvas = document.getElementById('cielo');
const ctx = canvas.getContext('2d');
let estrellas = [];

function ajustarCanvas(){
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
function crearEstrellas(){
  const cantidad = Math.floor((canvas.width * canvas.height) / 8000);
  estrellas = Array.from({length: cantidad}, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.3 + 0.3,
    velocidad: Math.random() * 0.12 + 0.02,
    fase: Math.random() * Math.PI * 2
  }));
}
function dibujarEstrellas(t){
  ctx.clearRect(0,0,canvas.width, canvas.height);
  for(const e of estrellas){
    e.y -= e.velocidad;
    if(e.y < -5) e.y = canvas.height + 5;
    const parpadeo = 0.5 + 0.5 * Math.sin(t/900 + e.fase);
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.r, 0, Math.PI*2);
    ctx.fillStyle = `rgba(255,214,230,${0.2 + parpadeo*0.5})`;
    ctx.fill();
  }
  requestAnimationFrame(dibujarEstrellas);
}
ajustarCanvas();
crearEstrellas();
requestAnimationFrame(dibujarEstrellas);
window.addEventListener('resize', () => { ajustarCanvas(); crearEstrellas(); });


/* =========================================================
   1.1) CORAZONES Y DESTELLOS FLOTANDO SIEMPRE (ambas pantallas)
   ========================================================= */
const contenedorAmbiente = document.getElementById('ambiente');
const simbolosAmbiente = ['❤','✦','✧','💫'];
const coloresAmbiente = ['#ff6f9c', '#a78bfa', '#7ee8f5', '#ffd166'];
function crearElementoAmbiente(){
  const el = document.createElement('span');
  el.className = 'elemento-flotante';
  el.textContent = simbolosAmbiente[Math.floor(Math.random() * simbolosAmbiente.length)];
  el.style.left = Math.random() * 100 + '%';
  el.style.fontSize = (0.8 + Math.random() * 1.1) + 'rem';
  el.style.color = coloresAmbiente[Math.floor(Math.random() * coloresAmbiente.length)];
  el.style.textShadow = `0 0 10px ${el.style.color}`;
  el.style.setProperty('--deriva', (Math.random() * 90 - 45) + 'px');
  el.style.animationDuration = (10 + Math.random() * 8) + 's';
  contenedorAmbiente.appendChild(el);
  setTimeout(() => el.remove(), 19000);
}
setInterval(crearElementoAmbiente, 1100);
crearElementoAmbiente();
crearElementoAmbiente();


/* =========================================================
   2) INICIO — PRESIONAR PLAY MUESTRA EL DIARIO AL INSTANTE
   ========================================================= */
const botonPlay = document.getElementById('botonPlay');
const inicio = document.getElementById('inicio');
const diario = document.getElementById('diario');
const musica = document.getElementById('bgMusic');

botonPlay.addEventListener('click', () => {
  musica.volume = 0.7;
  musica.play().catch(() => {});

  inicio.classList.add('oculto');
  diario.hidden = false;
  inicializarDiario();
});


/* =========================================================
   3) NAVEGACIÓN DEL DIARIO — volteo de página realista en 3D
      (recalcula páginas cada vez, porque se pueden agregar
      o eliminar páginas)
   ========================================================= */
const contenedorPaginas = document.getElementById('paginas');
const btnPrev = document.getElementById('prev');
const btnNext = document.getElementById('next');
let indiceActual = 0;
let diarioListo = false;

function obtenerPaginas(){
  return Array.from(contenedorPaginas.querySelectorAll('.pagina'));
}

function inicializarDiario(){
  if(diarioListo) return;
  diarioListo = true;
  aplicarEstados();
  actualizarBotones();
}

// Coloca cada página en su "pila" correspondiente:
// - antes del índice actual → volteada a la izquierda (rotateY -180deg)
// - la página actual        → plana, arriba de todo (rotateY 0deg)
// - después del índice      → plana, escondida debajo (rotateY 0deg)
function aplicarEstados(){
  const paginas = obtenerPaginas();
  paginas.forEach((pagina, i) => {
    if(i < indiceActual){
      pagina.style.transform = 'rotateY(-180deg)';
      pagina.style.zIndex = i;
      pagina.style.pointerEvents = 'none';
    } else if(i === indiceActual){
      pagina.style.transform = 'rotateY(0deg)';
      pagina.style.zIndex = 100;
      pagina.style.pointerEvents = 'auto';
    } else {
      pagina.style.transform = 'rotateY(0deg)';
      pagina.style.zIndex = paginas.length - i;
      pagina.style.pointerEvents = 'none';
    }
  });
}

function irAPagina(nuevoIndice){
  const paginas = obtenerPaginas();
  if(nuevoIndice < 0 || nuevoIndice >= paginas.length || nuevoIndice === indiceActual) return;

  // breve sombra que cruza el libro mientras se voltea, para más realismo
  const paginaQueVoltea = nuevoIndice > indiceActual ? paginas[indiceActual] : paginas[nuevoIndice];
  paginaQueVoltea.classList.add('volteando');
  setTimeout(() => paginaQueVoltea.classList.remove('volteando'), 950);

  indiceActual = nuevoIndice;
  aplicarEstados();
  actualizarBotones();

  if(paginas[indiceActual].classList.contains('pagina-final-fija')){
    setTimeout(() => lanzarConfeti(paginas[indiceActual]), 400);
  }
}

function actualizarBotones(){
  const paginas = obtenerPaginas();
  btnPrev.disabled = indiceActual === 0;
  btnNext.disabled = indiceActual === paginas.length - 1;
}

btnPrev.addEventListener('click', (e) => { irAPagina(indiceActual - 1); lanzarMiniCorazones(e.currentTarget); });
btnNext.addEventListener('click', (e) => { irAPagina(indiceActual + 1); lanzarMiniCorazones(e.currentTarget); });

document.addEventListener('keydown', (e) => {
  if(diario.hidden) return;
  if(e.key === 'ArrowRight') irAPagina(indiceActual + 1);
  if(e.key === 'ArrowLeft') irAPagina(indiceActual - 1);
});

let inicioX = null;
diario.addEventListener('touchstart', (e) => { inicioX = e.touches[0].clientX; });
diario.addEventListener('touchend', (e) => {
  if(inicioX === null) return;
  const delta = e.changedTouches[0].clientX - inicioX;
  if(Math.abs(delta) > 50){
    delta < 0 ? irAPagina(indiceActual + 1) : irAPagina(indiceActual - 1);
  }
  inicioX = null;
});

document.getElementById('reiniciar').addEventListener('click', () => irAPagina(0));


/* =========================================================
   4) AGREGAR / ELIMINAR PÁGINAS
   ========================================================= */
const btnAgregar = document.getElementById('agregarPagina');
const btnEliminar = document.getElementById('eliminarPagina');

function crearPaginaNueva(){
  const articulo = document.createElement('article');
  articulo.className = 'pagina agregada';
  articulo.innerHTML = `
    <div class="spread">
      <div class="hoja-flor hoja-flor-tl">🌸</div>
      <div class="hoja-flor hoja-flor-br">🌸</div>
      <div class="hoja-corazon hc1">💛</div>
      <div class="hoja-corazon hc2">💛</div>

      <div class="mitad mitad-izq">
        <h2 class="spread-titulo" contenteditable="true">Escribe un título <span class="titulo-corazon">💗</span></h2>
        <p class="spread-texto" contenteditable="true">Haz clic aquí y escribe tu mensaje...</p>
      </div>

      <div class="espiral-central" aria-hidden="true"></div>

      <div class="mitad mitad-der">
        <div class="marco-imagen sin-foto">
          <img src="" alt="Foto">
          <span class="foto-vacia-texto">haz clic para<br>poner tu foto</span>
        </div>
      </div>
    </div>
  `;
  return articulo;
}

btnAgregar.addEventListener('click', () => {
  const paginaFinal = contenedorPaginas.querySelector('.pagina-final-fija');
  const nueva = crearPaginaNueva();
  contenedorPaginas.insertBefore(nueva, paginaFinal);

  const paginas = obtenerPaginas();
  const nuevoIndice = paginas.indexOf(nueva);
  irAPagina(nuevoIndice);
});

btnEliminar.addEventListener('click', () => {
  const agregadas = contenedorPaginas.querySelectorAll('.pagina.agregada');
  if(agregadas.length === 0) return;
  const ultima = agregadas[agregadas.length - 1];

  const paginas = obtenerPaginas();
  const indiceEliminar = paginas.indexOf(ultima);

  if(indiceEliminar === indiceActual){
    indiceActual = Math.max(0, indiceActual - 1);
  } else if(indiceEliminar < indiceActual){
    indiceActual -= 1;
  }
  ultima.remove();
  aplicarEstados();
  actualizarBotones();
});


/* =========================================================
   5) SUBIR FOTO AL HACER CLIC EN CUALQUIER MARCO
   ========================================================= */


/* =========================================================
   6) CONFETI EN LA PÁGINA FINAL
   ========================================================= */
function lanzarConfeti(paginaFinal){
  const spread = paginaFinal.querySelector('.spread');
  const simbolos = ['❤','💛','✨','💫','🌸'];
  for(let i = 0; i < 26; i++){
    setTimeout(() => {
      const c = document.createElement('span');
      c.className = 'confeti';
      c.textContent = simbolos[Math.floor(Math.random() * simbolos.length)];
      c.style.left = Math.random() * 100 + '%';
      c.style.animationDuration = (3 + Math.random() * 2.5) + 's';
      c.style.fontSize = (0.9 + Math.random() * 1.1) + 'rem';
      spread.appendChild(c);
      setTimeout(() => c.remove(), 6000);
    }, i * 120);
  }
}

/* =========================================================
   7) MINI CORAZONES AL PASAR DE PÁGINA
   ========================================================= */
function lanzarMiniCorazones(boton){
  const rect = boton.getBoundingClientRect();
  const simbolos = ['❤','💕','✨'];
  for(let i = 0; i < 4; i++){
    const c = document.createElement('span');
    c.className = 'mini-corazon';
    c.textContent = simbolos[Math.floor(Math.random() * simbolos.length)];
    c.style.left = (rect.left + rect.width/2 + (Math.random()*40-20)) + 'px';
    c.style.top = (rect.top + (Math.random()*10-5)) + 'px';
    c.style.fontSize = (0.8 + Math.random()*0.6) + 'rem';
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 1000);
  }
}
