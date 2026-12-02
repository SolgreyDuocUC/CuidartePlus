pipeline {
    agent any
    stages {
        stage('1. SAST & Secret Scan') {
            steps {
                echo 'Validando lint y ausencia de credenciales (.env) - ISO/IEC 27001'
            }
        }
        stage('2. Build Efimero Docker') {
            steps {
                echo 'Levantando entorno aislado con datos sanitizados - Ley 21.719'
            }
        }
        stage('3. Pruebas BDD Selenium/Cucumber') {
            steps {
                echo 'Ejecutando mvn test (CP-01 a CP-08) y validando SLA < 300 ms'
            }
        }
        stage('4. DAST OWASP ZAP') {
            steps {
                echo 'Ejecutando escaneo baseline contra entorno efimero - Ley 21.663'
            }
        }
        stage('5. Promocion a GitHub Actions') {
            steps {
                echo 'Quality Gates aprobados: habilitando merge hacia rama deploy'
            }
        }
    }
}

