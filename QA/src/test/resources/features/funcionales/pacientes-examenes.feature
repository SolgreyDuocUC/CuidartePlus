# language: es
@funcional @clinico
Característica: Pruebas Funcionales — Gestión de Pacientes, Exámenes, Usuarios y Auditoría (CU-03, CU-05, CU-06, CU-08, CU-09)

  @CU-03 @RF-2
  Escenario: CU-03 Registro y gestión de pacientes con RUN válido y minimización de datos
    Dado que el usuario con rol "medico" inicia sesión en CuidartePlus
    Cuando accede al formulario de registro de pacientes
    Y completa los campos mínimos requeridos con RUN válido "11.111.111-1", nombre "Camila", apellido "Rojas", fecha "1995-04-12", sexo "F" y correo "camila.rojas@test.cl"
    Y envía el formulario de creación de paciente
    Entonces el sistema responde con estado HTTP 201
    Y el paciente "Camila Rojas" aparece en el listado clínico paginado

  @CU-05 @RF-3
  Escenario: CU-05 Registro y carga de examen médico con documento adjunto permitido
    Dado que el usuario con rol "medico" inicia sesión en CuidartePlus
    Y existe un paciente registrado con RUN "11111111-1"
    Cuando crea un examen médico de tipo "Hemograma" con diagnóstico "Valores normales" para el paciente
    Y adjunta el documento clínico válido "resultado_hemograma.pdf"
    Entonces el sistema responde con estado HTTP 201 al crear el examen y subir el documento
    Y el examen queda vinculado al historial del paciente con trazabilidad de fecha

  @CU-06 @RF-4
  Escenario: CU-06 Consulta de historial clínico personal por parte del paciente
    Dado que el usuario con rol "paciente" inicia sesión en CuidartePlus
    Cuando accede a la vista "Mis Resultados"
    Entonces visualiza únicamente sus propios exámenes médicos registrados
    Y puede descargar su documento clínico adjunto "resultado_hemograma.pdf" con estado HTTP 200

  @CU-08 @RF-5
  Escenario: CU-08 Administración de usuarios y roles por el Administrador
    Dado que el usuario con rol "admin" inicia sesión en CuidartePlus
    Cuando accede al módulo de gestión de usuarios
    Y crea el usuario "dr_prueba" con correo "dr.prueba@cuidarte.cl", contraseña robusta "ClaveSegura2026!" y rol "medico"
    Y posteriormente actualiza el rol del usuario "dr_prueba" a "admin"
    Entonces el sistema aplica los cambios de permisos en tiempo real con estado HTTP 200

  @CU-09 @RF-5
  Escenario: CU-09 Supervisión y trazabilidad de auditoría por el Administrador
    Dado que el usuario con rol "admin" inicia sesión en CuidartePlus
    Y se han ejecutado operaciones de login, creación de paciente y descarga de documento
    Cuando consulta el módulo de auditoría en "/api/auditoria"
    Entonces el sistema retorna un listado cronológico auditable con usuario, acción y fecha_hora

