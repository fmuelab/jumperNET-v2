import { useEffect, useState } from "react";
import VideoPortada from "../components/VideoPortada.jsx";
import CircuitoHero from "../components/CircuitoHero.jsx";
import Comparador from "../components/Comparador.jsx";
import VideoViaje from "../components/VideoViaje.jsx";
import Progreso from "../components/Progreso.jsx";
import Logo from "../components/Logo.jsx";
import { VERSION, EDICION, PUBLICADA, NOVEDADES } from "../lib/version.js";
import { PIEZAS, DUDAS } from "../lib/contenido.js";
import { EQUIPO, NOMBRES } from "../lib/equipo.js";
import { nodos as nodosApi } from "../lib/api.js";

/* Portada: una primera pantalla con la marca a todo lo ancho y el vídeo, y
   después siete bloques que van apareciendo al bajar. La idea, la diferencia,
   el recorrido, la red, los límites, las dudas y las salidas. */

const IDEAS = [
  {
    n: "01",
    t: "Entra por SOCKS5",
    d: "Tu navegador o la terminal apuntan a un proxy SOCKS5 en el puerto 1080. Se autentica con tu cuenta; no hay configuración de red que tocar.",
    mas: "Puedes probarlo con curl en una terminal o con la extensión del navegador. La red llega apagada: el interruptor del panel es lo que abre el circuito.",
  },
  {
    n: "02",
    t: "Tres relés, tres capas",
    d: "La red elige tres nodos vivos. Cada uno recibe un sobre cifrado que no puede leer: solo sabe a quién entregarlo.",
    mas: "El cifrado es ChaCha20-Poly1305 y va envolviendo el paquete salto a salto. Si giras el circuito, cambian los nodos sin cortar la sesión.",
  },
  {
    n: "03",
    t: "Sale por el exit",
    d: "El tercer nodo valida el destino, lo entrega y devuelve la respuesta. Lo que ve internet es su IP, no la tuya.",
    mas: "La salida solo permite 80 y 443 y descarta IP privadas o de loopback. El panel lanza una petición real para enseñarte la IP que vio el destino.",
  },
];

const PASOS = [
  { n: "01", t: "Crea la cuenta", d: "Solo email y contraseña; sin tarjeta y sin configuración de red." },
  { n: "02", t: "Elige el circuito", d: "Tres saltos al azar por defecto. En Pro puedes pedir de 3 a 7." },
  { n: "03", t: "Enciende la red", d: "Llega apagada. El interruptor abre el circuito y «girar» cambia los relés." },
  { n: "04", t: "Comprueba la salida", d: "El panel lanza una petición real y te enseña la IP que vio el destino." },
];

const DESTINOS = [
  { r: "/proyecto", n: "01", t: "El proyecto", d: "Qué es, qué resuelve, quién está detrás y qué no promete." },
  { r: "/funciona", n: "02", t: "Cómo funciona", d: "Los cuatro pasos, para qué sirve, el comando SOCKS5 y el laboratorio." },
  { r: "/tarifas", n: "03", t: "Tarifas", d: "Free, Pro de 3 a 7 saltos y un plan a medida." },
  { r: "/recursos", n: "04", t: "Recursos", d: "Documentación, dudas, descargas y el viaje en vídeo." },
];

