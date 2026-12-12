
# Guía Rápida de Ejecución QA y Seguridad — Cuidarte+

## 1. Levantar la aplicación y contenedores de seguridad
Desde la raíz del proyecto (`CuidartePlus/`), levanta el entorno completo (App + API Dev + OWASP ZAP + Caido Proxy):

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml -f docker-compose.security.yml up -d
```

Verificar que todos los contenedores estén activos (`healthy` / `running`):

```bash
docker ps
```

| Servicio | URL / Puerto Local | Uso |
| --- | --- | --- |
| **Frontend (Nginx)** | `http://localhost:3333` | Aplicación web y evaluación UI / Lighthouse |
| **Backend API (Swagger)** | `http://127.0.0.1:4444/docs` | Pruebas de contratos API, RBAC y latencia (`< 300 ms`) |
| **Base de Datos** | `127.0.0.1:15442` | PostgreSQL 15 aislado en red privada |
| **OWASP ZAP (DAST)** | `http://localhost:8090` | Escaneo dinámico vía API |
| **Caido Proxy** | `http://localhost:8085` | Intercepción HTTP y Replay de tokens JWT |

---

## 2. Ejecutar análisis dinámico con OWASP ZAP y exportar reporte

Esperar ~20 segundos tras levantar los contenedores y ejecutar el rastreo (*Spider*) y descarga del reporte HTML:

```bash
# 1. Iniciar rastreo sobre el frontend en la red Docker
curl -H "Host: localhost:8080" "http://localhost:8090/JSON/spider/action/scan/?url=http://cuidarteplus-web"

# 2. Exportar reporte HTML auditable en QA/evidencias/
curl -H "Host: localhost:8080" "http://localhost:8090/OTHER/core/other/htmlreport/" -o QA/evidencias/reporte_zap.html

```

---

## 3. Ejecutar pruebas automatizadas BDD (Selenium + Cucumber)

Desde la carpeta `QA/`:

```bash
cd QA
mvn test

```

---

## 4. Dónde revisar los resultados y evidencias

* **Reporte DAST (OWASP ZAP):** abrir `QA/evidencias/reporte_zap.html` en el navegador (o consultar alertas en vivo en `http://localhost:8090/JSON/core/view/alerts/`).
* **Reporte Pruebas BDD (`CP-01` a `CP-13`):** abrir `QA/target/cucumber-reports/report.html` en el navegador.
* **Auditoría de sesión JWT (Caido Proxy):** abrir `http://localhost:8085` → configurar proxy `127.0.0.1:8085` → ejecutar *Replay* tras cerrar sesión para validar rechazo `HTTP 401`.
* **Evaluación UI / Accesibilidad:** abrir `http://localhost:3333` en Chrome → `F12` → pestaña **Lighthouse** (Accesibilidad `>= 90`) y **Network** (latencia `< 300 ms`).

---

## 5. Apagar y limpiar contenedores al finalizar

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml -f docker-compose.security.yml down
```