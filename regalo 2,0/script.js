const pantalla = document.getElementById('pantalla');
const marcador = document.getElementById('marcador');
const puntosTxt = document.getElementById('puntos');
const tarro = document.getElementById('tarro');
const cartaHolo = document.getElementById('carta-holo');
const nucleoBtn = document.getElementById('nucleo-btn');
const beso = document.getElementById('beso-emoji');

// Elementos de las fases
const pantallaInicio = document.getElementById('pantalla-inicio');
const btnComenzar = document.getElementById('btn-comenzar');
const contenedorTrivia = document.getElementById('contenedor-trivia');
const preguntaTexto = document.getElementById('pregunta-texto');
const opcionesBox = document.getElementById('opciones-box');
const contenedorRecuerdos = document.getElementById('contenedor-recuerdos');
const recuerdoTexto = document.getElementById('recuerdo-texto');
const btnSiguienteRecuerdo = document.getElementById('btn-siguiente-recuerdo');

let puntos = 0; let deseosDados = 0; let juegoActivo = false; let triviaActual = 0; let recuerdoActual = 0;

// BOTÓN INICIAL: Activa el juego
btnComenzar.onclick = () => {
    pantallaInicio.classList.add('oculto');
    marcador.classList.remove('oculto');
    juegoActivo = true;
};

