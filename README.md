# EVA Atlas — Atlas Anatómico 3D Interactivo

> *Dedicado a **Eva**, estudiante de medicina — proyecto educativo de código abierto con **6 sistemas anatómicos 3D** (521 estructuras interactivas).*

**EVA Atlas** combina la estética cálida de un atlas médico editorial con paneles translúcidos flotantes (*Cupertino Cálido / Atelier Anatómico*) optimizados para **móviles, tablets, laptops y PC**.

## Sistemas incluidos (521 estructuras)

| Sistema | Estructuras | Animación / Función especial | Licencia del modelo |
| --- | ---: | --- | --- |
| **Sistema Esquelético** | 242 | Respiración costal («asa de cubo» / «palanca de bomba») | CC BY-SA 2.1 JP |
| **Sistema Muscular** | 177 | Agrupado por 9 regiones (inervación y acción) | CC BY-SA 2.1 JP |
| **Corazón y Grandes Vasos** | 11 | Latido cardíaco bifásico animado (**72 lpm**) | CC BY 4.0 |
| **Sistema Vascular** | 52 | Arterias, venas y sistema porta diferenciados | CC BY-SA 2.1 JP |
| **Encéfalo y Ventrículos** | 19 | Botón **«Revelar interior»** (oculta corteza izquierda) | CC BY 4.0 |
| **Sistema Respiratorio** | 20 | Ventilación pulmonar animada + segmentación | CC BY-SA 2.1 JP |

## Características principales

- **Optimizado para móviles, tablets y PC:**
  - *Teléfonos:* hoja inferior estilo Cupertino (*peek* ~37 % / expandible ~80 %), buscador Spotlight transversal a los 6 sistemas y barra inferior deslizable táctil.
  - *Tablets:* paneles flotantes laterales desplegables y vista 3D amplia.
  - *Laptops y PC:* islas de vidrio esmerilado, atajos de teclado (`/`, `I`, `R`, `Esc`), modo inmersivo y sombreado de contacto horneado (`frames={1}`) para fluidez a 60 fps.
- **Modo invitado + progreso sincronizado:** explora y practica quizzes sin cuenta; inicia sesión con Google para guardar progreso (`Estudiando` / `Dominado`), favoritos, apuntes personales e historial de cuestionarios.
- **3 modos de Quiz por sistema:** *Identifica la pieza*, *Encuentra en 3D* y *Casos clínicos* (62 viñetas clínicas en total).

## Desarrollo local

```bash
bun install
bun run dev
bun run typecheck
bun run build
npm start
```

## Licencias y créditos

- **Código fuente:** licencia **MIT** (`LICENSE`).
- **Modelos 3D (`public/models/`):** derivados de **BodyParts3D / Anatomography** (DBCLS) y preparados para web por [OrganUI](https://github.com/organui). Consulta los archivos `*-ATTRIBUTION.md` y `lungs-LICENSE.txt` en `public/models/`.
