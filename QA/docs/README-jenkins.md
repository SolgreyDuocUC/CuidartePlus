# Validación CI/CD Quality Gates — Jenkins (`Jenkinsfile`)

El archivo `Jenkinsfile` en la raíz del proyecto define el pipeline declarativo de 5 etapas que actúa como *Quality Gate* previo al despliegue en GitHub Actions:

1. `1. SAST & Secret Scan` — Validación de lint y ausencia de credenciales (ISO/IEC 27001).
2. `2. Build Efimero Docker` — Entorno aislado con datos sanitizados (Ley 21.719).
3. `3. Pruebas BDD Selenium/Cucumber` — Ejecución de `mvn test` (`CP-01` a `CP-08`) y SLA `< 300 ms`.
4. `4. DAST OWASP ZAP` — Escaneo de seguridad contra entorno efímero (Ley 21.663).
5. `5. Promocion a GitHub Actions` — Habilitación de merge hacia rama `deploy`.

---

## 1. Levantar Jenkins en Docker (puerto `8088`)

Se utiliza el puerto `8088` para evitar colisión con Caido (`8085`) y OWASP ZAP (`8090`):

```cmd
:: En CMD (desde la raíz CuidartePlus/):
docker run -d --name cuidarte-jenkins -p 8088:8080 -p 50000:50000 -v "%cd%":/var/jenkins_home/workspace/cuidarteplus jenkins/jenkins:lts-jdk17
```

*(En PowerShell reemplaza `"%cd%"` por `"${PWD}"`.)*

---

## 2. Obtener Clave Inicial y Ejecutar Pipeline

Espera ~20 segundos y obtén la contraseña inicial:

```bash
docker exec cuidarte-jenkins cat /var/jenkins_home/secrets/initialAdminPassword
```

1. Abre `http://localhost:8088` en el navegador e ingresa la contraseña.
2. Selecciona **Select plugins to install → None → Install** para acceder rápido al panel.
3. Crea un **New Item → Pipeline** llamado `CuidartePlus-QA-Gate`.
4. Pega el contenido de `Jenkinsfile` en **Pipeline Script** y presiona **Build Now**.
5. Guarda la captura del **Stage View** en `QA/evidencias/04_cicd_jenkins/`.

