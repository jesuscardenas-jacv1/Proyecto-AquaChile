# Manual de usuario · Gestión Psicolaboral AquaChile

MVP académico de **DSY1104 Full Stack II** (Duoc UC) para el área de Reclutamiento y Selección de AquaChile.
Este manual explica, paso a paso y con capturas, cómo usar la aplicación según el rol de cada persona.

> Prototipo académico: **todos los datos son ficticios.** Las capturas se tomaron en la versión local con los
> datos de demostración.

## Contenido

1. [Acceso](#1-acceso)
2. [Postulante: portal «Trabaja con nosotros»](#2-postulante-portal-trabaja-con-nosotros)
3. [Analista de Reclutamiento](#3-analista-de-reclutamiento)
4. [Psicóloga evaluadora](#4-psicóloga-evaluadora)
5. [Jefatura (solo lectura)](#5-jefatura-solo-lectura)
6. [Administrador académico](#6-administrador-académico)
7. [Marea, el agente de reclutamiento](#7-marea-el-agente-de-reclutamiento)
8. [Uso en el celular](#8-uso-en-el-celular)
9. [Mensajes frecuentes](#9-mensajes-frecuentes)

---

## 1. Acceso

| | Dirección |
|---|---|
| Aplicación | <https://jesuscardenas-jacv1.github.io/Proyecto-AquaChile/> |
| Portal de empleo (público) | <https://jesuscardenas-jacv1.github.io/Proyecto-AquaChile/trabaja-con-nosotros> |

Para entrar a la parte interna, abre la aplicación y escribe tu correo corporativo y tu contraseña.

![Inicio de sesión](capturas/03-login.png)

**Usuarios de demostración** (contraseña `AquaChile2026!` para todos):

| Rol | Usuario | Qué puede hacer |
|---|---|---|
| Analista de Reclutamiento | `analista@aquachile.cl` | Ofertas, postulaciones, candidatos y solicitudes |
| Psicóloga evaluadora | `evaluador@aquachile.cl` | Planner, entrevistas, evaluación e informe |
| Jefatura | `jefatura@aquachile.cl` | Ver dashboard y listados, sin modificar nada |
| Administrador | `admin@aquachile.cl` | Todo lo anterior y la administración de usuarios de prueba |

El menú de la izquierda muestra solo las opciones de tu rol. Abajo están tu perfil (foto y cambio de contraseña) y
**Cerrar sesión**. La campana de arriba muestra tus notificaciones (por ejemplo, una postulación nueva o una
solicitud asignada).

---

## 2. Postulante: portal «Trabaja con nosotros»

No necesita cuenta.

1. **Elige una oferta.** El portal lista las ofertas abiertas con su ubicación, modalidad y vacantes. Puedes filtrar
   por área.

   ![Portal de ofertas](capturas/01-portal-ofertas.png)

2. **Revisa la oferta.** Muestra la jornada, la modalidad, los cupos, el sueldo («A convenir» si no se informa), la
   descripción, las funciones principales, los requisitos y los beneficios.
3. **Postula.** Completa nombre, correo, teléfono y ciudad, indica si ya trabajas en AquaChile, adjunta tu CV (PDF o
   Word, hasta 5 MB) y acepta el uso de tus datos en este proceso y en otras ofertas. Pulsa **Enviar postulación**.

   ![Oferta y formulario de postulación](capturas/02-portal-oferta.png)

4. Al terminar verás la confirmación y, si el servidor tiene el correo activo, recibirás un correo. Si el CV no alcanzó a subirse, la pantalla ofrece
   **Reintentar envío del currículum**.

---

## 3. Analista de Reclutamiento

### 3.1 Dashboard

Indicadores del proceso: candidatos, solicitudes por estado, resultados de las evaluaciones, evaluaciones por
familia de cargo, por reclutador y por mes, y tiempo promedio de respuesta. Cada tarjeta lleva al listado filtrado.

![Dashboard](capturas/05-dashboard.png)

### 3.2 Ofertas

En **Ofertas** creas, editas, publicas, cierras y reabres los avisos del portal.

![Listado de ofertas](capturas/07-ofertas.png)

Para crear una: **Nueva oferta** → completa el formulario → **Guardar borrador** (solo pide el título) o
**Publicar oferta** (pide todos los campos con *).

- **Datos del aviso:** área, familia, jornada, cargo, ubicación, región, modalidad (presencial, híbrida o remota),
  cupos y sueldo bruto desde/hasta. Si no indicas sueldo, el portal muestra «A convenir».
- **Textos:** descripción, **funciones principales** (obligatorias para publicar), requisitos y beneficios, uno por
  línea. Los requisitos que empiezan con «Deseable:» pesan menos en el análisis del CV.
- **Descriptor de cargo:** es de uso interno y no se publica. Se guarda una vez por cargo: los cargos del catálogo ya
  traen uno.
- **Redactar con IA** (si el servidor tiene IA): propone título, descripción y requisitos desde el descriptor.
  Revísalo antes de publicar.

![Formulario de oferta](capturas/08-oferta-formulario.png)

### 3.3 Postulaciones

Es la bandeja de quienes postularon por el portal, con pestañas por estado (Recibida, En evaluación, Descartada),
búsqueda y filtro por oferta.

![Bandeja de postulaciones](capturas/06-postulaciones.png)

- **Al pinchar a un postulante** se abre su ficha con **Ver CV** (el currículum, sin salir de la página) y el
  **análisis del CV con IA**, si el servidor tiene IA.
- **Analizar CV con IA:** compara el CV con los requisitos del cargo y muestra el **% de cumplimiento**, la evidencia
  y las brechas. La IA solo sugiere: no recomienda contratar ni descartar.
- **Pasar a evaluación:** abre la solicitud ya completada con los datos del postulante, su CV y el descriptor.
- **Descartar:** saca a la persona del proceso.

### 3.4 Candidatos

Es el directorio de candidatos, con búsqueda. Para registrar a alguien que no postuló por el portal: **Nuevo
candidato** → nombre, correo, teléfono, cargo, familia y origen (interno o externo).

![Candidatos](capturas/09-candidatos.png)
![Nuevo candidato](capturas/10-nuevo-candidato.png)

### 3.5 Solicitudes de evaluación

**Nueva solicitud** asocia un candidato a una evaluación psicolaboral con:

- cargo, familia, fecha y ubicación;
- reclutador y psicóloga responsable;
- tipo de evaluación y observaciones.

**Completar con IA desde el CV** (si hay IA) llena los datos de contacto. Los adjuntos (CV, descriptor) se guardan en
la carpeta de la solicitud al crearla.

![Nueva solicitud](capturas/11-nueva-solicitud.png)

En **Solicitudes** se buscan y filtran por estado, fechas, cargo, candidato o psicóloga responsable.

![Solicitudes](capturas/12-solicitudes.png)

El **detalle** muestra:

- **Datos del candidato y de la solicitud:** con **Editar** se corrige el cargo, la ubicación, el CECO, etc.
- **Seguimiento:** estado, etapa del Planner y psicóloga responsable, que el analista asigna.
- **Carpeta de documentos:** CV, descriptor e informe. Se abren con un clic.
- **Evaluación:** el dictamen, sin las notas clínicas.

![Detalle de una solicitud](capturas/13-detalle-solicitud.png)

> El **estado** (Pendiente → En proceso → Finalizada) no se cambia a mano: avanza con las acciones de la psicóloga en
> su Planner y al registrar la evaluación.

---

## 4. Psicóloga evaluadora

### 4.1 Planner

Es el tablero con las etapas de cada solicitud asignada a ti o aún sin asignar: **Evaluación recibida → Entrevista
agendada → Entrevista realizada → Informe enviado**.

![Planner](capturas/14-planner.png)

| Acción | Qué hace | Estado de la solicitud |
|---|---|---|
| **Agendar** | Fecha, hora y modalidad (presencial, Google Meet o Teams). Con Meet se crea el evento con enlace | En proceso |
| **Abrir panel de entrevista** | Notas con guardado automático, transcripción en vivo (con consentimiento) y análisis del CV | — |
| **Realizada** | Marca la entrevista como hecha | En proceso |
| **Registrar informe** | Lleva a la evaluación | Finalizada al guardar |
| **Cerrar sin evaluación** | Con motivo (por ejemplo, desistió). Se puede reabrir | Finalizada |

### 4.2 Evaluación

Desde la solicitud, con la entrevista realizada, se registra:

- fecha;
- resultado: **Recomendado**, **Recomendado con observaciones** o **No recomendado**;
- observaciones (notas clínicas: solo tú y el administrador las ven);
- evaluación por competencias (opcional).

**Borrador con IA desde tus notas** propone el texto. El resultado lo eliges tú y las notas no se guardan.

![Registrar evaluación](capturas/15-evaluacion.png)

### 4.3 Informe

**Ver informe** abre el informe psicolaboral oficial, listo para **Imprimir / Guardar en PDF**. También queda como PDF
en la carpeta de la solicitud. El informe del analista y de la jefatura no incluye notas clínicas.

![Informe psicolaboral](capturas/16-informe.png)

En **Planner → Informes enviados** está el historial, con días hábiles de respuesta.

![Informes enviados](capturas/17-informes-enviados.png)

---

## 5. Jefatura (solo lectura)

Ve el dashboard, las ofertas, las postulaciones, los candidatos, las solicitudes, el Planner y los dictámenes.
No ve botones de crear, editar ni mover, y el servidor rechaza cualquier cambio. Nunca ve notas clínicas.

![Dashboard de jefatura](capturas/19-dashboard-jefatura.png)

---

## 6. Administrador académico

Tiene todo lo del analista y la psicóloga, más **Administración**:

- **Usuarios de prueba:** crear, editar, cambiar rol y eliminar. Siempre debe quedar al menos un administrador.
- **Uso de IA:** consumo y costo estimado por período.
- **Base de conocimiento de Marea:** perfiles leídos de los CV y la cola pendiente.
- **Configuración de IA:** indicaciones, modelo y esfuerzo de cada ayuda, con historial y botón para restablecer.
- **Restablecer datos de demostración:** vuelve a la semilla original.

![Administración](capturas/20-administracion.png)

---

## 7. Marea, el agente de reclutamiento

La barra flotante de arriba (o **Ctrl K**) abre a Marea. Le puedes escribir, por ejemplo:

- «agenda a Constanza Vera»;
- «candidatos de Puerto Montt con Excel»;
- «resumen de mis solicitudes».

Responde con tarjetas y botones. **Solo cambia algo cuando pulsas Confirmar.** Nunca muestra notas clínicas ni la
pauta de entrevista, y cada rol ve solo lo que le corresponde.

![Marea](capturas/18-marea.png)

---

## 8. Uso en el celular

La aplicación es responsive: el portal y las pantallas internas se adaptan al ancho de la pantalla, y en el celular
el menú se abre con el botón de la esquina.

<img src="capturas/04-portal-movil.png" alt="Portal en el celular" width="300">

---

## 9. Mensajes frecuentes

| Mensaje | Qué hacer |
|---|---|
| «Credenciales inválidas» | Revisa el correo y la contraseña (mayúsculas incluidas) |
| Vuelves a la pantalla de inicio de sesión sin querer | La sesión dura 8 horas: vuelve a iniciar sesión |
| «Acceso denegado» | Tu rol no puede hacer esa acción (por ejemplo, la jefatura no edita) |
| «Indica al menos una función principal del cargo» | Completa las funciones antes de publicar la oferta |
| «Primero marque la entrevista como realizada» | En el Planner, pulsa **Realizada** antes de registrar la evaluación |
| «La IA no está configurada en el servidor» | Las ayudas de IA no están activas en este servidor; el resto funciona igual |
| «Cargando datos del servidor…» por mucho rato | El servidor gratuito puede tardar en despertar: espera unos segundos y recarga |
