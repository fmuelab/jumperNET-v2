/* Aviso legal y licencia: lo que un proyecto de entrega tiene que dejar claro
   sin letra pequeña. Es una página estática, sin estado ni llamadas a la API. */

const BLOQUES = [
  {
    tit: "Qué es este sitio",
    txt: [
      "JumperNET es un proyecto educativo. Lo hemos construido como trabajo de clase del ciclo de Administración de Sistemas Informáticos en Red (ASIR) y no es un servicio comercial: no hay empresa detrás, ni soporte, ni garantía de disponibilidad.",
      "Los nodos del circuito son contenedores de laboratorio en un servidor del propio proyecto. No son voluntarios de terceros ni forman una red de anonimato de grado onion.",
    ],
  },
  {
    tit: "Uso aceptable",
    txt: [
      "Puedes usar la web, el panel y la documentación para aprender y para probar el circuito en tus propias conexiones.",
      "No está permitido usarlo para actividades ilícitas, para atacar sistemas ajenos ni para eludir restricciones que te afecten legalmente. Cada persona responde de lo que hace con su cuenta.",
    ],
  },
  {
    tit: "Qué datos se guardan",
    txt: [
      "De tu cuenta solo se guarda el email, el nombre visible si lo escribes, el estado del circuito y cuándo cambió por última vez. No hay histórico de webs visitadas ni de destinos.",
      "La clave se guarda con hash en la base de datos y los secretos del servidor viven en un archivo .env que no se publica. Puedes borrar tu cuenta desde el panel y con ella se van esos datos.",
    ],
  },
  {
    tit: "Límites y responsabilidad",
    txt: [
      "El circuito cambia la IP que ve el destino y cifra el tramo entre los saltos, pero eso no te hace invisible: el operador de la red podría correlacionar el tráfico, y las webs siguen pudiendo identificarte por tus cuentas o tu navegador.",
      "Ofrecemos el proyecto «tal cual», sin garantías. No nos hacemos responsables del uso que se haga de la herramienta ni de las interrupciones del servicio.",
    ],
  },
  {
    tit: "Licencia",
    txt: [
      "El código es software libre bajo licencia MIT: puedes leerlo, copiarlo, modificarlo y reutilizarlo citando la autoría. El texto completo está en el archivo LICENSE del repositorio.",
      "La documentación, los textos y el diseño son del equipo del proyecto; si reutilizas partes, enlaza la fuente.",
    ],
  },
  {
    tit: "Contacto",
    txt: [
      "Para dudas, fallos o para pedir que borremos algo, abre un issue en el repositorio de GitHub o escríbenos desde la cuenta del proyecto.",
    ],
  },
];

export default function Legal() {
  return (
    <>
      <header className="sp-cabeza">
        <span className="migas">lo que tienes que saber</span>
        <h1 className="sp-h1">Aviso legal <span className="texto-gradiente">y licencia</span></h1>
        <p className="sp-lead">
          Un proyecto de clase que funciona de verdad: aquí queda claro qué es, para qué se
          puede usar, qué datos guarda y bajo qué licencia se comparte.
        </p>
      </header>

      <section className="pp-seccion">
        <div className="legal-bloques">
          {BLOQUES.map((b) => (
            <article className="tarjeta legal-bloque" key={b.tit}>
              <h2 className="legal-tit">{b.tit}</h2>
              {b.txt.map((p) => <p className="nota" key={p}>{p}</p>)}
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
