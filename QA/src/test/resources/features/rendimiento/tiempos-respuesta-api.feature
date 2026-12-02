# language: es
@rendimiento @api @examenes
Característica: Pruebas de Rendimiento — Tiempos de Respuesta API (NFR-PERF-1)

  @CP-08
  Escenario: CP-08 Tiempo de respuesta en creación de examen médico bajo carga normal
    Dado que el usuario "medico" con contraseña "medico" obtiene un token JWT en la API
    Cuando ejecuta la operación POST "/api/examenes" 2 veces bajo carga normal
    Entonces cada respuesta de la API debe ser exitosa y responder en menos de 300 ms

