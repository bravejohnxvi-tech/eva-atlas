# EVA Atlas

Atlas anatómico humano 3D interactivo de código abierto en español, creado especialmente para **Eva** y estudiantes de 1.º y 2.º año de medicina.

**En vivo:** https://eva-atlas.cloud.run

## Contenido: 12 sistemas · 46 láminas 3D · 1.333 estructuras

- **Sistema Locomotor:** Esqueleto (242, respiración costal) · Músculos (177, contracción agonista/antagonista) · Articulaciones y ligamentos (197, tensión ligamentaria).
- **Sistema Cardiovascular:** Corazón (11, ciclo cardíaco de 72 lpm) · Vasos (52, onda de pulso arterial).
- **Sistema Nervioso:** Encéfalo y ventrículos (19, retracción suave de corteza izquierda) · Médula espinal y columna (63, impulso neural C1→S5) · Nervios periféricos (41, conducción plexual y ciática).
- **Sistema Respiratorio:** Nariz y senos paranasales (22, flujo aéreo) · Laringe (20, vibración glótica) · Pulmones (20, ventilación alveolar) · Diafragma (13, descenso inspiratorio en cúpula).
- **Sistema Digestivo:** Dientes (33, oclusión masticatoria) · Lengua (13, impulsión lingual) · Glándulas salivales (15, secreción ductal) · Faringe (20, deglución) · Esófago (17, peristalsis primaria) · Estómago y tronco celíaco (9, peristalsis) · Intestinos y tenias (11, peristalsis) · Hígado y vías biliares (7, flujo portal/biliar) · Vesícula biliar (15, vaciamiento biliar) · Páncreas y vasos (16, secreción/flujo).
- **Sistema Urinario:** Riñones y uréteres (6, filtración/peristalsis) · Vejiga y suelo pélvico (12, ciclo vesical).
- **Sistema Endocrino:** Hipófisis (19, pulsos hipotálamo-hipofisarios) · Glándula pineal (15, ritmo circadiano) · Tiroides y paratiroides (18, perfusión) · Glándulas suprarrenales (12, perfusión).
- **Sistema Linfático e Inmune:** Timo (13, maduración T) · Bazo (9, filtración) · Ganglio linfático (7, cápsula retráctil y tránsito B→T→médula) · Amígdalas (7, anillo de Waldeyer).
- **Sentidos Especiales y Piel:** Ojo y órbita (21, reflejo pupilar/acomodación) · Oído completo (16, onda sonora) · Piel 3D (13, termorregulación).
- **Sistema Reproductor:** Útero, anexos y ligamentos (27, perfusión) · Próstata y vía espermática (13, perfusión).
- **Histología y Célula:** Célula eucariota (15, organelos activos) · Lobulillo hepático (11, flujo sinusoidal) · Médula ósea (14, hematopoyesis) · Axón mielinizado (8) · Sinapsis química (7) · Unión neuromuscular (7) · Sarcómero (7).
- **Embriología y Materno-Fetal:** Placenta (7, intercambio fetomaterno) · Glándula mamaria (16, síntesis y eyección ductal).

En total: **167 casos clínicos** y **155 paradas guiadas**.

## Expansión 1 · Del nervio al movimiento

En el inicio, pulsa **Del nervio al movimiento** junto a **Todos**. La pestaña **Láminas 3D** permite explorar las 29 estructuras nuevas, con tres paradas guiadas y dos casos por lámina. En **Animaciones y Simulaciones** el mismo filtro reúne los ocho escenarios. También están en **Histología y Célula**.

| Lámina | Comparación | Qué comprobar en pausa |
| --- | --- | --- |
| Axón mielinizado | Conducción saltatoria y bloqueo por desmielinización | Al 76 %, compara los picos del nodo distal. La vaina translúcida indica dónde se pierde el aislamiento. |
| Sinapsis química | Transmisión excitadora y entrada reducida de Ca²⁺ | Al 61 %, relaciona la entrada previa de calcio con la amplitud del potencial excitador postsináptico (PEPS). |
| Unión neuromuscular | Activación de la placa y fallo de transmisión en miastenia | Al 63 %, contrasta el cambio local de voltaje de la placa con el potencial de la fibra a distancia. |
| Sarcómero | Acortamiento y contracción isométrica | Al 50 %, compara la distancia entre los discos Z. La banda A conserva su longitud en ambos casos. |

