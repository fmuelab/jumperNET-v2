# Instalación paso a paso

Guía para levantar JumperNET desde cero en una máquina limpia (probada con Debian 12 y
Ubuntu 24.04). Al final tendrás la API, seis nodos, la entrada SOCKS5 y el panel web
funcionando.

## 1. Requisitos

- Docker Engine 24 o superior y el plugin Compose v2 (`docker compose version`).
- 4 GB de RAM libres (cada contenedor está limitado; el total se queda en ~2 GB).
- Puertos libres en la máquina: `80`, `443` (Caddy), `1080` (SOCKS5), `1081` (HTTP para la
  extensión), `9008` y `9009` (broker de nodos personales).
- Un dominio que apunte a la IP del servidor (el del proyecto usa DuckDNS). Sin dominio el
  stack arranca igual, pero Caddy no puede pedir el certificado y no habrá HTTPS.

## 2. Traer el proyecto y crear el `.env`

```bash
git clone https://github.com/fmuelab/jumperNET-v2.git
cd jumperNET-v2
cp .env.example .env
```

Genera los secretos y pégalos en `.env`:

```bash
for v in JWT_SECRET INTERNAL_TOKEN CLAVE_SALTOS PEER_TOKEN; do
  echo "$v=$(openssl rand -hex 32)"
done
```

Qué es cada variable:

| Variable | Para qué |
| --- | --- |
| `JWT_SECRET` | Firma las sesiones (2 h). Si cambia, todo el mundo tiene que volver a entrar. |
| `INTERNAL_TOKEN` | Lo comparten la API y los nodos para los latidos. Si no coincide, los nodos no aparecen. |
| `CLAVE_SALTOS` | Clave del cifrado en capas (JENC). Vacía = circuito en plano, solo para comparar. |
| `PEER_TOKEN` | Token de los nodos personales de usuarios y del broker de túnel. |
| `DOMINIO` | Dominio del servicio; Caddy pide el certificado aquí. |
| `DUCKDNS_TOKEN` | Solo si el DNS es de DuckDNS. |
| `CORS_ORIGINS` | Origen de la web que puede llamar a la API (`https://fmuelab.github.io`). |
| `MAX_USUARIOS` | Tope de cuentas registradas (200 por defecto). |

## 3. Levantar el stack

```bash
docker compose up -d --build
docker compose ps
```

La primera compilación tarda unos minutos. Deberías ver `api`, `caddy`, `entrada`,
`entrada-http`, `broker`, `puente`, `web-destino` y los seis `nodo1`…`nodo6` en marcha.

## 4. Comprobar que responde

```bash
# la API solo escucha en local (la publica Caddy)
curl -s http://127.0.0.1:8000/nodos | head -c 300

# por HTTPS, con el dominio del .env
curl -s https://TU-DOMINIO/nodos | head -c 300
```

Lo importante es que aparezcan los seis nodos con `"estado": "vivo"`. Si salen `caido` o
vacío, casi siempre es el `INTERNAL_TOKEN` distinto entre `.env` y los contenedores:
cambia el valor, `docker compose down` y `up -d` otra vez.

## 5. Crear una cuenta y probar el circuito

Desde la web (`https://TU-DOMINIO/…/panel`) o por API:

```bash
curl -s -X POST http://127.0.0.1:8000/register \
  -H 'Content-Type: application/json' \
  -d '{"email":"tu@correo.es","password":"unaClaveLarga"}'

TOKEN=$(curl -s -X POST http://127.0.0.1:8000/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"tu@correo.es","password":"unaClaveLarga"}' \
  | python3 -c 'import json,sys; print(json.load(sys.stdin)["token"])')

# abre el circuito (la red llega apagada a propósito)
curl -s -X POST http://127.0.0.1:8000/connect \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d '{}'
```

Y una petición real por la entrada SOCKS5:

```bash
curl --socks5-hostname "tu@correo.es:unaClaveLarga@TU-DOMINIO:1080" https://example.com/ -o /dev/null -w "%{http_code}\n"
```

Debe devolver `200`. Para cerrar el circuito, `POST /disconnect` con el mismo token.

## 6. Panel web en local

```bash
cd web
npm ci
npm run dev        # http://localhost:5173
```

`web/src/lib/api.js` tiene la URL de la API en una sola línea (`API_URL`). Apunta a la API
publicada del proyecto; si quieres usar la tuya en local, cámbiala por `http://localhost:8000`
y arranca el stack con `API_PORT=8000`.

Para generar lo que publica GitHub Pages: `npm run build` (carpeta `web/dist/`).

## 7. Pruebas

Con el stack levantado:

```bash
sudo bash tests/run_all.sh                 # integral: circuito, cuentas, SOCKS5, JENC, peers
cd web && npm run preview &                # panel en el 4173
cd web && npm run test:e2e                 # Chrome headless con la API simulada
```

## 8. Apagar y borrar

```bash
docker compose down          # para todo
docker compose down -v       # además borra los volúmenes de compose
sudo rm -rf data/            # base de datos SQLite y certificados de Caddy
```

Los datos viven en `./data` (SQLite y certificados) y los binarios que sirve
`/bajares/*` en `./descargas`. Ninguna de las dos cosas está en Git: si migras de
servidor, cópialas aparte.

## 9. Problemas típicos

| Síntoma | Causa y arreglo |
| --- | --- |
| `port is already allocated` | Hay otro servicio usando 80/443/1080. `sudo ss -ltnp \| grep :1080` y páralo. |
| Caddy no saca certificado | Los puertos 80 y 443 no llegan desde fuera (firewall o security list del proveedor). |
| Nodos en `caido` | `INTERNAL_TOKEN` distinto, o la API arrancó después: `docker compose restart nodo1 …`. |
| SOCKS5 responde 407 | Clave mal escrita o circuito apagado: revisa el panel o `/connect`. |
| `/docs/*` da 502 | Esa ruta la sirve el WordPress del servidor, que no forma parte de este compose. |
| La web local no ve nodos | `API_URL` en `web/src/lib/api.js` apunta a la API publicada, no a la tuya. |

Si algo no cuadra, los logs dicen casi siempre qué falta: `docker compose logs -f api`.
