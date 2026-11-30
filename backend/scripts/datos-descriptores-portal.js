/**
 * Descriptores de cargo de las ofertas del portal "Trabaja con nosotros" (src/datos/ofertasAquaChile.js).
 * Redactados para este proyecto a partir de los avisos públicos y del formato habitual de un
 * descriptor de cargo: misión, resultados principales (qué hace y para qué), atribuciones
 * (decide / sugiere) y conocimientos, experiencia y habilidades. No reproducen documentos internos
 * de ninguna empresa ni contienen datos de personas.
 */
const GENERAL = {
  accion: 'Desempeñar todas aquellas labores necesarias, relacionadas con la naturaleza del cargo.',
  resultado: 'Cumplir adecuada, oportuna y eficientemente con las funciones encomendadas.',
};

const r = (accion, resultado) => ({ accion, resultado });

module.exports = {
  'Planificador Mantenimiento Producción': {
    reportaA: 'Jefatura de Mantenimiento de Operaciones Marítimas',
    mision:
      'Planificar y controlar las mantenciones preventivas y correctivas de estructuras flotantes, pontones y redes de los centros de cultivo, asegurando la disponibilidad de repuestos y servicios, con el objetivo de mantener la continuidad operacional de los centros al menor costo y con los estándares de seguridad y normativa vigentes.',
    resultados: [
      r('Elaborar el plan semanal de mantención preventiva en SAP PM y entregarlo a cada supervisor de centro.', 'Contribuir a que las mantenciones se ejecuten a tiempo y sin detener la operación.'),
      r('Registrar, priorizar y hacer seguimiento a los avisos de mantención correctiva.', 'Contribuir a resolver las fallas según su criticidad.'),
      r('Gestionar con Abastecimiento la compra y disponibilidad de repuestos, insumos y servicios externos.', 'Asegurar que cada trabajo planificado cuente con lo necesario para ejecutarse.'),
      r('Coordinar el lavado, reparación y certificación de redes según la normativa vigente.', 'Contribuir al cumplimiento normativo y a la integridad de las estructuras de cultivo.'),
      r('Controlar los costos de mantención frente al presupuesto y explicar las desviaciones.', 'Contribuir al control de costos de producción del área.'),
      r('Emitir el reporte mensual de mantenciones realizadas, pendientes e indicadores de cumplimiento.', 'Contribuir con información para la toma de decisiones de la jefatura.'),
      GENERAL,
    ],
    atribuciones: {
      decide: ['Prioridad y secuencia de las órdenes de mantención del plan semanal.', 'Reprogramación de mantenciones preventivas por clima u operación.'],
      sugiere: ['Compra de repuestos críticos y contratación de servicios externos.', 'Mejoras a los planes de mantención y a la vida útil de las estructuras.'],
    },
    conocimientos:
      'Ingeniería en Mantenimiento, Ingeniería Mecánica, Ingeniería Industrial o afín. Planificación de mantenimiento en SAP PM. Normativa de lavado y manejo de redes. Costos de producción y reportabilidad. Excel nivel intermedio.',
    experiencia: 'Al menos 2 años en estructuras flotantes, redes aéreas u operaciones marítimas en la industria salmonera.',
    habilidades: 'Planificación y organización, orientación a resultados, comunicación efectiva, rigurosidad, negociación con proveedores.',
  },

  Trainee: {
    reportaA: 'Jefatura del área de rotación asignada',
    mision:
      'Desarrollar una visión integral del negocio salmonero rotando por distintas áreas de la compañía y liderando proyectos reales con acompañamiento de un líder, con el objetivo de formarse como futuro profesional clave de la organización.',
    resultados: [
      r('Participar en la rotación por las áreas definidas en el programa (producción, planta, comercial u otras).', 'Conocer la cadena de valor completa del negocio.'),
      r('Desarrollar y presentar un proyecto de mejora en cada rotación, con objetivos e indicadores definidos.', 'Contribuir con soluciones concretas a problemas reales de la compañía.'),
      r('Analizar datos de gestión y preparar informes para la jefatura del área.', 'Contribuir con información para la toma de decisiones.'),
      r('Cumplir el plan de formación y las reuniones de seguimiento con su líder.', 'Asegurar su desarrollo profesional dentro del programa.'),
      GENERAL,
    ],
    atribuciones: {
      decide: ['Metodología de trabajo de su proyecto, dentro del alcance acordado con su líder.'],
      sugiere: ['Mejoras de procesos detectadas durante la rotación.', 'Área de destino al terminar el programa.'],
    },
    conocimientos: 'Título profesional reciente en Ingeniería, Administración, Acuicultura o afín. Excel nivel intermedio. Deseable manejo de herramientas de análisis de datos.',
    experiencia: 'No se requiere; se valoran prácticas o proyectos en empresas productivas.',
    habilidades: 'Aprendizaje rápido, adaptabilidad, trabajo en equipo, comunicación efectiva, disponibilidad de traslado a la X, XI o XII Región.',
  },

  'Práctica profesional': {
    reportaA: 'Jefatura del área donde se realiza la práctica',
    mision:
      'Aplicar los conocimientos de la carrera en un proyecto o tarea definida por el área, conociendo la operación acuícola en terreno, con el objetivo de completar su formación y aportar al trabajo del equipo.',
    resultados: [
      r('Desarrollar el proyecto o las tareas del plan de práctica acordado con su supervisor.', 'Contribuir a los objetivos del área con un aporte concreto.'),
      r('Registrar avances y presentar un informe final con resultados y recomendaciones.', 'Dejar evidencia del trabajo realizado para el área y su casa de estudios.'),
      r('Cumplir los procedimientos de seguridad, calidad e inocuidad del lugar de trabajo.', 'Contribuir a una operación segura.'),
      GENERAL,
    ],
    atribuciones: {
      decide: ['Organización de su trabajo diario dentro del plan de práctica.'],
      sugiere: ['Mejoras al proceso o área donde realiza su práctica.'],
    },
    conocimientos: 'Estudiante o egresado de carrera técnica o profesional afín al área de práctica. Excel nivel básico. Seguro escolar vigente de su casa de estudios.',
    experiencia: 'No se requiere.',
    habilidades: 'Proactividad, responsabilidad, disposición a aprender, trabajo en equipo, disponibilidad para práctica presencial en el sur de Chile.',
  },

  'Monitor Control Calidad': {
    reportaA: 'Supervisor de Aseguramiento de Calidad',
    mision:
      'Monitorear los parámetros de calidad e inocuidad en las líneas de proceso, registrando y verificando los controles definidos en el programa de calidad, con el objetivo de asegurar que el producto cumpla las especificaciones del cliente y la normativa sanitaria.',
    resultados: [
      r('Tomar muestras de materia prima, producto en proceso y producto terminado según el plan de muestreo.', 'Contribuir a verificar que el producto cumple las especificaciones.'),
      r('Completar y mantener al día las planillas de control de calidad, temperaturas y trazabilidad.', 'Asegurar registros confiables ante clientes y auditorías.'),
      r('Verificar el cumplimiento de los POS y de la higiene de personal, equipos y superficies.', 'Contribuir al cumplimiento de las buenas prácticas de manufactura.'),
      r('Controlar la cadena de frío en las etapas del proceso y en el almacenamiento.', 'Contribuir a la inocuidad del producto.'),
      r('Informar de inmediato a su supervisor las desviaciones detectadas y registrar las acciones correctivas.', 'Contribuir a una reacción oportuna ante no conformidades.'),
      GENERAL,
    ],
    atribuciones: {
      decide: ['Retener producto o detener una etapa ante un riesgo evidente de inocuidad, informando a su supervisor.'],
      sugiere: ['Ajustes en la frecuencia de controles y mejoras en las planillas de registro.'],
    },
    conocimientos: 'Técnico de nivel medio o superior en Manipulación de Alimentos, Calidad o afín. Normativa HACCP y POS. Cadena de frío y trazabilidad. Excel nivel básico.',
    experiencia: 'Mínimo 6 meses en procesos productivos, idealmente en plantas de alimentos.',
    habilidades: 'Rigurosidad, captación de detalles, comunicación efectiva, trabajo en equipo, disponibilidad para turnos rotativos.',
  },

  'Asistente Laboratorio': {
    reportaA: 'Jefatura de Calidad de Planta de Alimentos',
    mision:
      'Ejecutar los análisis físicos de materias primas y producto terminado y la toma de muestras definidos en el Plan de Calidad e Inocuidad, con el objetivo de entregar resultados confiables y oportunos para liberar productos y controlar el proceso.',
    resultados: [
      r('Realizar los análisis físicos de materias primas y producto terminado según los procedimientos del laboratorio.', 'Contribuir con resultados para la liberación de productos.'),
      r('Tomar muestras de producto, agua y superficies y enviarlas al laboratorio externo con su documentación.', 'Contribuir al control de inocuidad de la planta.'),
      r('Registrar los resultados en las planillas y sistemas definidos e informar los valores fuera de especificación.', 'Asegurar la trazabilidad de los análisis.'),
      r('Mantener limpios, ordenados y calibrados los equipos e instrumentos del laboratorio.', 'Garantizar la validez de las mediciones.'),
      r('Controlar el stock de reactivos e insumos del laboratorio y solicitar su reposición.', 'Asegurar la continuidad de los análisis.'),
      GENERAL,
    ],
    atribuciones: {
      decide: ['Repetición de un análisis cuando el resultado no es concluyente.'],
      sugiere: ['Compra de insumos y mejoras en los métodos de muestreo.'],
    },
    conocimientos: 'Educación media completa; deseable formación técnica en laboratorio, alimentos o química. Buenas prácticas de laboratorio. Excel nivel básico.',
    experiencia: 'Deseable 1 año en laboratorio o en control de calidad de plantas productivas.',
    habilidades: 'Rigurosidad, orden, captación de detalles, responsabilidad, disponibilidad para turnos rotativos.',
  },

  'Analista Operaciones': {
    reportaA: 'Jefatura de Operaciones Marítimas',
    mision:
      'Supervisar y controlar las acciones operativas para la instalación y mantención de centros de cultivo, incluyendo estructuras flotantes, recambio de redes y trabajos submarinos de contratistas, con el objetivo de cumplir los plazos de siembra con seguridad y en regla con la normativa.',
    resultados: [
      r('Planificar y hacer seguimiento a la instalación de estructuras flotantes, fondeos y redes de cada centro.', 'Contribuir a que los centros estén listos para la siembra en el plazo definido.'),
      r('Controlar los trabajos de contratistas (buceo, fondeo, lavado de redes) y su cumplimiento de contrato.', 'Contribuir a la calidad y seguridad de los servicios externos.'),
      r('Mantener al día la documentación legal y técnica de las instalaciones (certificaciones, informes, permisos).', 'Asegurar el cumplimiento normativo ante la autoridad.'),
      r('Registrar en SAP los servicios, materiales y costos asociados a cada operación.', 'Contribuir al control de costos del área.'),
      r('Elaborar reportes de avance e indicadores de las operaciones.', 'Contribuir con información para la toma de decisiones.'),
      GENERAL,
    ],
    atribuciones: {
      decide: ['Aprobación técnica de los trabajos de contratistas según lo contratado.'],
      sugiere: ['Contratación de servicios y compra de materiales.', 'Mejoras en los estándares de instalación.'],
    },
    conocimientos: 'Ingeniería en Logística, Mantenimiento, Mecánica, Industrial o afín. Normativa de la operación acuícola. Excel y SAP.',
    experiencia: 'Al menos 2 años en estructuras flotantes, redes u operaciones marítimas.',
    habilidades: 'Organización y planificación, orientación a la seguridad, análisis, comunicación con contratistas, trabajo en terreno.',
  },

  'Operador Máquina': {
    reportaA: 'Supervisor de Producción',
    mision:
      'Operar y regular las máquinas del proceso productivo asignadas, asegurando su funcionamiento continuo y el cumplimiento de los estándares de calidad, seguridad e inocuidad, con el objetivo de cumplir el programa de producción del turno.',
    resultados: [
      r('Preparar, poner en marcha y regular las máquinas según el producto y el programa del turno.', 'Contribuir al cumplimiento del programa de producción.'),
      r('Controlar durante el turno los parámetros de operación y la calidad del producto que sale de la máquina.', 'Contribuir a reducir mermas y reprocesos.'),
      r('Detectar fallas, realizar ajustes menores y coordinar con Mantenimiento las reparaciones.', 'Contribuir a la continuidad operacional.'),
      r('Realizar la limpieza y sanitización de las máquinas según los procedimientos de higiene.', 'Contribuir a la inocuidad del producto.'),
      r('Registrar detenciones, fallas y producción en las planillas o sistemas definidos.', 'Contribuir con información para mejorar el proceso.'),
      GENERAL,
    ],
    atribuciones: {
      decide: ['Detener la máquina ante una condición insegura o una falla que afecte la calidad.'],
      sugiere: ['Ajustes de operación y mejoras en las máquinas a Mantenimiento y a su supervisor.'],
    },
    conocimientos: 'Técnico de nivel medio o superior en Mecánica Industrial, Electromecánica, Electricidad o Mantenimiento Industrial. Nociones de neumática y automatización. Deseable certificado de operador de calderas.',
    experiencia: 'Deseable 1 año en operación de máquinas industriales en planta de proceso.',
    habilidades: 'Responsabilidad, proactividad, trabajo en equipo, foco en la seguridad, disponibilidad para turnos rotativos.',
  },

  'Técnico Mantenimiento Junior': {
    reportaA: 'Supervisor de Mantenimiento de Planta',
    mision:
      'Ejecutar las mantenciones predictivas, preventivas y correctivas de máquinas y equipos de la planta según el programa de mantenimiento y el Programa de Aseguramiento de Calidad, con el objetivo de mantener la disponibilidad de los equipos para la producción.',
    resultados: [
      r('Ejecutar las órdenes de mantención preventiva asignadas en el turno.', 'Contribuir a la disponibilidad de los equipos.'),
      r('Atender las fallas de máquinas y equipos y dejarlos operativos con seguridad.', 'Contribuir a reducir las detenciones de producción.'),
      r('Registrar los trabajos realizados, repuestos usados y tiempos en el sistema de mantenimiento.', 'Asegurar el historial de cada equipo.'),
      r('Aplicar los procedimientos de bloqueo, seguridad e higiene en cada intervención.', 'Contribuir a una mantención segura e inocua.'),
      r('Apoyar a los técnicos con más experiencia en trabajos mayores.', 'Desarrollar sus competencias técnicas.'),
      GENERAL,
    ],
    atribuciones: {
      decide: ['Dejar fuera de servicio un equipo que no está en condiciones seguras de operar.'],
      sugiere: ['Cambios de repuestos y mejoras a los planes de mantención.'],
    },
    conocimientos: 'Técnico de nivel medio, superior o profesional en Mecánica, Electromecánica o Electrónica. Lectura de planos y diagramas básicos.',
    experiencia: 'Deseable 1 año en mantención industrial.',
    habilidades: 'Resolución de problemas, foco en la seguridad, aprendizaje continuo, trabajo en equipo, disponibilidad para turnos rotativos.',
  },

  'Líder Reclutamiento y Selección': {
    reportaA: 'Jefatura de Gestión de Personas',
    mision:
      'Planificar, ejecutar y coordinar los procesos de reclutamiento y selección de la compañía, desde la definición del perfil con el cliente interno hasta la inducción, con el objetivo de incorporar oportunamente personas idóneas para cada cargo.',
    resultados: [
      r('Levantar y validar con el cliente interno el perfil y el descriptor de cada cargo a cubrir.', 'Contribuir a una búsqueda alineada con las necesidades del área.'),
      r('Definir y gestionar las fuentes de reclutamiento (portal, redes, bolsas de empleo, referidos).', 'Contribuir a contar con candidatos suficientes y adecuados.'),
      r('Liderar entrevistas por competencias y coordinar las evaluaciones psicolaborales.', 'Contribuir a decisiones de selección fundadas.'),
      r('Coordinar con las áreas la oferta, la contratación y la inducción de las personas seleccionadas.', 'Contribuir a una incorporación ordenada.'),
      r('Monitorear y reportar los indicadores del proceso (tiempo de cierre, fuentes, rotación temprana).', 'Contribuir a la mejora continua del proceso.'),
      r('Velar por la confidencialidad de la información de los postulantes y la no discriminación en el proceso.', 'Asegurar un proceso justo y en regla con la normativa.'),
      GENERAL,
    ],
    atribuciones: {
      decide: ['Candidatos que avanzan a evaluación y terna presentada al cliente interno.', 'Fuentes y canales de reclutamiento de cada proceso.'],
      sugiere: ['Contratación final al cliente interno.', 'Mejoras a la política y a las herramientas de selección.'],
    },
    conocimientos: 'Psicología, Ingeniería Comercial o afín. Entrevista por competencias y evaluación de candidatos. Microsoft Office nivel intermedio. Normativa laboral asociada a selección.',
    experiencia: 'Mínimo 3 años en procesos de reclutamiento y selección.',
    habilidades: 'Planificación y organización, pensamiento analítico, orientación al cliente interno, comunicación y relacionamiento, orientación a resultados.',
  },

  'Monitor Control Producción': {
    reportaA: 'Coordinador de Rendimiento y Mejora Continua',
    mision:
      'Registrar y controlar la información productiva de la planta, desde la distribución de materia prima hasta los rendimientos de las líneas, con el objetivo de asegurar datos íntegros y oportunos para la gestión de la producción.',
    resultados: [
      r('Distribuir la materia prima a las líneas con PDA y registrar los lotes en el sistema productivo.', 'Asegurar la trazabilidad de cada lote.'),
      r('Controlar balanzas y pesajes en las etapas definidas del proceso.', 'Contribuir a la exactitud de la información productiva.'),
      r('Medir los rendimientos en las líneas de eviscerado y filete según el procedimiento.', 'Contribuir a detectar pérdidas de rendimiento.'),
      r('Informar diferencias o inconsistencias de información a su coordinador.', 'Contribuir a corregir los datos a tiempo.'),
      GENERAL,
    ],
    atribuciones: {
      decide: ['Bloqueo de un registro con información inconsistente hasta su revisión.'],
      sugiere: ['Mejoras en los puntos de control y en el registro de datos.'],
    },
    conocimientos: 'Técnico en Acuicultura, Administración o afín. Excel nivel básico. Manejo básico de software productivo (Innova).',
    experiencia: 'Desde 1 año en procesos productivos.',
    habilidades: 'Rigurosidad, captación de detalles, responsabilidad, trabajo en equipo.',
  },

  'Experto Prevención de Riesgos': {
    reportaA: 'Gerencia de Planta de Alimentos',
    mision:
      'Liderar la gestión de seguridad y salud ocupacional y el cumplimiento legal de la planta, asesorando a la línea de mando, con el objetivo de prevenir accidentes y enfermedades profesionales y mantener la operación en regla ante la autoridad.',
    resultados: [
      r('Diseñar, implementar y controlar el programa anual de seguridad y salud ocupacional de la planta.', 'Contribuir a reducir la accidentabilidad.'),
      r('Investigar los accidentes e incidentes y hacer seguimiento a las medidas correctivas.', 'Evitar que los eventos se repitan.'),
      r('Asesorar a jefaturas y supervisores en la identificación de peligros y el control de riesgos.', 'Contribuir a una línea de mando responsable de la seguridad.'),
      r('Liderar auditorías internas y acompañar las fiscalizaciones de la autoridad.', 'Asegurar el cumplimiento legal y de los sistemas de gestión.'),
      r('Gestionar el Comité Paritario, las capacitaciones y la entrega de elementos de protección personal.', 'Contribuir a una cultura preventiva.'),
      r('Reportar los indicadores de seguridad a la gerencia.', 'Contribuir con información para la toma de decisiones.'),
      GENERAL,
    ],
    atribuciones: {
      decide: ['Detener una faena o actividad ante un riesgo grave e inminente.', 'Contenido del programa de capacitación en seguridad.'],
      sugiere: ['Inversiones en seguridad y cambios de procesos o equipos.', 'Sanciones por incumplimiento de las normas de seguridad.'],
    },
    conocimientos: 'Técnico o Ingeniería en Prevención de Riesgos, con registro vigente. Normativa de seguridad y salud ocupacional. Sistemas de gestión y auditorías.',
    experiencia: 'Mínimo 5 años en gestión de seguridad y salud ocupacional en operaciones industriales.',
    habilidades: 'Liderazgo, capacidad de influencia, comunicación efectiva, rigurosidad, toma de decisiones.',
  },

  'Supervisor Calidad': {
    reportaA: 'Jefatura de Aseguramiento de Calidad',
    mision:
      'Programar y supervisar la aplicación de los procedimientos de higiene, buenas prácticas de manufactura y calidad en la planta, con el objetivo de asegurar productos inocuos, que cumplan las especificaciones de los clientes y las normas nacionales e internacionales.',
    resultados: [
      r('Programar y supervisar el trabajo de los monitores de calidad en el turno.', 'Contribuir a que los controles se realicen completos y a tiempo.'),
      r('Supervisar el control bacteriológico de superficies, agua y producto.', 'Contribuir a la inocuidad del producto.'),
      r('Verificar los registros de POS y del plan HACCP y hacer seguimiento a las acciones correctivas.', 'Contribuir al cumplimiento normativo y de las certificaciones.'),
      r('Atender auditorías de clientes, certificadoras y de la autoridad sanitaria.', 'Contribuir a mantener las certificaciones de la planta.'),
      r('Capacitar al personal de planta en buenas prácticas e inocuidad.', 'Contribuir a las competencias del equipo en calidad.'),
      r('Reportar los indicadores de calidad a su jefatura y a Producción.', 'Contribuir con información para la toma de decisiones.'),
      GENERAL,
    ],
    atribuciones: {
      decide: ['Retener o liberar producto según los resultados de calidad.', 'Interrumpir el proceso ante un riesgo de inocuidad.'],
      sugiere: ['Mejoras al programa de calidad y a los equipos.', 'Procesos de personal del equipo a cargo.'],
    },
    conocimientos: 'Formación técnica o universitaria en Alimentos, Acuicultura o afín. HACCP, BPM, normativa SERNAPESCA, BAP, IFS y Global GAP. Office nivel usuario.',
    experiencia: '1 año en supervisión de procesos productivos.',
    habilidades: 'Liderazgo, rigurosidad, comunicación efectiva, captación de detalles, trabajo bajo presión.',
  },

  'Técnico Cosecha': {
    reportaA: 'Jefatura de Cosecha y Acopio',
    mision:
      'Recepcionar la materia prima que llega a la planta cumpliendo las normas de calidad, higiene, bienestar animal y seguridad, con el objetivo de abastecer el proceso de forma continua y con trazabilidad completa.',
    resultados: [
      r('Supervisar la descarga de los wellboat y el traspaso de los peces a las piscinas de acopio.', 'Contribuir a una recepción segura y con bienestar animal.'),
      r('Controlar el acondicionamiento y los parámetros de agua de las piscinas de acopio.', 'Contribuir a mantener la calidad de la materia prima.'),
      r('Ingresar los datos de trazabilidad de cada cosecha en el sistema.', 'Asegurar la trazabilidad desde el centro de origen.'),
      r('Coordinar al equipo de cosecha y el abastecimiento de peces a la línea de proceso.', 'Contribuir a la continuidad del proceso.'),
      r('Informar mortalidades, desviaciones y eventos de seguridad a su jefatura.', 'Contribuir a una reacción oportuna.'),
      GENERAL,
    ],
    atribuciones: {
      decide: ['Ritmo de abastecimiento de peces a la línea según el estado del acopio.', 'Detener una descarga ante una condición insegura.'],
      sugiere: ['Mejoras en el manejo de los peces y en los equipos de acopio.'],
    },
    conocimientos: 'Técnico de nivel superior en Acuicultura o afín. Bienestar animal y calidad de agua. Excel. Deseable credencial de Patrón de Nave Menor.',
    experiencia: '2 años en cargos similares en centros de cultivo o acopio, liderando equipos.',
    habilidades: 'Liderazgo, foco en la seguridad, toma de decisiones, trabajo en equipo, disponibilidad para turnos rotativos.',
  },

  'Coordinador Operaciones': {
    reportaA: 'Jefatura de Operaciones Marítimas',
    mision:
      'Coordinar y supervisar en terreno la operación de estructuras flotantes, redes aéreas e infraestructura marítima de los centros de cultivo, liderando equipos y faenas, con el objetivo de mantener los centros operativos, seguros y en regla con la normativa.',
    resultados: [
      r('Coordinar las faenas de instalación, mantención y retiro de estructuras y redes en los centros.', 'Contribuir a la continuidad operacional de los centros.'),
      r('Liderar y asignar el trabajo de los equipos propios y de contratistas en terreno.', 'Contribuir a ejecutar las faenas a tiempo y con seguridad.'),
      r('Verificar el estado de las estructuras flotantes y redes y gestionar las mantenciones necesarias.', 'Contribuir a prevenir fallas y escapes.'),
      r('Controlar el cumplimiento de la normativa de lavado y manejo de redes.', 'Asegurar el cumplimiento normativo.'),
      r('Reportar avance, incidentes e indicadores de las operaciones a su jefatura.', 'Contribuir con información para la toma de decisiones.'),
      GENERAL,
    ],
    atribuciones: {
      decide: ['Distribución del personal y de las embarcaciones en las faenas del día.', 'Suspender una faena por clima o riesgo para las personas.'],
      sugiere: ['Contratación de servicios externos y compra de materiales.', 'Procesos de personal del equipo a cargo.'],
    },
    conocimientos: 'Técnico o Ingeniero en Logística, Operaciones, Acuícola, Mecánica, Naval o afín. Normativa de lavado y manejo de redes. Coordinación de trabajos en terreno.',
    experiencia: 'Al menos 1 año en estructuras flotantes, redes aéreas u operaciones marítimas.',
    habilidades: 'Liderazgo, orientación a la seguridad, mejora continua, resolución de problemas, disponibilidad para trabajo en terreno.',
  },

  'Jefe Control Producción': {
    reportaA: 'Gerencia de Planta',
    mision:
      'Asegurar el procesamiento confiable y oportuno de la información productiva de la planta, liderando al equipo de control de producción y administrando el software productivo, con el objetivo de entregar indicadores válidos para la gestión de la planta y de la compañía.',
    resultados: [
      r('Liderar al equipo de control de producción y asegurar el registro completo de la información de cada turno.', 'Contribuir a contar con datos íntegros del proceso.'),
      r('Generar y publicar los indicadores de producción, rendimiento y productividad (KPI).', 'Contribuir con información para la toma de decisiones.'),
      r('Detectar inconsistencias de información y coordinar su corrección con las áreas.', 'Asegurar la validez de los datos productivos.'),
      r('Administrar el software productivo: parámetros, usuarios y conciliación con el ERP.', 'Contribuir a sistemas confiables y alineados.'),
      r('Reportar los resultados de la planta a gerencia y a las áreas corporativas.', 'Contribuir a la gestión de la compañía.'),
      GENERAL,
    ],
    atribuciones: {
      decide: ['Criterios de registro y validación de la información productiva.', 'Organización y turnos del equipo a cargo.'],
      sugiere: ['Mejoras e inversiones en sistemas productivos.', 'Contratación y desvinculación del personal a cargo.'],
    },
    conocimientos: 'Formación universitaria o técnica superior en Ingeniería Industrial, Administración, Producción, Alimentos, Acuicultura, Control de Gestión o afín. Indicadores de gestión. Herramientas de análisis, idealmente Power BI.',
    experiencia: 'Experiencia en plantas productivas y al menos 2 años en jefatura o liderando equipos.',
    habilidades: 'Liderazgo, pensamiento analítico, rigurosidad, comunicación efectiva, orientación a resultados.',
  },

  'Analista Control Producción': {
    reportaA: 'Jefe Control Producción',
    mision:
      'Registrar, validar y conciliar la información productiva de la planta en los sistemas internos y en las plataformas de la autoridad, con el objetivo de resguardar la trazabilidad y entregar información confiable para la gestión.',
    resultados: [
      r('Registrar y validar la información productiva en las plataformas de SERNAPESCA dentro de los plazos.', 'Asegurar el cumplimiento normativo y la trazabilidad.'),
      r('Conciliar los stocks de producción entre el ERP (SAP) y el software productivo (Innova).', 'Contribuir a la exactitud de los inventarios.'),
      r('Detectar e informar diferencias de información y apoyar su corrección.', 'Contribuir a datos confiables.'),
      r('Preparar reportes e indicadores de producción para la jefatura.', 'Contribuir con información para la toma de decisiones.'),
      GENERAL,
    ],
    atribuciones: {
      decide: ['Rechazar un registro sin respaldo hasta su corrección.'],
      sugiere: ['Mejoras en el uso de los sistemas productivos y en los reportes.'],
    },
    conocimientos: 'Técnico de nivel superior o profesional en Acuicultura, Administración, Alimentos o afín. Excel intermedio. Deseable Innova, SAP, Power BI y SQL.',
    experiencia: 'Al menos 1 año en plantas de proceso.',
    habilidades: 'Rigurosidad, captación de detalles, organización, pensamiento analítico, disponibilidad para turnos 6x1.',
  },

  'Jefe Turno': {
    reportaA: 'Jefatura de Producción de Planta',
    mision:
      'Dirigir y controlar el proceso productivo del turno, coordinando a las áreas de la planta, con el objetivo de cumplir el programa de producción con los estándares de calidad, inocuidad, rendimiento, productividad y seguridad.',
    resultados: [
      r('Organizar al personal y las líneas del turno según el programa de producción.', 'Contribuir al cumplimiento del programa.'),
      r('Controlar durante el turno los rendimientos, la productividad y la calidad del producto.', 'Contribuir a los resultados productivos de la planta.'),
      r('Coordinar con Calidad, Mantenimiento, Frigorífico y Control de Producción la solución de problemas.', 'Contribuir a la continuidad del proceso.'),
      r('Velar por el cumplimiento de las normas de seguridad, inocuidad y trazabilidad del turno.', 'Contribuir a una operación segura y en regla.'),
      r('Liderar y desarrollar a los supervisores y al personal del turno.', 'Contribuir a un equipo competente y comprometido.'),
      r('Reportar los resultados del turno e informar las desviaciones con sus causas.', 'Contribuir con información para la toma de decisiones.'),
      GENERAL,
    ],
    atribuciones: {
      decide: ['Prioridades y cambios en el proceso durante el turno.', 'Reasignación de personal entre líneas.'],
      sugiere: ['Cambios en equipos y requerimientos de insumos.', 'Contratación y desvinculación del personal.'],
    },
    conocimientos: 'Ingeniería en Alimentos, Procesos Industriales, Acuicultura, Civil Industrial o afín. Deseable HACCP, BPM, defensa y fraude alimentario, IFS, Global GAP, ASC, BAP, trazabilidad, recall y cadena de frío. Excel intermedio a avanzado. Innova.',
    experiencia: 'Al menos 3 años en cargos similares, liderando procesos industriales y personas.',
    habilidades: 'Liderazgo, toma de decisiones, organización y planificación, resolución de problemas, trabajo bajo presión.',
  },

  'Técnico Mantenimiento Proceso': {
    reportaA: 'Supervisor de Mantenimiento de Planta',
    mision:
      'Ejecutar las mantenciones predictivas, preventivas y correctivas de las máquinas y equipos de proceso conforme al programa de mantenimiento y al Programa de Aseguramiento de Calidad, con el objetivo de asegurar su disponibilidad y confiabilidad para la producción.',
    resultados: [
      r('Ejecutar el plan de mantención preventiva y predictiva de los equipos de proceso.', 'Contribuir a la confiabilidad de los equipos.'),
      r('Diagnosticar y reparar fallas mecánicas, eléctricas y neumáticas en el turno.', 'Contribuir a reducir las detenciones de producción.'),
      r('Registrar las intervenciones y proponer acciones para fallas repetitivas.', 'Contribuir a la mejora continua del mantenimiento.'),
      r('Aplicar los procedimientos de bloqueo, seguridad e higiene en cada intervención.', 'Contribuir a una mantención segura e inocua.'),
      r('Orientar a los técnicos junior en los trabajos del turno.', 'Contribuir al desarrollo del equipo.'),
      GENERAL,
    ],
    atribuciones: {
      decide: ['Dejar fuera de servicio un equipo que no está en condiciones seguras de operar.', 'Método de reparación de una falla en el turno.'],
      sugiere: ['Mejoras a los equipos y compra de repuestos críticos.'],
    },
    conocimientos: 'Técnico de nivel medio o superior en Mantenimiento Industrial, Electromecánica, Electricidad Industrial o afín. Neumática, hidráulica y control eléctrico.',
    experiencia: 'Experiencia en plantas de proceso; deseable 2 años en cargos similares.',
    habilidades: 'Resolución de problemas, foco en la seguridad, autonomía, trabajo en equipo, disponibilidad para turnos rotativos.',
  },

  'Coordinador Rendimiento y Mejora Continua': {
    reportaA: 'Jefatura de Producción de Planta',
    mision:
      'Velar por la medición confiable de los rendimientos en las líneas de proceso, coordinando a los monitores de control de producción y proponiendo mejoras, con el objetivo de maximizar el aprovechamiento de la materia prima.',
    resultados: [
      r('Coordinar y programar el trabajo de los monitores de control de producción.', 'Contribuir a mediciones completas y oportunas.'),
      r('Analizar los rendimientos por línea, producto y turno, e identificar las pérdidas.', 'Contribuir a detectar oportunidades de mejora.'),
      r('Proponer y hacer seguimiento a mejoras en cortes de filete y producto entero.', 'Contribuir a aumentar el rendimiento de la planta.'),
      r('Validar la información de rendimiento en SAP e Innova.', 'Asegurar datos confiables para la gestión.'),
      r('Reportar los indicadores de rendimiento y el avance de las mejoras.', 'Contribuir con información para la toma de decisiones.'),
      GENERAL,
    ],
    atribuciones: {
      decide: ['Distribución de los monitores entre líneas y puntos de control.'],
      sugiere: ['Cambios en estándares de corte y en el proceso.', 'Procesos de personal del equipo a cargo.'],
    },
    conocimientos: 'Formación técnica o profesional en Producción, Industrial, Alimentos o afín. Excel intermedio. SAP e Innova. Herramientas de mejora continua.',
    experiencia: 'Al menos 6 meses en producción en plantas productivas.',
    habilidades: 'Pensamiento analítico, liderazgo, orientación a la mejora continua, comunicación efectiva.',
  },

  'Planificador Producción': {
    reportaA: 'Jefatura de Producción de Planta',
    mision:
      'Planificar y programar la producción de las líneas de proceso según la demanda comercial y la disponibilidad de materia prima e insumos, con el objetivo de cumplir los compromisos con los clientes con el mejor uso de los recursos de la planta.',
    resultados: [
      r('Elaborar el programa de producción semanal y diario por línea y producto.', 'Contribuir al cumplimiento de los pedidos.'),
      r('Coordinar con Cosecha, Abastecimiento y Comercial la disponibilidad de materia prima e insumos.', 'Asegurar que el programa sea ejecutable.'),
      r('Controlar el avance del programa y ajustarlo ante cambios o contingencias.', 'Contribuir a reaccionar a tiempo ante desviaciones.'),
      r('Reportar el cumplimiento del programa y sus desviaciones.', 'Contribuir con información para la toma de decisiones.'),
      GENERAL,
    ],
    atribuciones: {
      decide: ['Secuencia de producción dentro de la semana, según prioridades acordadas.'],
      sugiere: ['Cambios de prioridad de pedidos y compras de insumos.'],
    },
    conocimientos: 'Ingeniería en Informática, Administración de Empresas, Industrial o afín. Planificación de la producción. Excel avanzado; deseable ERP.',
    experiencia: '3 años en control de producción o planificación en planta de procesos.',
    habilidades: 'Planificación y organización, pensamiento analítico, comunicación efectiva, trabajo bajo presión, disponibilidad para turnos 6x1.',
  },

  'Supervisor de Patio': {
    reportaA: 'Jefatura de Logística de Planta',
    mision:
      'Asegurar la continuidad operacional del área de Patio, supervisando los servicios externos, los insumos y los movimientos internos de materiales y desechos, con el objetivo de abastecer a la planta y mantener sus áreas exteriores seguras y en regla.',
    resultados: [
      r('Supervisar los servicios externos del área (transporte, retiro de residuos, aseo exterior).', 'Contribuir al cumplimiento de los contratos.'),
      r('Gestionar el ingreso, almacenamiento y entrega de insumos en el área de Patio.', 'Contribuir al abastecimiento de la planta.'),
      r('Controlar los movimientos internos de materiales y desechos, y emitir las guías de despacho.', 'Asegurar la trazabilidad de los movimientos.'),
      r('Supervisar el funcionamiento de las instalaciones de riles y coordinar su mantención.', 'Contribuir al cumplimiento ambiental.'),
      r('Registrar las operaciones en SAP y reportar a su jefatura.', 'Contribuir con información para la gestión.'),
      GENERAL,
    ],
    atribuciones: {
      decide: ['Prioridad de los movimientos y servicios del día.', 'Suspender una maniobra ante una condición insegura.'],
      sugiere: ['Cambios en servicios externos y compra de insumos.'],
    },
    conocimientos: 'Ingeniería en Logística y Operaciones o afín. Guías de despacho. SAP. Office nivel básico a intermedio. Nociones de mantención, electricidad y riles.',
    experiencia: 'Al menos 1 año en cargos similares o en transporte y logística de planta de proceso.',
    habilidades: 'Organización, liderazgo, foco en la seguridad, resolución de problemas, comunicación con proveedores.',
  },
};
