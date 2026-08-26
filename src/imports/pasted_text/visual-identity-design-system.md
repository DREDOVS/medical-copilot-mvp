Guía de Identidad Visual y Sistema de Diseño Clínico: Dashboard EHR de Alta Precisión

1. Visión Estratégica del Producto

Este manual trasciende la estética para consolidarse como la arquitectura técnica de un Sistema de Soporte a la Decisión Clínica (CDSS). En entornos hospitalarios de alta presión, la sobrecarga cognitiva es el precursor crítico del error médico; por tanto, este sistema de diseño actúa como un cortafuegos operativo. La cohesión absoluta entre el diseño de interfaz (UI) y la lógica de backend no es una preferencia, sino una medida de seguridad del paciente que garantiza la integridad de los datos desde la captura hasta la disposición final.

Misión del Sistema: Transformar la carga administrativa en un flujo de trabajo puramente clínico. Mediante una arquitectura de "Fricción Cero", el sistema orquestaliza la transición de Entrada (Contexto) -> Análisis (Registro Legal) -> Salida (Orden Operativa), asegurando que el profesional mantenga su atención en el juicio clínico mientras el sistema gestiona la normativa en segundo plano.

Esta visión se materializa en reglas gráficas estrictas y tokens tecnológicos que traducen la lógica de negocio en una interfaz de alta precisión, optimizando la interacción entre el médico y la evidencia digital.

2. Fundamentos Visuales y Estética Clínica

La higiene visual es un requisito funcional en el software médico. Se implementa una paleta cromática desaturada y una gestión del espacio negativo diseñada específicamente para mitigar la fatiga visual durante jornadas prolongadas. La interfaz debe percibirse como una extensión del entorno clínico: limpia, organizada y predecible.

Tokens de Diseño y Especificaciones Técnicas

Elemento	Token / Hex	Propósito Arquitectónico
Canvas (Fondo)	#F7F9FC	Gris neutro de bajo contraste para reducir el deslumbramiento.
Superficie	#FFFFFF	Áreas de trabajo y tarjetas inmersivas para foco visual.
Azul Operativo	Primario	Define la ruta de acción principal y elementos activos.
Rojo de Alerta	#EF4444	Uso crítico: Alergias, signos de alarma y bloqueos de seguridad.
Verde de Éxito	Success	Valores dentro de rangos biológicos normales (Estándar HL7/FHIR).
Tipografía	Inter	Elegida por su legibilidad en pantallas de alta densidad y contextos legales.

Technical Spec: La jerarquía tipográfica debe garantizar la legibilidad de las notas SOAP bajo condiciones de iluminación variables. El uso de Inter permite una distinción clara entre caracteres similares (ej. 'I' y 'l'), reduciendo errores en la lectura de dosis o valores de laboratorio.

3. Arquitectura del Layout: El Grid de Tres Columnas

El sistema emplea un grid inamovible de tres columnas basado en el flujo cognitivo del profesional de la salud. Esta distribución tripartita (25% - 50% - 25%) mapea el proceso mental desde la anamnesis hasta la prescripción.

1. Columna Izquierda (25%) - El "Qué Pasa" (Contexto): Zona de captura y antecedentes. Es el puerto de entrada para motivos de consulta, síntomas y el historial clínico del paciente.
2. Columna Central (50%) - La "Fuente de la Verdad Inmutable": Es el núcleo legal del EHR. Alberga la mesa de trabajo SOAP y el historial de paraclínicos. A diferencia de las columnas laterales, este espacio es persistente y constituye la prueba legal del acto médico.
3. Columna Derecha (25%) - El "Qué Hacer" (Output): El Copiloto Clínico. Contiene las órdenes operativas, escalas de riesgo y la salida normativa.

Technical Spec: Se deben utilizar divisores verticales sutiles para delimitar las áreas de responsabilidad sin generar ruido visual, permitiendo que el foco del médico transite orgánicamente de izquierda a derecha.

