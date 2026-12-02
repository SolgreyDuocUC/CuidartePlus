# Validación BDD y Rendimiento — Selenium + Cucumber

Proyecto Maven ubicado en `QA/` con **Java 21**, **Selenium WebDriver 4.25.0**, **Cucumber 7.18.1** y **JUnit 4.13.2**.

---

## Casos de Prueba Automatizados

| ID | Archivo `.feature` | Etiqueta | Descripción / Criterio |
|---|---|---|---|
| **CP-01** | `features/funcionales/autenticacion.feature` | `@CP-01` | Login exitoso por rol (`admin`, `medico`, `paciente`), redirección a `/home` y verificación de JWT en `localStorage`. |
| **CP-02** | `features/funcionales/autenticacion.feature` | `@CP-02` | Rechazo de inicio de sesión con contraseña incorrecta y alerta `"Credenciales inválidas"`. |
| **CP-03** | `features/normativas/validacion-run.feature` | `@CP-03` | Validación normativa de RUN con dígito verificador inválido (`18765432-1`). **Detecta el defecto `INC-09`**. |
| **CP-08** | `features/rendimiento/tiempos-respuesta-api.feature` | `@CP-08` | Mide 2 ejecuciones de `POST /api/examenes` bajo carga normal (umbral `< 300 ms`). **Detecta el retardo de `delay.js` (`~5000 ms`)**. |

---

## Cómo Ejecutar

### Desde IntelliJ IDEA o Eclipse
1. Abre la carpeta `QA/` como proyecto **Maven**.
2. Ejecuta `src/test/java/runner/TestRunner.java` (**Run As → JUnit Test** o el botón ▶ de `main`).

### Desde terminal (en `QA/`)
```bash
mvn test
```

> `pom.xml` tiene `testFailureIgnore=true` para que Maven genere el reporte completo aunque `CP-03` o `CP-08` fallen por defectos reales del sistema bajo prueba.

---

## Reportes y Evidencias
- **Reporte HTML:** `QA/target/cucumber-reports/report.html`
- **Reportes JSON / JUnit XML:** `QA/target/cucumber.json` y `QA/target/cucumber-results.xml`
- **Capturas automáticas ante fallos UI:** el hook `@After` en `CuidarteSteps.java` guarda capturas en `QA/evidencias/` (mover/archivar en `QA/evidencias/01_bdd_cucumber/`).
- **Colección Postman de apoyo:** `QA/src/test/resources/postman/cuidarteplus-examenes.postman_collection.json`.

