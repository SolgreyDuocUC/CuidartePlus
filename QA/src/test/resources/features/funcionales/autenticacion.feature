# language: es
@funcional @autenticacion
Característica: Pruebas Funcionales — Autenticación y Gestión de Sesión (RF-1)

  @CP-01
  Esquema del escenario: CP-01 Login exitoso según rol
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

  @CP-02
  Escenario: CP-02 Rechazo de inicio de sesión con contraseña incorrecta
    Dado que el usuario navega a la pantalla de login de CuidartePlus
    Cuando ingresa el usuario "paciente" y la contraseña "errada123"
    Y presiona el botón de iniciar sesión
    Entonces el sistema muestra la alerta "Credenciales inválidas"