4. Inventario Atómico y Estados de Componentes

Utilizamos una metodología de Diseño Atómico para garantizar que cada "Lego" del sistema sea escalable y coherente. Los componentes no solo cambian de color, sino que reflejan estados lógicos del backend.

Componentes del UI Kit y Matriz de Estados

* Buscador Principal (NLP Search): Barra de búsqueda minimalista con capacidades de Procesamiento de Lenguaje Natural para mapear lenguaje coloquial a terminología SNOMED-CT.
* Píldoras de Síntomas (Toggle Chips):
  * Default: Borde gris (Inactivo).
  * Hover/Pressed: Cambio de elevación y saturación de color.
  * Activo: Azul sólido (Almacenado en el array temporal de síntomas).
  * Alerta: Rojo (Signo de alarma detectado).
* Segmented Control (Toggle de Órdenes): Selector crítico en la columna derecha para alternar entre "Sugeridos" (Recomendaciones del CDSS) y "Confirmados" (Órdenes firmadas por el médico).
* Badges de Estado Clínico (Data-Driven): Etiquetas para resultados de laboratorio integradas mediante APIs FHIR.
  * Normal (Verde): Valor dentro de rango.
  * Abnormal (Rojo): Gatilla alerta visual inmediata.
* Botones de Acción y Seguridad:
  * Primarios: Azul sólido para [+ Aprobar].
  * Secundarios: Outline para descartes o acciones administrativas.
  * Estado Bloqueado: Estilo desaturado con tooltip de "Falta de Stock" para farmacia (CUM).

5. Módulos Inmersivos y Micro-Interacciones

Los módulos de segundo nivel permiten profundizar en el análisis sin perder la visión periférica de la consulta.

* Widget Inmersivo de Descarte (Overlay): Tarjeta flotante de gran formato que se activa sobre la columna izquierda. Utiliza checkboxes de gran tamaño para validación de síntomas específicos. Incluye una sección destacada en rojo para "Signos de Alarma"; el médico no puede confirmar un diagnóstico sin antes descartar explícitamente estos riesgos.
* Editores de Texto Rico (WYSIWYG): Ubicados en la columna central, estos editores reciben webhooks locales o inyecciones automáticas de texto (strings) desde las columnas laterales. Al seleccionar síntomas o calcular una escala de riesgo, el editor auto-redacta la evolución, eliminando la digitación repetitiva.

6. Lógica de Negocio y Salida Normativa (RIPS)

El valor diferencial del sistema es el "Amarre Automatizado" bajo la Resolución 2275. La interfaz garantiza que cada acción clínica tenga una correspondencia administrativa inmediata y transparente.

Technical Spec: La Tríada Normativa

El sistema realiza una vinculación transaccional en segundo plano de tres identificadores clave:

1. Diagnóstico: ID_CIE11 (Validado en Columna Izquierda).
2. Procedimiento: ID_CUPS (Aprobado en Columna Derecha).
3. Fármaco: ID_CUM (Prescrito en Columna Derecha).

Protocolos de Seguridad y Cierre

* Validación Cruzada de Seguridad: Antes de permitir una prescripción en la columna derecha, el sistema ejecuta un cruce de datos con la columna izquierda. Si el fármaco colisiona con una Alergia registrada, el botón de aprobación se bloquea y lanza una notificación de "Riesgo de Falla Terapéutica".
* Generación Asíncrona de RIPS: El botón "Cerrar Consulta" no es solo un guardado de datos; dispara un job asíncrono que empaqueta la tríada normativa en archivos JSON/XML. Esto asegura el cumplimiento de la Resolución 2275 sin que el médico deba interactuar con códigos de facturación.

Este estándar de diseño constituye la "Única Fuente de Verdad" para el flujo de trabajo entre los equipos de Arquitectura, UX y Desarrollo Frontend, asegurando la entrega de una herramienta clínica de alta precisión.
