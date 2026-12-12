# Cuidarte+ — Sistema de Gestión Clínica

Proyecto desarrollado para la asignatura **ISY1102 – Calidad y Seguridad en el Desarrollo de Software** (Caso A: *Sistema de Gestión Cuidarte+*).

Cuidarte+ permite a **médicos** registrar pacientes y exámenes médicos, a **pacientes** visualizar su información clínica y a **administradores** supervisar, auditar y administrar usuarios y datos, cumpliendo la normativa vigente de protección de datos personales y ciberseguridad en Chile (**Leyes N° 19.628, 20.584, 21.663 y 21.719**).

> **Contexto académico:** el código base de la aplicación incluye vulnerabilidades intencionales diseñadas para ejercicios de análisis estático (**SAST**) y dinámico (**DAST**). El endurecimiento descrito en este documento se aplica a la infraestructura, contenedores y flujo CI/CD; los hallazgos aplicativos se documentan y trazan mediante el Plan de Pruebas y su matriz de remediación.

---

## Índice

1. [Gestión del proyecto y Plan de Pruebas (PMBOK)](#1-gestión-del-proyecto-y-plan-de-pruebas-pmbok)
2. [Arquitectura del sistema](#2-arquitectura-del-sistema)
3. [Seguridad y calidad de los contenedores](#3-seguridad-y-calidad-de-los-contenedores)
4. [Variables de entorno](#4-variables-de-entorno)
5. [Despliegue en la nube (AWS EC2 / VPS)](#5-despliegue-en-la-nube-aws-ec2--vps)
6. [Integración y despliegue continuo (GitHub Actions)](#6-integración-y-despliegue-continuo-github-actions)
7. [Guía para desarrolladores](#7-guía-para-desarrolladores)
8. [Aseguramiento de Calidad (QA) y Seguridad (DAST / UI)](#8-aseguramiento-de-calidad-qa-y-seguridad-dast--ui)

---

## 1. Gestión del proyecto y Plan de Pruebas (PMBOK)

### 1.1 Acta de constitución

| Elemento | Descripción |
|---|---|
| **Nombre** | Cuidarte+ — Sistema de Gestión Clínica |
| **Propósito** | Centralizar el registro de pacientes, exámenes y documentos clínicos con trazabilidad y control de acceso basado en roles (**RBAC**). |
| **Justificación** | Los datos de salud constituyen datos sensibles (**Ley N° 19.628** y **Ley N° 21.719**); su operación exige confidencialidad, integridad, disponibilidad y auditoría (**Ley N° 21.663** y **Ley N° 20.584**). |
| **Objetivo general** | Entregar un sistema web desplegado en la nube que cumpla los requisitos funcionales (**RF-1 a RF-5**) y no funcionales (**latencia < 300 ms**, seguridad y accesibilidad) validado bajo estrategia **Shift-Left**. |
| **Objetivos específicos** | 1) Implementar gestión de pacientes, exámenes, documentos, usuarios y roles. 2) Ejecutar análisis SAST, BDD E2E, DAST y auditoría UI en paralelo al desarrollo. 3) Desplegar contenedores endurecidos con Quality Gates y regla **Fail-Fast**. 4) Mantener credenciales y secretos fuera del repositorio. |
| **Criterios de éxito** | 100 % de los Quality Gates en verde; suite automatizada (`CP-01` a `CP-13`) aprobada; latencia `< 300 ms`; base de datos y API aisladas sin exposición pública; reportes SAST/DAST/UI auditables. |
| **Restricciones** | Plazo del semestre académico; stack tecnológico definido (React + Vite, Node.js + Express, PostgreSQL 15); uso exclusivo de datos clínicos ficticios sanitizados en pruebas. |
| **Supuestos** | Equipo QA operando en paralelo a Desarrollo (**estrategia Shift-Left**, septiembre 2026 – enero 2027); disponibilidad de Docker, GitHub y servidor de despliegue. |

### 1.2 Alcance del proyecto y del Plan de Pruebas

**Dentro del alcance**
- **Frontend SPA:** React + Vite + MUI servido mediante Nginx endurecido.
- **Backend API REST:** Node.js + Express con autenticación JWT, validaciones de negocio (RUN Módulo 11, contraseñas robustas) y documentación OpenAPI/Swagger.
- **Base de datos:** PostgreSQL 15 en red interna privada con inicialización controlada.
- **Módulos funcionales (`RF-1` a `RF-5`):** autenticación, usuarios, roles, pacientes, exámenes, tipos de examen, documentos y auditoría.
- **Aseguramiento de Calidad (Shift-Left):** análisis estático (`Gitleaks`, `ESLint`, `SonarQube`, `npm audit`), entorno efímero aislado, pruebas BDD E2E (`Selenium + Cucumber`), escaneo dinámico (`OWASP ZAP`), auditoría de sesión (`Caido Proxy`) y evaluación dinámica de interfaz (`Lighthouse / Responsive`).
- **Infraestructura:** contenerización Docker, pipeline de Quality Gates (`Jenkinsfile`) y despliegue continuo (`GitHub Actions`).

**Fuera del alcance**
- Integración con estándares clínicos externos (HL7/FHIR).
- Alta disponibilidad multi-zona, autoescalado y bases de datos gestionadas (RDS).
- Aplicación móvil nativa.

### 1.3 Interesados (stakeholders)

| Interesado | Rol / interés | Influencia |
|---|---|---|
| Docente de ISY1102 | Patrocinador y evaluador; valida entregables técnicos, normativos y defensa. | Alta |
| Equipo de Desarrollo | Diseño, codificación y remediación de hallazgos en ramas de trabajo. | Alta |
| Equipo QA / DevSecOps | Ejecución paralela Shift-Left, automatización BDD, auditoría DAST/UI y Quality Gates. | Alta |
| Médicos (usuario final) | Registrar pacientes y exámenes clínicos de forma ágil y segura. | Media |
| Pacientes (usuario final) | Consultar su historial clínico con privacidad y accesibilidad. | Media |
| Administradores (usuario final) | Gestionar usuarios, roles y trazabilidad de auditoría. | Media |
| Regulador / Normativa | Cumplimiento de ISO/IEC 25010, ISO/IEC 27001 y Leyes N° 20.584, 21.663 y 21.719. | Alta |

### 1.4 Estructura de Desglose del Trabajo (EDT / WBS)

```text
1. Cuidarte+ — Sistema de Gestión Clínica
├── 1.1 Gestión del proyecto ............ Acta de constitución, plan, riesgos y seguimiento
├── 1.2 Análisis y diseño ............... Requisitos (ERS v2.0), modelo de datos, arquitectura
├── 1.3 Construcción
│   ├── 1.3.1 Backend ................... API REST Express, JWT, RBAC, OpenAPI
│   ├── 1.3.2 Frontend .................. SPA React + Vite + MUI
│   └── 1.3.3 Base de datos ............. Esquema PostgreSQL 15 y semilla sanitizada
├── 1.4 Infraestructura y despliegue .... Contenedores Docker, GitHub Actions, servidor cloud
├── 1.5 Cierre del proyecto ............. Documentación final, presentación y lecciones aprendidas
└── 1.6 Plan de Pruebas y Calidad (Shift-Left: Sep 2026 – Ene 2027)
    ├── 1.6.1 Planificar la Calidad ..... Objetivo y alcance (6.1), criterios Fail-Fast (6.3), Matriz RTM
    ├── 1.6.2 Gestionar la Calidad ...... Nivel 1 (SAST/Gitleaks) y Nivel 2 (Entorno Efímero Docker)
    ├── 1.6.3 Controlar la Calidad ...... Nivel 3 (BDD Selenium/SLA) y Nivel 4 (DAST ZAP/Caido + UI)
    └── 1.6.4 Cierre y Liberación ....... Certificación Quality Gates, GHCR y Dictamen de Liberación
```

### 1.5 Cronograma de hitos (Proyecto y Plan de Pruebas)

| # | Hito | Entregable | Criterio de aceptación |
|---|---|---|---|
| **H1** | Inicio y Línea Base QA | Acta, ERS v2.0 y criterios Fail-Fast (6.1 / 6.3) | Repositorio estructurado y línea base aprobada |
| **H2** | Entorno reproducible | `docker-compose.yml` funcional | `docker compose up` levanta los 3 servicios saludables |
| **H3** | Pipeline Shift-Left CI | Nivel 1 (SAST/Gitleaks) y Nivel 2 (Docker efímero) | Validación automática en cada Push/PR sin secretos |
| **H4** | Verificación Funcional y SLA | Suite BDD E2E (`CP-01` a `CP-13`) + pruebas API | 100 % de casos aprobados y latencia `< 300 ms` |
| **H5** | Auditoría DAST y UI | Reportes OWASP ZAP, Caido Proxy y Lighthouse | 0 vulnerabilidades críticas; HTTP `401`/`429` verificados; UX >= 90 |
| **H6** | Liberación y Cierre | Imagen en GHCR, despliegue cloud y defensa EFT | 100 % Quality Gates en verde y dictamen firmado |

### 1.6 Gestión de la calidad (Niveles de verificación)

| Nivel / Práctica | Herramienta / Mecanismo | Cuándo |
|---|---|---|
| **Nivel 1: SAST y Secretos** | Gitleaks, ausencia de `.env`, `node -c`, `npm audit`, ESLint, SonarQube, build Vite | Cada Push / PR (Etapa 1 CI) |
| **Nivel 2: Entorno Efímero** | Docker Compose + `openssl rand` + datos semilla sanitizados (Ley N° 21.719) | Cada ejecución CI (Etapa 2) |
| **Nivel 3: Funcional, BDD y SLA** | Maven + Cucumber 7 + Selenium 4 (`CP-01`..`CP-13`), contratos API, RBAC, `< 300 ms` | Integración continua y rama QA |
| **Nivel 4: DAST y Evaluación UI** | OWASP ZAP (API/HTML), Caido Proxy (Replay JWT), Chrome DevTools (Lighthouse/Responsive) | Pre-liberación y auditoría |
| **Gobernanza Fail-Fast** | `Jenkinsfile` + GitHub Actions | Bloqueo automático ante cualquier fallo |

> **Definición de terminado (DoD):** el código compila y supera el linting sin secretos expuestos; los contenedores efímeros arrancan saludables; el 100 % de los casos `CP-01` a `CP-13` aprueban con latencia `< 300 ms`; los reportes DAST (OWASP ZAP) y UI (Lighthouse) están generados y respaldados en `QA/evidencias/`.

### 1.7 Gestión de riesgos

| ID | Riesgo | Prob. | Impacto | Respuesta / Mitigación |
|---|---|---|---|---|
| **R1** | Filtración de secretos (`JWT_SECRET`, claves BD) en Git | Media | Alto | `.env` excluido en `.gitignore`, escaneo automático con Gitleaks y rotación inmediata. |
| **R2** | Exposición pública de PostgreSQL o API Express | Media | Alto | Red Docker interna (`internal: true`); solo Nginx publica puerto hacia el host. |
| **R3** | Vulnerabilidades en dependencias o imágenes | Alta | Medio | `npm audit`, `npm ci` con `package-lock.json` e imágenes base mínimas (`alpine`). |
| **R4** | Pérdida de datos clínicos | Baja | Alto | Volumen persistente `postgres_data` y respaldos periódicos con `pg_dump`. |
| **R5** | Agotamiento de memoria en servidor al compilar | Media | Medio | Build ejecutado en CI/CD; el servidor productivo solo descarga imágenes desde GHCR. |
| **R6** | Tráfico sin cifrar en tránsito (HTTP) | Alta | Alto | Terminación TLS/HTTPS mediante proxy inverso / certificado antes de datos reales. |

### 1.8 Comunicaciones

| Qué | Canal | Frecuencia | Responsable |
|---|---|---|---|
| Avance del proyecto y QA | Reunión de equipo / Tablero | Semanal | Líder de Proyecto / Líder QA |
| Cambios de código | Pull Requests hacia `deploy` | Continuo | Desarrolladores |
| Estado de Quality Gates | GitHub Actions y Jenkins | Cada Push / Build | Equipo DevSecOps / QA |
| Incidentes y hallazgos | Issues de GitHub (`security`) y Matriz RTM | Al detectarse | Equipo QA / Seguridad |
| Entregas formales | Plataforma académica AVA y repositorio QA | Según hitos | Equipo completo |

---

## 2. Arquitectura del sistema

```text
Internet / Cliente
        │  HTTP :80 (o :3333 en local)
        ▼
┌───────────────────────┐   red: cuidarteplus-public
│ frontend (nginx)      │
│  /       → SPA React  │
│  /api/*  → backend    │──────────┐
└───────────────────────┘          │
                                   ▼
                      ┌────────────────────────┐
                      │ backend (Express :4000)│  sin puertos al host
                      └────────────────────────┘
                                   │  red: cuidarteplus-private (internal)
                                   ▼
                      ┌────────────────────────┐
                      │ PostgreSQL 15 (:5432)  │  sin puertos al host
                      └────────────────────────┘
```

| Carpeta / archivo | Contenido |
|---|---|
| `BACKEND/` | API Node.js + Express, scripts SQL (`sql/dump-cuidarteplus.sql`, `init-db.sh`), `Dockerfile` |
| `FRONTEND/` | SPA React + Vite + MUI, `nginx.conf` (proxy `/api/`), `Dockerfile` multi-etapa |
| `QA/` | Proyecto Maven (Java 21 + Cucumber 7 + Selenium 4), escenarios Gherkin y `QA/evidencias/` |
| `docker-compose.yml` | Definición base endurecida: redes aisladas, volúmenes y servicios |
| `docker-compose.dev.yml` | Override local: expone BD (`15442`) y API (`4444`) solo en `127.0.0.1` |
| `docker-compose.prod.yml` | Override de producción: despliega imágenes preconstruidas desde GHCR |
| `docker-compose.security.yml` | Stack de auditoría DAST: OWASP ZAP (`8090`) y Caido Proxy (`8085`) |
| `Jenkinsfile` | Pipeline de Quality Gates de 5 etapas con política Fail-Fast |
| `.github/workflows/deploy.yml` | Pipeline CI/CD en GitHub Actions (exclusivo rama `deploy`) |
| `.env.example` | Plantilla de variables de entorno (`.env` nunca se versiona) |

---

## 3. Seguridad y calidad de los contenedores

| Control | Implementación |
|---|---|
| **Base de datos privada** | Sin `ports`; conectada exclusivamente a `cuidarteplus-private` (`internal: true`, sin salida a internet). |
| **API privada** | Sin `ports`; solo expuesta internamente (`expose: "4000"`) para ser consumida por Nginx en `/api/`. |
| **Único punto de entrada** | `cuidarteplus-frontend-ev` (Nginx) publica un único puerto (`PORT_FRONTEND`, por defecto `3333`). |
| **Secretos obligatorios** | `docker compose` falla explícitamente si faltan `POSTGRES_PASSWORD` o `JWT_SECRET`. |
| **Usuario sin privilegios** | El backend ejecuta bajo el usuario `node` (no `root`). |
| **Mínimos privilegios** | `no-new-privileges:true` en todos los servicios y `cap_drop: ALL` en el backend. |
| **Imagen mínima** | `node:20-alpine` y `postgres:15-alpine` con `npm ci --omit=dev`. |
| **Healthchecks** | PostgreSQL (`pg_isready`) y backend verificados antes de iniciar servicios dependientes. |
| **Cabeceras HTTP** | `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` y `server_tokens off`. |
| **Trazabilidad** | Imágenes etiquetadas con el SHA del commit en GitHub Container Registry (GHCR). |

---

## 4. Variables de entorno

Los archivos `.env` no se versionan. Utiliza las plantillas `.env.example` correspondientes:

| Archivo | Uso |
|---|---|
| `.env` (raíz) | Orquestación con Docker Compose (local, QA y producción) |
| `BACKEND/.env` | Ejecución local de la API sin Docker (`npm run dev`) |
| `FRONTEND/.env` | Ejecución local del frontend sin Docker (`npm run dev`) |

Variables principales en la raíz (`.env`):

| Variable | Obligatoria | Descripción |
|---|---|---|
| `POSTGRES_PASSWORD` | ✅ | Contraseña de PostgreSQL. Generar con `openssl rand -hex 24`. |
| `JWT_SECRET` | ✅ | Clave de firma de tokens JWT. Generar con `openssl rand -hex 32`. |
| `POSTGRES_USER` / `POSTGRES_DB` | — | Por defecto `postgres` / `cuidarteplus`. |
| `PORT_FRONTEND` | — | Puerto público de Nginx (`3333` en local, `80` en servidor). |
| `FRONTEND_URL` | — | URL pública del frontend para CORS (`http://localhost:3333` en local). |
| `PORT_POSTGRES` / `PORT_BACKEND` | — | Puertos locales ligados a `127.0.0.1` al usar `docker-compose.dev.yml`. |
| `NODE_ENV` | — | `production` por defecto. |

> **Importante:** si una credencial se expone accidentalmente en un commit o registro, debe rotarse de inmediato; eliminar el archivo en un commit posterior no borra el historial de Git.

---

## 5. Despliegue en la nube (AWS EC2 / VPS)

### 5.1 Preparación de la instancia (Ubuntu 24.04 LTS)

- **Reglas de Firewall / Security Group:** habilitar únicamente puertos `22` (SSH), `80` (HTTP) y `443` (HTTPS). Mantener cerrados `4000`, `4444`, `5432` y `15442`.
- **Instalación base en el servidor:**

```bash
sudo apt update && sudo apt -y upgrade
sudo apt install -y docker.io docker-compose-v2 git
sudo systemctl enable --now docker
sudo usermod -aG docker $USER
```

```bash
git clone https://github.com/SolgreyDuocUC/CuidartePlus.git ~/CuidartePlus
cd ~/CuidartePlus

cp .env.example .env
sed -i "s|^POSTGRES_PASSWORD=.*|POSTGRES_PASSWORD=$(openssl rand -hex 24)|" .env
sed -i "s|^JWT_SECRET=.*|JWT_SECRET=$(openssl rand -hex 32)|" .env
sed -i "s|^PORT_FRONTEND=.*|PORT_FRONTEND=80|" .env
sed -i "s|^FRONTEND_URL=.*|FRONTEND_URL=http://<IP_PUBLICA_O_DOMINIO>|" .env
chmod 600 .env

mkdir -p BACKEND/uploads/documentos
```

### 5.2 Verificación y operación en servidor

```bash
docker compose ps                         # Verificar contenedores en estado healthy / running
curl -s http://localhost/api/             # Debe responder {"name":"cuidarteplus","status":"ok"}
sudo ss -tlnp | grep -E '5432|4000'       # Sin salida: confirma aislamiento de BD y API

# Respaldo de base de datos
docker exec cuidarteplus-postgres-ev pg_dump -U postgres cuidarteplus | gzip > backup_$(date +%F).sql.gz
```

---

## 6. Integración y despliegue continuo (GitHub Actions)

Archivo: [.github/workflows/deploy.yml](.github/workflows/deploy.yml)

| Job | Disparador | Descripción |
|---|---|---|
| `sast_and_secrets` | Push y PR a `deploy` | Escaneo de secretos (Gitleaks), verificación sin `.env`, `node -c`, ESLint y build Vite. |
| `ephemeral_qa_and_dast` | Tras `sast_and_secrets` | Levanta stack efímero Docker con datos sanitizados, valida SLA `< 300 ms` y ejecuta OWASP ZAP Baseline. |
| `build` | Push a `deploy` | Construye las imágenes `backend` y `frontend` y las publica en `ghcr.io` etiquetadas con `latest` y `<sha>`. |
| `deploy` | Push con `DEPLOY_ENABLED=true` | Conecta por SSH al VPS remoto, descarga las imágenes verificadas del commit y reinicia los servicios sin compilar en el host. |

---

## 7. Guía para desarrolladores

### 7.1 Levantar el entorno con Docker

```bash
# Modo estándar (solo expone frontend en http://localhost:3333)
docker compose up -d --build

# Modo análisis SAST/DAST (expone API en 127.0.0.1:4444/docs y BD en 127.0.0.1:15442)
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d --build

# Detener servicios (agregar -v para reiniciar volumen de base de datos)
docker compose down
```

### 7.2 Análisis estático local (SonarQube)

El repositorio incluye `docker-compose.sonar.yml`, `sonar-project.properties` y los scripts `run-sonar-scanner.ps1` / `run-sonar-scanner.bat` para ejecutar inspección estática de calidad de código en backend y frontend antes de integrar cambios.

---

## 8. Aseguramiento de Calidad (QA) y Seguridad (DAST / UI)

El proyecto integra pruebas funcionales automatizadas, escaneo dinámico de vulnerabilidades, auditoría de sesión JWT, evaluación dinámica de interfaz y un pipeline de Quality Gates.

### 8.1 Pruebas funcionales y SLA automatizadas (Selenium + Cucumber)

Ubicadas en `QA/` (proyecto Maven con Java 21, Selenium 4.25.0 y Cucumber 7.18.1):
- **Escenarios Gherkin:** `QA/src/test/resources/features/` (`funcionales/`, `normativas/`, `rendimiento/`).
- **Step Definitions:** `QA/src/test/java/steps/CuidarteSteps.java`.
- **Runner y reportes:** `QA/src/test/java/runner/TestRunner.java` → genera `QA/target/cucumber-reports/report.html`, `cucumber.json` y `cucumber-results.xml`.
- **Evidencias:** `QA/evidencias/` guarda capturas automáticas ante fallos (`FAIL_<escenario>.png`).

```bash
cd QA
mvn test
```

### 8.2 Análisis DAST y Proxy de Auditoría (`docker-compose.security.yml`)

Levanta OWASP ZAP y Caido Proxy conectados a la red `cuidarteplus-public`:

```bash
docker compose -f docker-compose.security.yml pull
docker compose -f docker-compose.yml -f docker-compose.dev.yml -f docker-compose.security.yml up -d
```

**Servicios disponibles:**
- Frontend (Nginx): `http://localhost:3333`
- Backend API (Swagger): `http://127.0.0.1:4444/docs`
- OWASP ZAP API Daemon: `http://localhost:8090` (`cuidarte-zap`)
- Caido Proxy Web UI: `http://localhost:8085` (`cuidarte-caido`)

**1) Escaneo automatizado con OWASP ZAP vía API (puerto `8090`)**  
Esperar ~20 segundos tras levantar los contenedores para que el demonio Java de ZAP termine de iniciar:

```bash
# Iniciar rastreo (Spider) contra el contenedor web en la red Docker (o URL desplegada)
curl -H "Host: localhost:8080" "http://localhost:8090/JSON/spider/action/scan/?url=http://cuidarteplus-web"

# Exportar reporte HTML auditable directamente en QA/evidencias/
curl -H "Host: localhost:8080" "http://localhost:8090/OTHER/core/other/htmlreport/" -o QA/evidencias/reporte_zap.html
```

**2) Auditoría de sesión y Replay JWT con Caido Proxy (puerto `8085`)**
1. Abrir `http://localhost:8085` y configurar el proxy `127.0.0.1:8085` en el navegador o cliente HTTP.
2. Capturar una petición autenticada con `Authorization: Bearer <token>` hacia `/api/`.
3. Cerrar sesión (*Logout*) en la aplicación y ejecutar *Replay* en Caido para verificar el rechazo del token revocado (`HTTP 401 Unauthorized`) y el bloqueo por límite de intentos (`HTTP 429`).

### 8.3 Evaluación dinámica de interfaz (UX, Accesibilidad y Rendimiento UI)

Sobre `http://localhost:3333` utilizando Chrome DevTools y almacenando evidencias en `QA/evidencias/`:
- **Auditoría Lighthouse (WCAG 2.1 y Rendimiento):** ejecutar análisis en pestaña *Lighthouse* (Desktop y Mobile) verificando puntaje de Accesibilidad >= 90 y buenas prácticas de seguridad.
- **Validación Responsiva Multidispositivo:** verificar vistas de autenticación, registro clínico y consultas en resoluciones móvil (`390×844`) y tablet (`820×1180`) sin desbordes horizontales.
- **Verificación de latencia en red (`< 300 ms`):** inspeccionar peticiones Fetch/XHR en la pestaña *Network* validando tiempos de respuesta bajo el umbral de `300 ms` y protección de rutas privadas ante usuarios sin sesión.

Detener los contenedores de seguridad al finalizar:

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml -f docker-compose.security.yml down
```

### 8.4 Pipeline de Quality Gates con Jenkins (`Jenkinsfile`)

El archivo `Jenkinsfile` orquesta las 5 etapas de control con política *Fail-Fast* (*SAST & Secret Scan* → *Build Efímero Docker* → *Pruebas BDD Selenium/Cucumber* → *DAST OWASP ZAP* → *Promoción a GitHub Actions*):

```powershell
# En PowerShell (desde la raíz del proyecto):
docker run -d --name cuidarte-jenkins -p 8088:8080 -p 50000:50000 -v "${PWD}":/var/jenkins_home/workspace/cuidarteplus jenkins/jenkins:lts-jdk17

# Obtener contraseña inicial de administrador
docker exec cuidarte-jenkins cat /var/jenkins_home/secrets/initialAdminPassword
```

1. Abre `http://localhost:8088` en tu navegador y pega la contraseña inicial.
2. Haz clic en **Select plugins to install → None → Install** para entrar directo al panel sin instalar plugins innecesarios.
3. Crea un **New Item → Pipeline** llamado `CuidartePlus-QA-Gate`.
4. Pega el contenido de `Jenkinsfile` en **Pipeline Script** y presiona **Build Now** para visualizar las 5 etapas en verde en el **Stage View**.
