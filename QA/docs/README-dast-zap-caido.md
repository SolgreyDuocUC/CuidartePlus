# Validación DAST y Proxy de Auditoría — OWASP ZAP & Caido

Herramientas definidas en `docker-compose.security.yml` (en la raíz del proyecto), conectadas a la red Docker `cuidarteplus-public`.

---

## 1. Levantar el Entorno junto a ZAP y Caido

Desde la raíz (`CuidartePlus/`):

```bash
docker compose -f docker-compose.security.yml pull
docker compose -f docker-compose.yml -f docker-compose.dev.yml -f docker-compose.security.yml up -d
docker ps
```

Puertos locales expuestos:
- **OWASP ZAP API/Daemon:** `http://localhost:8090` (`cuidarte-zap`)
- **Caido Proxy Web UI:** `http://localhost:8085` (`cuidarte-caido`)
- **Frontend:** `http://localhost:3333` | **Backend Swagger:** `http://127.0.0.1:4444/docs`

---

## 2. Escaneo con OWASP ZAP vía API (`:8090`)

> Espera ~20 segundos tras levantar el contenedor para que ZAP termine de inicializar. Se incluye `-H "Host: localhost:8080"` porque ZAP escucha en el puerto `8080` dentro del contenedor.

1. **Verificar disponibilidad:**
   ```bash
   curl -s -H "Host: localhost:8080" "http://localhost:8090/JSON/core/view/version/"
   ```
2. **Iniciar rastreo (*Spider*):**
   ```bash
   curl -H "Host: localhost:8080" "http://localhost:8090/JSON/spider/action/scan/?url=http://cuidarteplus.duckdns.org"
   ```
3. **Descargar reporte HTML** (espera ~15 segundos a que termine el Spider):
   ```bash
   curl -H "Host: localhost:8080" "http://localhost:8090/OTHER/core/other/htmlreport/" -o QA/evidencias/03_dast_seguridad/reporte_zap.html
   ```

---

## 3. Auditoría de JWT con Caido Proxy (`:8085`)

1. Abre `http://localhost:8085` en tu navegador.
2. Configura el proxy HTTP en `127.0.0.1:8085` (navegador o Postman).
3. Captura una petición autenticada con `Authorization: Bearer <token>` hacia `/api/examenes`.
4. Cierra sesión en la app y usa **Replay** en Caido para validar si el token JWT sigue siendo aceptado tras el logout.

---

## 4. Detener los Contenedores

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml -f docker-compose.security.yml down
```

