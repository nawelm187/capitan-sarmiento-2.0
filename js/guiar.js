// «Guiame»: punto azul con tu ubicación, ruta por las calles y guía paso a paso en el mapa 3D.
import * as THREE from 'three';
import { toLocal, toLngLat } from './geo.js';
import { makeRouter } from './routing.js';
import { CAR_HW } from './roads.js';
import { REDUCED_MOTION } from './config.js';
import { on, emit } from './bus.js';
import { hablar, callar, soportado as hayVoz } from './voz.js';
import { armarCamino, estado, maniobras, rumboEn, puntoEn, FLECHA, frase, textoMetros, minutos } from './guiar-lib.js';

const WALK_HW = new Set([...CAR_HW, 'footway', 'path', 'pedestrian', 'track', 'steps', 'cycleway']);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function initGuiar({ scene, camera, controls, world, places, meta, nav }) {
  const byId = new Map(places.map((p) => [p.id, p]));
  const routers = {};
  const routerFor = (modo) => (routers[modo] ||= makeRouter(world.roads, modo === 'car' ? CAR_HW : WALK_HW));
  const nombres = world.roads.filter((r) => r.name && r.pts?.length > 1);
  const nombreEn = (x, z) => {
    let best = null, bd = 25;
    for (const r of nombres) for (let i = 0; i < r.pts.length - 1; i++) {
      const a = r.pts[i], b = r.pts[i + 1], dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1;
      const t = Math.min(1, Math.max(0, ((x - a.x) * dx + (z - a.z) * dz) / l2));
      const d = Math.hypot(x - a.x - dx * t, z - a.z - dz * t);
      if (d < bd) { bd = d; best = r.name; }
    }
    return best;
  };

  // ---------- Punto azul ----------
  const yo = new THREE.Group(); yo.visible = false; yo.renderOrder = 50;
  const mat = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthTest: false, depthWrite: false });
  const halo = new THREE.Mesh(new THREE.CircleGeometry(1, 40), mat(0x2f80ff, 0.18)); halo.rotation.x = -Math.PI / 2; halo.position.y = 0.4; halo.renderOrder = 50;
  const aro = new THREE.Mesh(new THREE.SphereGeometry(2.6, 20, 14), mat(0xffffff)); aro.position.y = 2.6; aro.renderOrder = 51;
  const bola = new THREE.Mesh(new THREE.SphereGeometry(1.9, 20, 14), mat(0x1a73e8)); bola.position.y = 2.6; bola.renderOrder = 52;
  const flecha = new THREE.Mesh(new THREE.ConeGeometry(2.4, 6, 3), mat(0x1a73e8)); flecha.rotation.x = Math.PI / 2; flecha.renderOrder = 52;
  const flechaG = new THREE.Group(); flecha.position.set(0, 0, -5.5); flechaG.add(flecha); flechaG.position.y = 2.6; flechaG.renderOrder = 52;
  yo.add(halo, aro, bola, flechaG); scene.add(yo);
  const destino = new THREE.Group(); destino.visible = false;
  const pin = new THREE.Mesh(new THREE.ConeGeometry(3.2, 9, 14), mat(0xe53935)); pin.rotation.x = Math.PI; pin.position.y = 9; pin.renderOrder = 53;
  const pinTop = new THREE.Mesh(new THREE.SphereGeometry(3.4, 16, 12), mat(0xe53935)); pinTop.position.y = 14; pinTop.renderOrder = 53;
  destino.add(pin, pinTop); scene.add(destino);

  // ---------- Ruta ----------
  let rutaMesh = null;
  const rutaMat = new THREE.MeshBasicMaterial({ color: 0x1a73e8, transparent: true, opacity: 0.92, depthTest: false });
  function dibujarRuta(cam) {
    if (rutaMesh) { scene.remove(rutaMesh); rutaMesh.geometry.dispose(); rutaMesh = null; }
    if (!cam || cam.pts.length < 2) return;
    const curve = new THREE.CurvePath();
    for (let i = 1; i < cam.pts.length; i++) curve.add(new THREE.LineCurve3(new THREE.Vector3(cam.pts[i - 1].x, 1.4, cam.pts[i - 1].z), new THREE.Vector3(cam.pts[i].x, 1.4, cam.pts[i].z)));
    rutaMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.min(800, cam.pts.length * 10), 1.5, 6, false), rutaMat);
    rutaMesh.renderOrder = 40; rutaMesh.name = 'guia-ruta'; scene.add(rutaMesh);
  }

  // ---------- Pantalla ----------
  const hud = document.createElement('div'); hud.id = 'guiar'; hud.hidden = true; hud.setAttribute('role', 'region'); hud.setAttribute('aria-label', 'Guía paso a paso');
  hud.innerHTML = `<div class="guiar__top"><span class="guiar__flecha" id="gFlecha">⬆️</span><div><b id="gTexto"></b><small id="gDist"></small></div><i class="guiar__prog" id="gProg" aria-hidden="true"></i></div>
    <div class="guiar__bot"><span id="gResumen"></span>
      <button type="button" id="gModo" aria-label="Cambiar entre a pie y en auto">🚶</button>
      <button type="button" id="gVoz" aria-pressed="false" aria-label="Voz">🔇</button>
      <button type="button" id="gSim" aria-pressed="false">▶ Probar sin GPS</button>
      <button type="button" id="gSalir">Salir</button></div>`;
  document.body.appendChild(hud);
  const q = (s) => hud.querySelector(s);
  const btnYo = document.createElement('button'); btnYo.id = 'btn-yo'; btnYo.className = 'fab fab--text'; btnYo.type = 'button'; btnYo.innerHTML = '📍 Mi ubicación'; btnYo.setAttribute('aria-label', 'Mostrar dónde estoy'); btnYo.title = 'Dónde estoy';
  const msg = document.createElement('div'); msg.id = 'guiar-msg'; msg.hidden = true; msg.setAttribute('role', 'status');
  const btnCentrar = document.createElement('button'); btnCentrar.id = 'guiar-centrar'; btnCentrar.type = 'button'; btnCentrar.textContent = '🎯 Seguirme'; btnCentrar.hidden = true;
  document.body.append(msg, btnCentrar);
  let msgT = 0;
  const aviso = (t, ms = 5000) => { msg.textContent = t; msg.hidden = false; clearTimeout(msgT); if (ms) msgT = setTimeout(() => { msg.hidden = true; }, ms); };

  // ---------- Estado ----------
  const S = { gps: null, pos: null, rumbo: 0, watch: null, dest: null, modo: 'walk', cam: null, mans: null, desde: 0, fuera: 0, seguir: false, voz: false, ultimaFrase: '', sim: null, ultimoCalc: 0, llego: false, yaDijo: new Set(), paradas: null, pi: 0 };

  function ponerPos(lat, lng, precision, rumboGps) {
    const p = toLocal(lng, lat);
    const dentro = Math.abs(p.x) <= world.half && Math.abs(p.z) <= world.half;
    S.gps = { lat, lng, precision: precision || 20 };
    if (!dentro) { S.pos = null; yo.visible = false; return false; }
    if (S.pos) { // suaviza saltos chicos
      const k = precision > 40 ? 0.25 : 0.55; const nx = S.pos.x + (p.x - S.pos.x) * k, nz = S.pos.z + (p.z - S.pos.z) * k;
      const mov = Math.hypot(nx - S.pos.x, nz - S.pos.z); if (mov > 1.5 && rumboGps == null) S.rumbo = Math.atan2(nx - S.pos.x, nz - S.pos.z);
      S.pos = { x: nx, z: nz };
    } else S.pos = p;
    if (rumboGps != null && Number.isFinite(rumboGps)) S.rumbo = Math.PI - (rumboGps * Math.PI) / 180; // GPS: 0° = norte; nuestro rumbo atan2(dx,dz): norte = π
    yo.visible = true; yo.position.set(S.pos.x, 0, S.pos.z);
    const r = Math.max(6, Math.min(80, precision || 20)); halo.scale.set(r, r, 1);
    flechaG.rotation.y = S.rumbo;
    return true;
  }
  function errorGps(err) {
    if (S.dest && !S.cam) { desdePlaza(); setTimeout(() => aviso(err.code === 1 ? 'No diste permiso para usar tu ubicación (se activa en el candado de la barra del navegador). Te muestro la ruta desde la plaza.' : 'No pude saber dónde estás. Te muestro la ruta desde la plaza.', 9000), 50); return; }
    aviso(err.code === 1 ? 'No diste permiso para usar tu ubicación. Podés activarlo en el candado de la barra del navegador.' : 'No pude saber dónde estás. Probá al aire libre.', 7000);
  }
  function mirarGps(alPrimero) {
    if (!navigator.geolocation) { aviso('Tu navegador no permite usar la ubicación.', 6000); return; }
    if (S.watch != null) { if (S.gps && alPrimero) alPrimero(!!S.pos); return; }
    let primero = true;
    S.watch = navigator.geolocation.watchPosition((pos) => {
      if (S.sim) return;
      const ok = ponerPos(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy, pos.coords.speed > 0.8 ? pos.coords.heading : null);
      if (primero) { primero = false; if (!ok) aviso('Estás fuera del mapa del pueblo. Igual podés mirar la ruta o usar «Probar sin GPS».', 8000); alPrimero?.(ok); }
      if (ok) alMoverse();
    }, errorGps, { enableHighAccuracy: true, maximumAge: 4000, timeout: 20000 });
  }
  function soltarGps() { if (S.watch != null) { try { navigator.geolocation.clearWatch(S.watch); } catch { /* nada */ } S.watch = null; } }

  // ---------- Cámara que sigue ----------
  let azim = null, anim = 0;
  function seguirCamara(dt) {
    if (!S.seguir || !S.pos) return;
    const objetivo = new THREE.Vector3(S.pos.x, 0, S.pos.z);
    const rum = S.cam ? rumboEn(S.cam, estado(S.cam, S.mans, S.pos, S.desde).s, 18) : S.rumbo;
    const off = camera.position.clone().sub(controls.target); const dist = THREE.MathUtils.clamp(off.length(), 55, 140); const pitch = THREE.MathUtils.degToRad(58);
    const objAz = rum + Math.PI; // la cámara se pone detrás de quien avanza
    if (azim == null) azim = Math.atan2(off.x, off.z);
    let d = objAz - azim; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    const k = REDUCED_MOTION ? 1 : 1 - Math.exp(-dt * 2.2); azim += d * k;
    const to = objetivo.clone().add(new THREE.Vector3(Math.sin(azim) * dist * Math.cos(pitch), dist * Math.sin(pitch), Math.cos(azim) * dist * Math.cos(pitch)));
    const kk = REDUCED_MOTION ? 1 : 1 - Math.exp(-dt * 3);
    controls.target.lerp(objetivo, kk); camera.position.lerp(to, kk);
  }
  function irA(x, z, dist = 90) { const ll = toLngLat(x, z); nav.flyTo(ll.lng, ll.lat, { dist, pitch: 58, dur: 1.0 }); }

  // ---------- Guía ----------
  function calcular(desdePos) {
    const dst = S.dest; const A = desdePos || S.pos; if (!dst || !A) return false;
    const B = toLocal(dst.lng, dst.lat);
    const pts = routerFor(S.modo).route(A, B);
    const crudo = pts || [A, B];
    S.cam = armarCamino(crudo); S.mans = maniobras(S.cam, nombreEn); S.desde = 0; S.fuera = 0; S.ultimoCalc = Date.now(); S.yaDijo.clear(); S.llego = false;
    S.recta = !pts; dibujarRuta(S.cam); return true;
  }
  function pintar() {
    if (!S.dest || !S.cam) return;
    const e = S.pos ? estado(S.cam, S.mans, S.pos, S.desde) : { falta: S.cam.total, prox: S.mans[0], enMetros: S.mans[0]?.s || 0, s: 0 };
    if (S.pos) S.desde = Math.max(S.desde, e.i || 0);
    const m = e.prox;
    q('#gFlecha').textContent = S.llego ? '🏁' : m.tipo === 'llegada' ? '⬆️' : FLECHA[m.tipo];
    q('#gTexto').textContent = S.llego ? `Llegaste a ${S.dest.name}` : (m.tipo === 'llegada' ? `Seguí derecho hasta ${S.dest.name}` : frase(m));
    q('#gDist').textContent = S.llego ? '' : (S.pos ? `En ${textoMetros(e.enMetros)}` : 'Esperando tu ubicación…');
    q('#gResumen').innerHTML = `${S.paradas ? `Parada ${S.pi + 1} de ${S.paradas.length} · ` : ''}<b>${esc(S.dest.name)}</b> · ${textoMetros(e.falta)} · ${minutos(e.falta, S.modo)} min${S.recta ? ' · en línea recta' : ''}`;
    q('#gProg').style.setProperty('--p', `${S.cam.total ? Math.max(0, Math.min(100, (1 - e.falta / S.cam.total) * 100)) : 0}%`);
    q('#gModo').textContent = S.modo === 'car' ? '🚗 En auto' : '🚶 A pie';
    q('#gVoz').textContent = S.voz ? '🔊 Voz' : '🔇 Voz'; q('#gVoz').setAttribute('aria-pressed', String(S.voz)); q('#gVoz').hidden = !hayVoz;
    q('#gSim').setAttribute('aria-pressed', String(!!S.sim)); q('#gSim').textContent = S.sim ? '⏹ Parar prueba' : '▶ Probar sin GPS';
    if (S.voz && S.pos && !S.llego) {
      const clave = `${S.mans.indexOf(m)}:${e.enMetros < 60 ? 'ya' : e.enMetros < 200 ? 'pronto' : 'lejos'}`;
      if (!S.yaDijo.has(clave) && e.enMetros < 200) { S.yaDijo.add(clave); hablar(`${e.enMetros < 60 ? '' : `En ${textoMetros(e.enMetros).replace(' m', ' metros')}, `}${m.tipo === 'llegada' ? 'llegás a tu destino' : frase(m)}`); }
    }
  }
  function alMoverse() {
    if (!S.dest || !S.pos) return;
    if (!S.cam) { calcular(); pintar(); return; }
    const e = estado(S.cam, S.mans, S.pos, S.desde);
    const umbral = S.modo === 'car' ? 55 : 35;
    if (e.d > umbral && !S.sim) { S.fuera++; if (S.fuera >= 3 && Date.now() - S.ultimoCalc > 8000) { aviso('Te saliste del camino: busco otro…', 3000); calcular(); } }
    else S.fuera = 0;
    if (e.llegó && !S.llego) {
      S.llego = true;
      const sig = S.paradas && S.pi < S.paradas.length - 1 ? S.paradas[S.pi + 1] : null;
      const t = sig ? `Llegaste a ${S.dest.name}. Seguimos con ${sig.name}.` : `Llegaste a ${S.dest.name}`;
      if (S.voz) hablar(t); aviso(`🏁 ${t}`, sig ? 4000 : 9000);
      if (sig) setTimeout(() => { if (S.dest && S.paradas && S.paradas[S.pi + 1] === sig) siguienteParada(); }, 3500);
    }
    pintar();
  }

  // Sin GPS, sin permiso o fuera del pueblo: se muestra la ruta desde la plaza (y se puede recorrer con «Probar sin GPS»).
  function desdePlaza() {
    if (!S.dest) return;
    calcular({ x: 0, z: 0 }); S.seguir = false; pintar();
    aviso('No te encuentro dentro del pueblo. Te muestro la ruta desde la plaza; con «Probar sin GPS» la recorrés en el mapa.', 9000);
    const m = puntoEn(S.cam, S.cam.total / 2); irA(m.x, m.z, Math.max(150, S.cam.total * 0.9));
  }
  function siguienteParada() {
    const eraSim = !!S.sim; S.pi++; S.dest = S.paradas[S.pi];
    const t = toLocal(S.dest.lng, S.dest.lat); destino.position.set(t.x, 0, t.z);
    calcular(S.pos || { x: 0, z: 0 }); S.sim = eraSim ? { s: 0 } : null; S.seguir = !!S.pos; pintar();
  }
  /** Varias paradas: se ordenan de la más cercana a la más lejana y la guía pasa sola de una a otra. */
  function varios(ids, modo) {
    const lista = (ids || []).map((i) => byId.get(i)).filter(Boolean);
    if (lista.length < 1) return;
    let desde = S.pos || { x: 0, z: 0 }; const resto = [...lista], orden = [];
    while (resto.length) {
      let bi = 0, bd = Infinity;
      resto.forEach((p, i) => { const q = toLocal(p.lng, p.lat), d = Math.hypot(q.x - desde.x, q.z - desde.z); if (d < bd) { bd = d; bi = i; } });
      const [p] = resto.splice(bi, 1); orden.push(p); desde = toLocal(p.lng, p.lat);
    }
    empezar(orden[0], modo); S.paradas = orden.length > 1 ? orden : null; S.pi = 0; pintar();
  }
  function empezar(id, modo) {
    const p = typeof id === 'string' ? byId.get(id) : id; if (!p) return;
    S.dest = p; S.paradas = null; S.pi = 0; S.modo = modo || S.modo; S.cam = null; S.llego = false; S.recta = false; S.sim = null;
    const t = toLocal(p.lng, p.lat); destino.position.set(t.x, 0, t.z); destino.visible = true;
    hud.hidden = false; document.body.classList.add('guiando'); emit('guiar:start', p);
    q('#gTexto').textContent = 'Buscando tu ubicación…'; q('#gDist').textContent = ''; q('#gResumen').textContent = p.name;
    mirarGps((ok) => {
      if (ok === false || !S.pos) { desdePlaza(); return; }
      calcular(); S.seguir = true; btnCentrar.hidden = true; pintar(); irA(S.pos.x, S.pos.z, 90);
    });
    if (S.pos && S.watch == null) { calcular(); S.seguir = true; pintar(); irA(S.pos.x, S.pos.z, 90); }
    else if (!navigator.geolocation) { calcular({ x: 0, z: 0 }); pintar(); }
  }
  function salir() {
    S.dest = null; S.paradas = null; S.cam = null; S.seguir = false; S.sim = null; hud.hidden = true; destino.visible = false; dibujarRuta(null); callar();
    document.body.classList.remove('guiando'); btnCentrar.hidden = true; azim = null; emit('guiar:stop');
  }

  // Probar sin GPS: un punto azul recorre la ruta (útil para ver cómo funciona desde tu casa).
  function simular() {
    if (S.sim) { S.sim = null; pintar(); return; }
    if (!S.cam) return;
    if (S.cam.pts.length < 2) return;
    const cam = S.cam; S.sim = { s: 0 }; S.seguir = true; btnCentrar.hidden = true; S.llego = false; S.yaDijo.clear();
    const a = cam.pts[0]; S.pos = { x: a.x, z: a.z }; yo.visible = true; yo.position.set(a.x, 0, a.z);
  }
  function avanzarSim(dt) {
    if (!S.sim || !S.cam) return;
    S.sim.s = Math.min(S.cam.total, S.sim.s + dt * (S.modo === 'car' ? 22 : 9));
    const p = puntoEn(S.cam, S.sim.s); S.rumbo = rumboEn(S.cam, S.sim.s, 8);
    S.pos = { x: p.x, z: p.z }; yo.visible = true; yo.position.set(p.x, 0, p.z); flechaG.rotation.y = S.rumbo; halo.scale.set(8, 8, 1);
    alMoverse();
    if (S.sim.s >= S.cam.total) S.sim = null;
  }

  // ---------- Botones ----------
  btnYo.addEventListener('click', () => {
    mirarGps((ok) => { if (ok) irA(S.pos.x, S.pos.z, 110); });
    if (S.pos) { irA(S.pos.x, S.pos.z, 110); aviso('📍 Acá estás.', 2500); } else aviso('Buscando tu ubicación…', 4000);
  });
  btnCentrar.addEventListener('click', () => { S.seguir = true; btnCentrar.hidden = true; azim = null; });
  q('#gSalir').addEventListener('click', salir);
  q('#gModo').addEventListener('click', () => { S.modo = S.modo === 'car' ? 'walk' : 'car'; if (S.dest) { calcular(S.sim && S.pos ? S.pos : null); if (S.sim) S.sim.s = 0; pintar(); } });
  q('#gVoz').addEventListener('click', () => { S.voz = !S.voz; if (!S.voz) callar(); else hablar('Voz activada'); pintar(); });
  q('#gSim').addEventListener('click', simular);
  // Si la persona mueve el mapa con el dedo, dejamos de seguirla (y aparece «Seguirme»).
  const pausar = () => { if (S.dest && S.seguir) { S.seguir = false; btnCentrar.hidden = false; } };
  document.getElementById('gl')?.addEventListener('pointerdown', pausar);
  on('guiar:ir', ({ id, modo }) => empezar(id, modo));
  on('guiar:varios', ({ ids, modo }) => varios(ids, modo));
  on('guiar:yo', () => btnYo.click());

  return {
    montar() { const st = document.querySelector('.fab-stack'); if (st && !btnYo.isConnected) st.insertBefore(btnYo, st.querySelector('.fab-row')); },
    start: empezar, startVarios: varios, stop: salir, update(dt) { avanzarSim(dt); seguirCamara(dt); },
    get activo() { return !!S.dest; }, get pos() { return S.pos; },
    _estado: S,
  };
}