Los trazadores dorados indican despolarización, los turquesa representan Ca²⁺ y los violetas, neurotransmisor. Los destellos y cambios de tamaño indican actividad. La transmisión glutamatérgica de la segunda lámina y la colinérgica de la tercera ilustran **dos contactos distintos**. El recorrido enlaza conceptos y escalas de estudio.

Las cuatro geometrías son esquemas paramétricos originales de EVA Atlas. Se amplían las hendiduras, los canales y las capas de mielina. El sarcómero muestra una selección de filamentos con un movimiento coordinado de las cabezas para facilitar la lectura. La pérdida de conducción y el fallo de placa representan ejemplos particulares. Las magnitudes relativas y los tiempos están simplificados. Queda pendiente la revisión por un docente de histología o fisiología antes de usarlas en una evaluación formal.

### Reproducir los recursos de la expansión

Con Bun y Chromium instalados, desde la raíz del repositorio ejecuta

```bash
bun install --frozen-lockfile
bun run models:neuromuscular
bun run thumbnails axon sinapsis placa-motora sarcomero
bun run check:engine
```

El generador en `scripts/neuromuscular/` escribe cuatro GLB con `EXT_meshopt_compression` y una malla por estructura. El sarcómero incluye una deformación de las cabezas de miosina. El catálogo, las cámaras y los casos están en `src/data/histology/neuromuscular.ts`. Las curvas y los movimientos comparten funciones en `src/engine/neuromuscular.ts`. El progreso usa la región existente `histologia`.

## Características principales

- **Menú Principal (`HomeMenu`):** vista panorámica de los 12 sistemas y acceso directo a cualquiera de las 46 láminas 3D, con buscador global instantáneo sobre las 1.333 estructuras y filtros por sistema.
- **Selector agrupado dentro del visor:** cambio rápido entre láminas hermanas del mismo sistema o cualquiera de los 46 modelos sin salir del espacio 3D.
- **Simulaciones fisiológicas** con narración por fases, línea de tiempo, partículas 3D, telemetría y comparación de ritmos.
- **Identidad visual Cupertino Cálido:** *Atelier Marfil* (claro) y *Atelier Carbón* (oscuro), superficies translúcidas, modo inmersivo (`I`) y optimización real para teléfonos desde `360px`, tablets, laptops y PC.
- **Progreso opcional en la nube:** uso libre sin cuenta; con Google Sign-In guarda estructuras dominadas, favoritas, apuntes personales e historial de quizzes en Cloud Firestore.

## Animaciones y simulaciones

En **Animaciones y Simulaciones**, filtra por macro-sistema y elige una experiencia debajo de la captura del modelo. Desde una lámina abierta, pulsa **Simular**. El selector superior del reproductor ofrece primero las opciones de esa lámina y después el catálogo completo. Hay 100 combinaciones de lámina y simulación.

- Arrastra la línea de tiempo entre 0 y 100 % o elige una fase para detener la escena en ese punto. Las marcas indican los cambios de fase. Puedes girar el modelo en pausa.
- Pulsa **Reproducir** para continuar. Elige 0.25×, 0.5×, 1×, 1.5× o 2×. **Reiniciar** vuelve al inicio conservando la pausa o reproducción. Sin **Bucle**, el ciclo termina en el 100 %.
- La flecha hacia abajo pliega el reproductor en una barra de fase con pausa y velocidad. Toca la fase para recuperar los controles sin perder la posición.
- **Foco** destaca las estructuras de la fase. **Flujo** alterna los trazadores. El carmesí identifica sangre oxigenada y el azul sangre pobre en oxígeno. El aire es turquesa, los impulsos son dorados, el bolo es naranja, la bilis es verde, la orina es ámbar, la linfa es verde menta y las vesículas son violetas.
- El botón de trazado abre las **Curvas**, plegadas inicialmente por debajo de 768 px. En el corazón, compara el ECG con las presiones aórtica y ventricular izquierda a 72, 130 o 48 lpm. En pulmones y diafragma, compara cambio de volumen y flujo durante la ventilación tranquila y la inspiración forzada.