// Generador de efectos de sonido
function reproducirSonido(tipo) {
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator(); const gain = ctx.createGain();
        osc.connect(gain); gain.connect(ctx.destination);
        if (tipo === 'pop') {
            osc.type = 'sine'; osc.frequency.setValueAtTime(400, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.1);
            gain.gain.setValueAtTime(0.3, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
            osc.start(); osc.stop(ctx.currentTime + 0.1);
        } else if (tipo === 'bomba') {
            osc.type = 'triangle'; osc.frequency.setValueAtTime(150, ctx.currentTime);
            osc.frequency.linearRampToValueAtTime(40, ctx.currentTime + 0.3);
            gain.gain.setValueAtTime(0.5, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
            osc.start(); osc.stop(ctx.currentTime + 0.3);
        }
    } catch(e) { console.log("Audio no soportado"); }
}

// Configuración de los textos (Edítalos si quieres cambiar la historia)
const bancoTrivia = [
    { pregunta: "Si estuviéramos en un videojuego, ¿cuál sería nuestro mapa favorito?", opciones: ["Un mundo de RPG de fantasía", "Un mapa pixel art clásico", "Una isla de supervivencia", "Nuestra propia casa digital"], correcta: 0 },
    { pregunta: "¿Cuál es mi detalle favorito que siempre me hace sonreír?", opciones: ["Tus abrazos de la nada", "Tus mensajes de buenos días", "Cuando jugamos juntos", "Tu risa compartida"], correcta: 2 }
];
const bancoRecuerdos = [
    "⭐ Logro Desbloqueado: Cada risa, cada partida jugada y cada momento juntos es mi tesoro favorito.",
    "⭐ Coleccionable obtenido: Eres mi persona favorita en todo el servidor de la vida.",
    "⭐ Nivel Completado: Gracias por ser el mejor novio del mundo y hacer mi mundo más brillante."
];
const deseos = [
    "✨ Deseo 1: Que logres cada meta y proyecto este año",
    "✨ Deseo 2: Que nunca te falte felicidad y sonrisas",
    "✨ Deseo 3: Estar a tu lado para celebrarte siempre"
];

// Fase 1: Minijuego
const intervaloCae = setInterval(() => {
    if (!juegoActivo) return;
    const obj = document.createElement('div'); obj.className = 'objeto-cae';
    const randomType = Math.random();
    if (randomType < 0.3) { obj.innerText = '⭐'; obj.style.animationDuration = '1.5s'; }
    else if (randomType < 0.6) { obj.innerText = '💣'; obj.style.animationDuration = '3s'; }
    else { obj.innerText = '💝'; obj.style.animationDuration = '2.5s'; }
    obj.style.left = (Math.random() * 480 + 20) + 'px';

    obj.addEventListener('mousedown', () => {
        if (obj.innerText === '💣') {
            reproducirSonido('bomba'); puntos = Math.max(0, puntos - 1); puntosTxt.innerText = puntos;
            pantalla.style.animation = "sacudida 0.2s 2"; setTimeout(() => pantalla.style.animation = "", 200);
        } else {
            reproducirSonido('pop'); puntos++; puntosTxt.innerText = puntos;
        }
        obj.remove();
        if (puntos >= 5) {
            juegoActivo = false; clearInterval(intervaloCae);
            document.querySelectorAll('.objeto-cae').forEach(e => e.remove());
            marcador.innerText = "¡Nivel 1 Completado! Carga de datos...";
            setTimeout(iniciarFaseTrivia, 800);
        }
    });
    pantalla.appendChild(obj); setTimeout(() => { obj.remove(); }, 4000);
}, 500);

// Fase 2: Trivia
function iniciarFaseTrivia() { marcador.innerText = "🔒 Desbloqueo de Seguridad: Trivia de Amor"; contenedorTrivia.classList.remove('oculto'); mostrarPregunta(); }
function mostrarPregunta() {
    opcionesBox.innerHTML = ""; const datos = bancoTrivia[triviaActual]; preguntaTexto.innerText = datos.pregunta;
    datos.opciones.forEach((opc, index) => {
        const btn = document.createElement('button'); btn.className = 'btn-choice'; btn.innerText = opc;
        btn.onclick = () => verificarRespuesta(index); opcionesBox.appendChild(btn);
    });
}
function verificarRespuesta(indiceElegido) {
    if (indiceElegido === bancoTrivia[triviaActual].correcta) {
        reproducirSonido('pop');
        triviaActual++; if (triviaActual < bancoTrivia.length) { mostrarPregunta(); } else { contenedorTrivia.classList.add('oculto'); iniciarFaseRecuerdos(); }
    } else {
        reproducirSonido('bomba');
        contenedorTrivia.classList.add('sacudir'); preguntaTexto.innerText = "❌ Nop, ¡Inténtalo de nuevo amor! 😂";
        setTimeout(() => { contenedorTrivia.classList.remove('sacudir'); preguntaTexto.innerText = bancoTrivia[triviaActual].pregunta; }, 1000);
    }
}

// Fase 3: Recuerdos
function iniciarFaseRecuerdos() { marcador.innerText = "📖 Abriendo el archivo de recuerdos..."; contenedorRecuerdos.classList.remove('oculto'); mostrarRecuerdo(); }
function mostrarRecuerdo() { recuerdoTexto.innerText = bancoRecuerdos[recuerdoActual]; }
btnSiguienteRecuerdo.onclick = () => {
    reproducirSonido('pop');
    recuerdoActual++; if (recuerdoActual < bancoRecuerdos.length) { mostrarRecuerdo(); } else { contenedorRecuerdos.classList.add('oculto'); marcador.innerText = "🔮 El Tarro de los Deseos"; tarro.classList.remove('oculto'); }
};

// Fase 4: Tarro (Con Sonido Tierno, Frase y Brillitos)
tarro.addEventListener('mousedown', () => {
    if (deseosDados >= 3) return;
    
    reproducirSonido('pop'); // 🔊 ¡Suena el sonido característico aquí!
    tarro.classList.add('sacudir'); setTimeout(() => tarro.classList.remove('sacudir'), 300);
    
    const frase = document.createElement('div'); frase.className = 'frase-tarro'; frase.innerText = deseos[deseosDados];
    frase.style.left = '90px'; frase.style.top = '220px'; frase.style.setProperty('--fx', (Math.random() * 80 - 40) + 'px');
    pantalla.appendChild(frase);

    for (let i = 0; i < 6; i++) {
        const brillo = document.createElement('div'); brillo.className = 'frase-tarro'; brillo.innerText = '✨'; brillo.style.fontSize = '16px';
        brillo.style.left = '250px'; brillo.style.top = '240px'; brillo.style.setProperty('--fx', (Math.random() * 160 - 80) + 'px');
        pantalla.appendChild(brillo); setTimeout(() => brillo.remove(), 1500);
    }

    deseosDados++;
    if (deseosDados >= 3) {
        setTimeout(() => {
            tarro.style.transition = "all 0.5s"; tarro.style.transform = "scale(0)"; tarro.style.opacity = "0"; marcador.classList.add('oculto');
            setTimeout(() => { tarro.classList.add('oculto'); cartaHolo.classList.remove('oculto'); }, 500);
        }, 3000);
    }
});

// Fase 5: Final
nucleoBtn.addEventListener('mousedown', () => {
    reproducirSonido('pop');
    cartaHolo.classList.add('tarjeta-desbloqueada');
    setTimeout(() => {
        cartaHolo.classList.add('desvanecer-holograma'); crearExplosionFlor(275, 275);
        lanzarCohete(120, 150, '#ff2a6d'); lanzarCohete(420, 130, '#00f2fe'); lanzarCohete(275, 90, '#fee440');
    }, 2200);
    setTimeout(() => { beso.classList.add('lanzar-beso'); }, 2300);
});

function crearExplosionFlor(cx, cy) {
    const capas = 5; const partPorCapa = 18; const colores = ['#ff2a6d', '#ff65a3', '#00f2fe', '#fee440', '#ffffff'];
    for (let c = 0; c < capas; c++) {
        const fuerza = (c + 1) * 38; const col = colores[c];
        for (let i = 0; i < partPorCapa; i++) {
            const p = document.createElement('div'); p.className = 'particula-flor'; const tam = 12 - (c * 1.5);
            p.style.width = tam + 'px'; p.style.height = tam + 'px'; p.style.backgroundColor = col; p.style.boxShadow = `0 0 10px ${col}`;
            p.style.left = (cx - tam/2) + 'px'; p.style.top = (cy - tam/2) + 'px'; const ang = (i / partPorCapa) * Math.PI * 2;
            p.style.setProperty('--mx', Math.cos(ang) * fuerza + 'px'); p.style.setProperty('--my', Math.sin(ang) * fuerza + 'px');
            pantalla.appendChild(p); setTimeout(() => p.remove(), 1500);
        }
    }
}
function lanzarCohete(x, y, color) {
    for (let i = 0; i < 15; i++) {
        const c = document.createElement('div'); c.className = 'fuego-artificial'; const d = Math.random() * 6 + 3;
        c.style.width = d + 'px'; c.style.height = d + 'px'; c.style.backgroundColor = color; c.style.boxShadow = `0 0 8px ${color}`;
        c.style.left = x + 'px'; c.style.top = y + 'px'; const ang = Math.random() * Math.PI * 2; const f = Math.random() * 110 + 40;
        c.style.setProperty('--fx', Math.cos(ang) * f + 'px'); c.style.setProperty('--fy', Math.sin(ang) * f + 'px');
        pantalla.appendChild(c); setTimeout(() => c.remove(), 1200);
    }
}