export default function Inicio() {
  const [vivos, setVivos] = useState(null);
  const [sinApi, setSinApi] = useState(false);
  const [recarga, setRecarga] = useState(0);
  const [abierta, setAbierta] = useState(-1);

  useEffect(() => {
    let montado = true;
    const pide = () => nodosApi()
      .then((lista) => {
        if (!montado) return;
        const v = (lista || []).filter((n) => n.estado === "vivo");
        setVivos({
          total: v.length,
          infra: v.filter((n) => n.tipo !== "usuario").length,
          equipos: v.filter((n) => n.tipo === "usuario").length,
        });
        setSinApi(false);
      })
      .catch(() => { if (montado) setSinApi(true); });
    pide();
    const t = setInterval(pide, 15000);
    return () => { montado = false; clearInterval(t); };
  }, [recarga]);

  /* Los bloques entran al bajar: uno a uno, la primera vez que asoman.
     Sin IntersectionObserver o con el movimiento desactivado se ven ya. */
  useEffect(() => {
    const bloques = Array.from(document.querySelectorAll(".pgs-bloque"));
    const quieto = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
      || document.documentElement.dataset.anim === "off";
    if (!("IntersectionObserver" in window) || quieto) {
      bloques.forEach((b) => b.classList.add("pgs-visible"));
      return;
    }
    /* threshold 0: basta con que el bloque asome por abajo. Con un umbral más
       alto, una bajada rápida puede pasar de largo un bloque entero y dejarlo
       invisible para siempre. */
    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("pgs-visible");
        obs.unobserve(e.target);
      });
    }, { threshold: 0, rootMargin: "0px 0px -6% 0px" });
    bloques.forEach((b) => obs.observe(b));
    return () => obs.disconnect();
  }, []);

  const total = vivos?.total;
  const infra = vivos?.infra;
  const equipos = vivos?.equipos;

  return (
    <div className="pgs">
      <section className="pgs-hero" id="inicio" data-tour="hero">
        <div className="pgs-cinta">
          <span className="pgs-eyebrow mono">
            <i aria-hidden /> v{VERSION} · {total != null ? `${total} nodos vivos` : "red en vivo"} · 3 saltos
          </span>
          <p className="pgs-api mono">
            {sinApi
              ? "la API no responde ahora; las cifras vuelven solas"
              : `${infra ?? "—"} relés de infraestructura · ${equipos ?? "—"} equipos conectados`}
          </p>
        </div>

        <h1 className="pgs-marca">Jumper<span>NET</span></h1>

        <p className="pgs-lema">Tu conexión <em className="texto-gradiente">no va sola</em>.</p>

        <div className="pgs-video-hero hn-video-hero" data-tour="video">
          <VideoPortada />
        </div>

        <div className="pgs-pie-hero">
          <p className="pgs-lead">
            Un proxy <b>SOCKS5 con cuentas</b> que elige tres nodos vivos al azar, cifra
            cada salto y sale a internet por la red de salida. Sin histórico y sin
            encenderse hasta que tú lo pides.
          </p>

          <div className="pgs-acciones">
            <a className="btn primario grande" href="#/acceso/registro">
              Crear cuenta gratis <span aria-hidden>→</span>
            </a>
            <a className="btn grande" href="#/funciona">Cómo funciona</a>
          </div>
        </div>
      </section>

      <section className="pgs-bloque" id="que-es">
        <header className="pgs-cab">
          <div className="pgs-cab-fila">
            <span className="pgs-num mono">01</span>
            <span className="migas">qué es jumpernet</span>
          </div>
          <h2 className="pgs-h2">Tres ideas y cuatro piezas, <span className="texto-gradiente">en una sola vista</span></h2>
          <p className="pgs-sub">
            No es una VPN comercial ni anonimato de grado onion: es un circuito de tres
            saltos que puedes encender, apagar y mirar por dentro. Toca cada idea para
            ver el detalle.
          </p>
        </header>

        <div className="pgs-ideas">
          {IDEAS.map((x, k) => (
            <article key={x.t} className={`pgs-idea ${abierta === k ? "abierta" : ""}`}>
              <span className="pgs-idea-n mono">{x.n}</span>
              <div className="pgs-idea-txt">
                <h3>{x.t}</h3>
                <p>{x.d}</p>
                {abierta === k && <p className="pgs-idea-mas">{x.mas}</p>}
              </div>
              <button type="button" className="pgs-mas" aria-expanded={abierta === k}
                onClick={() => setAbierta(abierta === k ? -1 : k)}>
                {abierta === k ? "menos" : "saber más"}
                <span aria-hidden>{abierta === k ? "−" : "+"}</span>
              </button>
            </article>
          ))}
        </div>

        <ul className="pgs-piezas">
          {PIEZAS.map((p) => (
            <li key={p.tit}>
              <span className="pgs-pieza-ico" aria-hidden>{p.ico}</span>
              <div>
                <b>{p.tit}</b>
                <p>{p.txt}</p>
              </div>
              <span className="pgs-pieza-tag mono">{p.tag}</span>
            </li>
          ))}
        </ul>

        <div className="pgs-enlaces">
          <a className="btn" href="#/proyecto">Ver el proyecto completo <span aria-hidden>→</span></a>
          <a className="btn" href="#/funciona">Cómo funciona, paso a paso <span aria-hidden>→</span></a>
        </div>
      </section>

      <section className="pgs-bloque" id="diferencia" data-tour="diferencia">
        <header className="pgs-cab">
          <div className="pgs-cab-fila">
            <span className="pgs-num mono">02</span>
            <span className="migas">la diferencia</span>
          </div>
          <h2 className="pgs-h2">Lo que la web ve <span className="texto-gradiente">cuando navegas</span></h2>
          <p className="pgs-sub">
            El mismo escenario por dos caminos: directo o por JumperNET. Cambia el modo
            y mira lo que ve el destino en cada caso.
          </p>
        </header>
        <Comparador />
      </section>

      <section className="pgs-bloque" id="recorrido">
        <header className="pgs-cab">
          <div className="pgs-cab-fila">
            <span className="pgs-num mono">03</span>
            <span className="migas">el recorrido</span>
          </div>
          <h2 className="pgs-h2">Del registro a la salida, <span className="texto-gradiente">en cuatro pasos</span></h2>
          <p className="pgs-sub">
            El vídeo completo y los cuatro pasos, juntos. Puedes verlo o leerlo, y el
            progreso de lo que ya has explorado se guarda solo en este navegador.
          </p>
        </header>

        <div className="pgs-recorrido">
          <VideoViaje />
          <div className="pgs-recorrido-lado">
            <ol className="pgs-pasos">
              {PASOS.map((p) => (
                <li key={p.n}>
                  <span className="mono">{p.n}</span>
                  <div>
                    <b>{p.t}</b>
                    <p>{p.d}</p>
                  </div>
                </li>
              ))}
            </ol>
            <a className="btn" href="#/funciona">Los cuatro pasos, por escrito <span aria-hidden>→</span></a>
            <Progreso />
          </div>
        </div>
      </section>

      <section className="pgs-bloque" id="red">
        <header className="pgs-cab">
          <div className="pgs-cab-fila">
            <span className="pgs-num mono">04</span>
            <span className="migas">la red, ahora</span>
          </div>
          <h2 className="pgs-h2">Cifras medidas, <span className="texto-gradiente">no estimaciones</span></h2>
        </header>

        <div className="pgs-metricas">
          <div>
            <span className="mono">nodos activos</span>
            <b>{total != null ? total : "—"}</b>
            <span className="pgs-pie">
              {sinApi ? "API no accesible ahora" : `${infra ?? "…"} infra · ${equipos ?? "…"} equipos`}
            </span>
          </div>
          <div>
            <span className="mono">saltos por circuito</span>
            <b>3</b>
            <span className="pgs-pie">elegidos al azar</span>
          </div>
          <div>
            <span className="mono">cifrado</span>
            <b>ChaCha20</b>
            <span className="pgs-pie">Poly1305 · JENC</span>
          </div>
          <div>
            <span className="mono">puertos de salida</span>
            <b>80 / 443</b>
            <span className="pgs-pie">nada más</span>
          </div>
        </div>

        <div className="pgs-simulador" data-tour="simulador">
          <CircuitoHero />
        </div>

        <div className="pgs-red-pie">
          <span className="mono pgs-refresh-txt">
            cada 15 s · sin sesión
            <button type="button" className="pgs-refresh" onClick={() => setRecarga((v) => v + 1)}>
              ↻ actualizar
            </button>
          </span>
          <a className="btn" href="#/panel">Ver el panel de red <span aria-hidden>→</span></a>
        </div>

        <details className="pgs-notas">
          <summary>Novedades de la {EDICION} · publicada el {PUBLICADA}</summary>
          <ol>
            {NOVEDADES.map((n) => <li key={n}>{n}</li>)}
          </ol>
        </details>
      </section>

      <section className="pgs-bloque" id="limites">
        <header className="pgs-cab">
          <div className="pgs-cab-fila">
            <span className="pgs-num mono">05</span>
            <span className="migas">lo que sí y lo que no</span>
          </div>
          <h2 className="pgs-h2">Un proxy de verdad, <span className="texto-gradiente">sin promesas de más</span></h2>
          <p className="pgs-sub">
            Tres listas cortas: qué hace, qué no hace y qué guarda de ti. Es el mismo resumen
            honesto que está en la página del proyecto, sin letra pequeña.
          </p>
        </header>

        <div className="pgs-si-no">
          <div className="pgs-si-no-col">
            <span className="migas">sí hace</span>
            <ul>
              <li>Cambia tu IP de salida: el destino ve la del exit, no la tuya.</li>
              <li>Cifra cada salto con ChaCha20-Poly1305 y reenvía a ciegas.</li>
              <li>Sale solo por los puertos 80 y 443.</li>
              <li>Gira el circuito en caliente, sin cortar la sesión.</li>
            </ul>
          </div>
          <div className="pgs-si-no-col">
            <span className="migas">no hace</span>
            <ul>
              <li>No es una VPN comercial ni tiene servidores en 50 países.</li>
              <li>No es anonimato de grado onion: los nodos son pocos y del proyecto.</li>
              <li>No guarda histórico de webs ni de destinos.</li>
              <li>No se enciende sola: el interruptor es tuyo.</li>
            </ul>
          </div>
          <div className="pgs-si-no-col">
            <span className="migas">sí guarda</span>
            <ul>
              <li>Tu email y el nombre visible, si lo pones.</li>
              <li>El estado del circuito y cuándo cambió.</li>
              <li>Nada más: puedes borrar la cuenta de golpe.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="pgs-bloque" id="preguntas">
        <header className="pgs-cab">
          <div className="pgs-cab-fila">
            <span className="pgs-num mono">06</span>
            <span className="migas">preguntas frecuentes</span>
          </div>
          <h2 className="pgs-h2">Lo que suele <span className="texto-gradiente">preguntarse</span></h2>
          <p className="pgs-sub">
            Seis respuestas cortas, sin chatbot. Toca una pregunta para leerla entera.
          </p>
        </header>

        <div className="pgs-faq">
          {DUDAS.map(([p, r], i) => (
            <details key={p}>
              <summary>
                <span className="mono">{String(i + 1).padStart(2, "0")}</span>
                <b>{p}</b>
                <span className="pgs-faq-sig" aria-hidden />
              </summary>
              <p>{r}</p>
            </details>
          ))}
        </div>

        <div className="pgs-enlaces">
          <a className="btn" href="#/dudas">Todas las dudas, con buscador <span aria-hidden>→</span></a>
        </div>
      </section>

      <section className="pgs-bloque" id="explorar">
        <header className="pgs-cab">
          <div className="pgs-cab-fila">
            <span className="pgs-num mono">07</span>
            <span className="migas">sigue explorando</span>
          </div>
          <h2 className="pgs-h2">Todo el sitio, <span className="texto-gradiente">en cuatro puertas</span></h2>
          <p className="pgs-sub">
            Cada sección tiene sus pestañas: el proyecto y el equipo, los pasos, los
            usos y el laboratorio, las tarifas y los recursos. El dock de abajo solo
            enseña esas cinco secciones.
          </p>
        </header>

        <div className="pgs-dir">
          {DESTINOS.map((d) => (
            <a key={d.r} href={`#${d.r}`}>
              <span className="pgs-dir-n mono">{d.n}</span>
              <span className="pgs-dir-txt">
                <b>{d.t}</b>
                <span>{d.d}</span>
              </span>
              <span className="pgs-dir-flecha" aria-hidden>→</span>
            </a>
          ))}
        </div>

        <div className="pgs-equipo">
          <div className="pgs-equipo-txt">
            <div className="pgs-equipo-cab">
              <Logo tam={30} />
              <span className="migas">la marca y el equipo</span>
            </div>
            <h3>Cinco personas, una red</h3>
            <p>
              JumperNET lo firma <b>{NOMBRES}</b>. La marca es el propio circuito: tres
              relés y un salto hacia la salida.
            </p>
            <a className="btn" href="#/equipo">Conocer al equipo <span aria-hidden>→</span></a>
          </div>

          <ul className="pgs-equipo-lista" aria-label="Equipo fundador de JumperNET">
            {EQUIPO.map((p) => (
              <li key={p.nombre} data-tono={p.tono}>
                <i aria-hidden>{p.nombre.slice(0, 1)}</i>
                <span>{p.nombre}</span>
                <small className="mono">{p.codigo}</small>
              </li>
            ))}
          </ul>
        </div>

        <div className="pgs-cta">
          <div>
            <span className="migas">el último paso</span>
            <h3>Enciende tu propia red</h3>
            <p>Entras con tu email, eliges el circuito y el interruptor sigue en tu mano.</p>
          </div>
          <div className="pgs-cta-acciones">
            <a className="btn primario grande" href="#/acceso/registro">Crear mi cuenta <span aria-hidden>→</span></a>
            <a className="btn grande" href="#/acceso/login">Ya tengo cuenta</a>
          </div>
        </div>
      </section>
    </div>
  );
}