Las curvas, duraciones y deformaciones son esquemas docentes. La frecuencia cardíaca indicada corresponde a la reproducción a 1×. Procesos como la conducción nerviosa y el ritmo circadiano se muestran a escala temporal adaptada. Las rutas interpolan referencias anatómicas y, cuando solo hay una malla, pueden representar un vector local. Se ven a través del tejido para poder seguirlas. Los trazados de actividad relativa carecen de unidades clínicas. Estas visualizaciones no representan mediciones de pacientes ni sirven para diagnóstico.

### Organización del motor

| Archivo en `src/engine/` | Función |
| --- | --- |
| `simulations.ts` | Catálogo por `SystemId`, duración, fases normalizadas, narración y objetivos por rol o malla. |
| `playback.ts` | Reloj compartido por el visor y el reproductor. Solo el panel se suscribe a React para actualizar la fase. |
| `animationEngine.ts` | Evalúa las poses desde la transformación original y conserva los 22 modos base, `animRole` y `animOrder`. |
| `flowParticles.ts` | Interpola centros en coordenadas globales con `CatmullRomCurve3`. Todas las rutas de una escena comparten un `InstancedMesh`. |
| `telemetry.ts` | Genera las señales que dibuja el panel SVG de `Timeline.tsx` con el mismo tiempo normalizado que el modelo. |
| `model.ts` | Comparte la resolución de mallas, la normalización, la iluminación direccional y el tratamiento de capas de contexto. |

El visor, Three.js y la telemetría se cargan al entrar en la vista correspondiente. Durante una simulación en pausa, el lienzo se actualiza bajo demanda. El visor libera geometrías, materiales e instancias al cambiar de modelo o desmontarse.

## Miniaturas de los modelos

Las 46 imágenes de `public/thumbnails/<systemId>.webp` están versionadas y se copian a `dist/thumbnails/` durante la compilación. Express las sirve con caché inmutable de 30 días. Si cambias una captura en producción, actualiza su URL para invalidar copias antiguas.

Para regenerarlas, instala Chromium y ejecuta `bun run thumbnails` tras `bun install`. Los scripts usan `/usr/bin/chromium` por defecto. Puedes indicar otra ruta con `CHROMIUM_PATH`. Playwright Core es una dependencia de desarrollo.

El generador inicia Vite en localhost y usa Three.js y MeshoptDecoder para leer los GLB originales. Aplica `baseColorHex`, el primer preset de cámara y la luz de Atelier Marfil. Si la silueta toca un borde, aleja la cámara en la misma dirección. Reduce el render de 1280×960 a 480×360 y exporta WebP. Algunas capas de contexto son translúcidas y la vista mamaria aísla los lóbulos y conductos. Las capturas conservan las licencias y atribuciones de los modelos de origen.

## Desarrollo local

```bash
bun install
bun run dev
bun run typecheck
bun run build
```

## Verificación

`bun run check:engine` abre los GLB y comprueba los protagonistas de cada fase, los valores de las curvas, el reloj y las posiciones de las partículas al retroceder. Para probar el servidor compilado, ejecuta en una terminal

```bash
bun run build
node --check server.js
PORT=3210 bun run start
```

En otra terminal ejecuta `bun run check:browser`. El script prueba Chromium en 360×800 y 1280×800. Usa `ATLAS_URL` para cambiar el origen y `CAPTURES` para guardar capturas en un directorio externo al repositorio.

## Licencias

- **Código fuente:** MIT ([LICENSE](./LICENSE)).
- **Modelos originales de la expansión y sus miniaturas** · MIT, igual que el código.
- **Otros modelos 3D (`public/models/`):** licencias abiertas originales de BodyParts3D / OrganUI / HRA (`CC BY 4.0`, `CC BY-SA 2.1 Japan`, `CC BY-SA 4.0` y `CC0 1.0`).
