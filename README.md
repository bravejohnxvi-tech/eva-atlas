# EVA Atlas — Atlas Anatómico 3D Interactivo

> *Dedicado a **Eva**, estudiante de medicina — un proyecto educativo de código abierto pensado para acompañar los primeros años de anatomía.*

**EVA Atlas** es una aplicación web interactiva 3D de código abierto en español diseñada especialmente para estudiantes de **1.º y 2.º año de medicina**. Esta primera versión se enfoca en el **Sistema Esquelético** completo con **242 estructuras seleccionables** (huesos de cráneo, cara, columna vertebral, tórax, pelvis y miembros, además de discos intervertebrales y cartílagos costales) y está estructurada de forma modular para incorporar progresivamente nuevos sistemas (Muscular, Cardiovascular, Nervioso y Órganos).

---

## Características principales

- **Visor 3D real en el navegador:** modelo anatómico completo de 242 estructuras optimizado con compresión Meshopt (`2.2 MB`, decodificación local sin CDNs externos).
- **Fichas académicas de 1.º y 2.º año (en español + Terminologia Anatomica TA2):** descripción anatómica, clasificación (axial/apendicular y tipo óseo), accidentes óseos clave, articulaciones navegables en 1 clic (con resaltado simultáneo en el 3D), inserciones musculares y correlación clínica.
- **Herramientas de estudio avanzadas:**
  - Modos de visualización: **Normal**, **Rayos X**, **Aislar** y **Resaltado de Articulaciones**.
  - **Vista explosionada** (0–100 %) para explorar estructuras profundas como esfenoides, etmoides, vómer, carpo y tarso.
  - **Planos anatómicos de corte en tiempo real:** sagital (X), coronal (Z) y transversal (Y) con inversión de dirección y deslizador.
  - **Animación fisiológica de respiración costal** (expansión en «asa de cubo» y elevación esternal).
  - **9 vistas de cámara predefinidas** y **Recorrido guiado** de 5 paradas.
  - **Buscador instantáneo** (`/` o `Ctrl+K`) por nombre en español, latín TA2, sinónimos clásicos (*cúbito/ulna*, *peroné/fíbula*, *rótula/patela*, *omóplato/escápula*) y accidentes óseos.
- **3 modos de autoevaluación (Quiz):**
  1. **Encuentra en 3D:** haz clic directamente en la estructura solicitada.
  2. **Identifica la pieza:** opción múltiple sobre la pieza iluminada en pantalla.
  3. **Casos clínicos:** viñetas de fracturas, lesiones nerviosas y reparos anatómicos de alto rendimiento.
- **Modo invitado + progreso sincronizado:** explora el atlas completo y practica los cuestionarios sin necesidad de iniciar sesión. Inicia sesión con Google cuando quieras guardar tu progreso (`Estudiando` / `Dominado`), favoritos, apuntes personales por hueso e historial de quizzes.
- **Tema claro y oscuro** y diseño adaptable a escritorio y móvil.

---

## Arquitectura del proyecto

```text
├── public/models/
│   ├── skeleton.glb          # Modelo 3D Meshopt (242 estructuras, CC BY-SA 2.1 JP)
│   ├── manifest.json         # Metadatos y códigos FMA originales
│   └── ATTRIBUTION.md        # Atribución y procedencia del dataset
├── src/
│   ├── components/           # Visor 3D, árbol anatómico, fichas, quiz, toolbar y modales
│   ├── context/              # Contexto de autenticación y progreso en la nube
│   ├── data/
│   │   ├── systems.ts        # Registro modular de sistemas (Esquelético activo)
│   │   └── skeletal/         # Tipos, fichas de 242 estructuras y viñetas clínicas
│   ├── lib/                  # Cliente y manejo estructurado de errores
│   ├── App.tsx
│   └── main.tsx
├── server.js                 # Servidor Express estático con compresión y MIME GLB
├── firebase-blueprint.json   # Esquema de colecciones de datos
└── firestore.rules           # Reglas de seguridad auditadas
```

### Cómo agregar el próximo sistema (ej. Muscular)
1. Colocar el archivo `.glb` optimizado en `public/models/`.
2. Registrar el módulo en `src/data/systems.ts`.
3. Crear `src/data/muscular/` siguiendo la misma estructura de `src/data/skeletal/`.

---

## Desarrollo local

```bash
# Instalar dependencias (con Bun o npm)
bun install

# Servidor de desarrollo
bun run dev

# Verificar tipos y compilar producción
bun run typecheck
bun run build

# Ejecutar el servidor de producción local
npm start
```

> Nota: si deseas probar el guardado con cuenta en tu propia instancia, configura tu proyecto web en `firebase-applet-config.json` y despliega `firestore.rules`.

---

## Licencias y créditos

- **Código fuente original de EVA Atlas:** licencia **MIT** (`LICENSE`).
- **Modelo 3D (`public/models/skeleton.glb`):** derivado de **BodyParts3D 3.0**, © The Database Center for Life Science (DBCLS), bajo licencia **[CC BY-SA 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en)**, preparado y comprimido para web por el proyecto open-source [organui/skeleton-3d](https://github.com/organui/skeleton-3d). Consulta [`public/models/ATTRIBUTION.md`](public/models/ATTRIBUTION.md) para ver los detalles completos y el DOI original.
- *Aviso educativo:* EVA Atlas es una herramienta didáctica de apoyo al estudio. No sustituye bibliografía anatómica oficial (Latarjet, Moore, Rouvière, Netter) ni tiene fines clínicos o diagnósticos.
