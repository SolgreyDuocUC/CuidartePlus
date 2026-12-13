# language: es
@normativa @seguridad
Característica: Pruebas de Seguridad, Integridad y Control de Acceso (CU-02, CU-04, CU-07, CU-10)

  @CU-02 @RNF-Seguridad @RateLimiting
  Escenario: CU-02 Protección contra fuerza bruta en login
    Dado que el endpoint "/api/autenticacion/login" se encuentra operativo
    Cuando un atacante envía múltiples intentos consecutivos fallidos con usuario "paciente" y contraseña "incorrecta" desde el mismo origen
    Entonces el sistema bloquea temporalmente las peticiones excedentes retornando estado HTTP 429

  @CU-04 @RF-2 @RNF-Integridad
  Esquema del escenario: CU-04 Validación de integridad de datos para RUN y contraseña
    Dado que el formulario de registro o creación de paciente está abierto
    Cuando se envía la solicitud con RUN "<rut>" y contraseña "<password>"
    Entonces el sistema rechaza la operación retornando estado HTTP 400
    Y muestra el mensaje de validación "<mensaje>"

    Ejemplos:
      | rut         | password           | mensaje                                                          |
      | 11.111.111-K| ClaveSegura2026!   | El RUN/RUT ingresado no es válido (dígito verificador incorrecto)|
      | 11.111.111-1| 123456             | La contraseña debe tener al menos 12 caracteres                  |

  @CU-07 @RNF-Seguridad @RBAC
  Esquema del escenario: CU-07 Control de acceso basado en roles (RBAC)
    Dado que existe una sesión activa con rol "<rol>"
    Cuando intenta ejecutar una petición "<metodo>" hacia "<endpoint>"
    Entonces el middleware de autorización deniega el acceso con estado HTTP 403

    Ejemplos:
      | rol      | metodo | endpoint                |
      | paciente | GET    | /api/examenes/999999    |
      | paciente | GET    | /api/auditoria          |
      | medico   | POST   | /api/usuarios           |

  @CU-10 @RNF-Seguridad @JWT
  Escenario: CU-10 Cierre de sesión e invalidación real de token JWT (Anti-Replay)
    Dado que el usuario inicia sesión y obtiene un token "Authorization: Bearer <JWT>" válido
    Cuando ejecuta el cierre de sesión en "POST /api/autenticacion/logout"
    Y posteriormente intenta reutilizar (Replay) el mismo token en "GET /api/pacientes"
    Entonces el backend rechaza el token revocado retornando estado HTTP 401

