# Rama QA — Aseguramiento de Calidad y Seguridad (Cuidarte+)

Esta rama centraliza las pruebas automatizadas, análisis estático (SAST), análisis dinámico (DAST), proxy de auditoría y *Quality Gates* para el sistema **Cuidarte+** (asignatura **ISY1102 – Calidad y Seguridad en el Desarrollo de Software**).

---

## Matriz de Validación y Herramientas

| Etapa / Tipo | Herramienta | Qué valida | Guía | Evidencias |
|---|---|---|---|---|
| **1. Pruebas BDD & Rendimiento** | Selenium 4 + Cucumber 7 + JUnit 4 (Java 21) | `CP-01` Login por rol, `CP-02` Rechazo credenciales, `CP-03` Validación RUN (`INC-09`), `CP-08` Latencia API `< 300 ms` (`NFR-PERF-1`) | [README-cucumber.md](docs/README-cucumber.md) | [01_bdd_cucumber/](evidencias/01_bdd_cucumber/) |
| **2. Análisis Estático (SAST)** | SonarQube + SonarScanner | Bugs, vulnerabilidades, *Security Hotspots*, *Code Smells* y duplicaciones en `BACKEND/` y `FRONTEND/` | [README-sonar.md](docs/README-sonar.md) | [02_sast_sonar/](evidencias/02_sast_sonar/) |
| **3. Análisis Dinámico (DAST)** | OWASP ZAP (`:8090`) + Caido Proxy (`:8085`) | Cabeceras HTTP, rutas expuestas (*Spider*), interceptación y *Replay* de JWT | [README-dast-zap-caido.md](docs/README-dast-zap-caido.md) | [03_dast_seguridad/](evidencias/03_dast_seguridad/) |
| **4. Pipeline Quality Gates** | Jenkins (`:8088`, `Jenkinsfile`) | Flujo de 5 etapas: SAST → Build Docker → BDD → DAST → Promoción a `deploy` | [README-jenkins.md](docs/README-jenkins.md) | [04_cicd_jenkins/](evidencias/04_cicd_jenkins/) |

---

## Estructura de `QA/`

```text
QA/
├── README.md                              # Este índice de validación
├── pom.xml                                # Proyecto Maven (Java 21, Selenium 4, Cucumber 7)
├── docs/                                  # Guías cortas de validación por herramienta
│   ├── README-cucumber.md
│   ├── README-sonar.md
│   ├── README-dast-zap-caido.md
│   └── README-jenkins.md
├── evidencias/                            # Capturas y reportes ordenados por etapa
│   ├── 01_bdd_cucumber/
│   ├── 02_sast_sonar/
│   ├── 03_dast_seguridad/
│   └── 04_cicd_jenkins/
└── src/
    ├── main/resources/
    │   ├── application.properties
    │   └── diagramas/diagramaArquitectura.xml
    └── test/
        ├── java/runner/TestRunner.java
        ├── java/steps/CuidarteSteps.java
        └── resources/
            ├── cucumber.properties
            ├── features/
            │   ├── funcionales/autenticacion.feature
            │   ├── normativas/validacion-run.feature
            │   └── rendimiento/tiempos-respuesta-api.feature
            └── postman/cuidarteplus-examenes.postman_collection.json
```

