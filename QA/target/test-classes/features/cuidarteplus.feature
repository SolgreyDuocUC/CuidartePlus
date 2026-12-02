# language: es
Característica: Validación Funcional, Normativa y de Rendimiento de Cuidarte+

  Esquema del escenario: CP-01 Login exitoso (RF-1)
    Dado que el usuario navega a la pantalla de login de CuidartePlus
    Cuando ingresa el usuario "<usuario>" y la contraseña "<password>"
    Y presiona el botón de iniciar sesión
    Entonces el sistema redirige al panel principal del usuario
    Y genera un token JWT válido en sesión sin mostrar errores

    Ejemplos:
      | usuario  | password |
      | admin    | admin    |
      | medico   | medico   |
      | paciente | paciente |

  Escenario: CP-02 Rechazo de inicio de sesión con contraseña incorrecta
    Dado que el usuario navega a la pantalla de login de CuidartePlus
    Cuando ingresa el usuario "paciente" y la contraseña "errada123"
    Y presiona el botón de iniciar sesión
    Entonces el sistema muestra la alerta "Credenciales inválidas"

  Escenario: CP-03 Validación normativa de RUN en registro de paciente
    Dado que el administrador inicia sesión en CuidartePlus
    Cuando accede al formulario de registro de pacientes
    Y registra un paciente con RUN inválido "18765432-1"
    Entonces el sistema debería rechazar el RUN por dígito verificador inválido

  Escenario: CP-08 Tiempo de respuesta en creación de examen médico bajo carga normal (NFR-PERF-1)
    Dado que el usuario "medico" con contraseña "medico" obtiene un token JWT en la API
    Cuando ejecuta la operación POST "/api/examenes" 2 veces bajo carga normal
    Entonces cada respuesta de la API debe ser exitosa y responder en menos de 300 ms

