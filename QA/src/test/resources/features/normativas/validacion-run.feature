# language: es
@normativa @pacientes
Característica: Pruebas Normativas — Validación de Datos Clínicos y RUN

  @CP-03
  Escenario: CP-03 Validación normativa de RUN en registro de paciente
    Dado que el administrador inicia sesión en CuidartePlus
    Cuando accede al formulario de registro de pacientes
    Y registra un paciente con RUN inválido "18765432-1"
    Entonces el sistema debería rechazar el RUN por dígito verificador inválido

