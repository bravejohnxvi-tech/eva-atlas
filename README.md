# EVA Atlas

Atlas anatómico humano 3D interactivo de código abierto en español, creado especialmente para **Eva** y estudiantes de 1.º y 2.º año de medicina.

**En vivo:** https://eva-atlas.cloud.run

## Contenido: 12 sistemas · 42 láminas 3D · 1.304 estructuras

- **Sistema Locomotor:** Esqueleto (242, respiración costal) · Músculos (177, contracción agonista/antagonista) · Articulaciones y ligamentos (197, tensión ligamentaria).
- **Sistema Cardiovascular:** Corazón (11, ciclo bifásico 72 lpm) · Vasos (52, onda de pulso arterial).
- **Sistema Nervioso:** Encéfalo y ventrículos (19, retracción suave de corteza izquierda) · Médula espinal y columna (63, impulso neural C1→S5) · Nervios periféricos (41, conducción plexual y ciática).
- **Sistema Respiratorio:** Nariz y senos paranasales (22, flujo aéreo) · Laringe (20, vibración glótica) · Pulmones (20, ventilación alveolar) · Diafragma (13, descenso inspiratorio en cúpula).
- **Sistema Digestivo:** Dientes (33, oclusión masticatoria) · Lengua (13, impulsión lingual) · Glándulas salivales (15, secreción ductal) · Faringe (20, deglución) · Esófago (17, peristalsis primaria) · Estómago y tronco celíaco (9, peristalsis) · Intestinos y tenias (11, peristalsis) · Hígado y vías biliares (7, flujo portal/biliar) · Vesícula biliar (15, vaciamiento biliar) · Páncreas y vasos (16, secreción/flujo).
- **Sistema Urinario:** Riñones y uréteres (6, filtración/peristalsis) · Vejiga y suelo pélvico (12, ciclo vesical).
- **Sistema Endocrino:** Hipófisis (19, pulsos hipotálamo-hipofisarios) · Glándula pineal (15, ritmo circadiano) · Tiroides y paratiroides (18, perfusión) · Glándulas suprarrenales (12, perfusión).
- **Sistema Linfático e Inmune:** Timo (13, maduración T) · Bazo (9, filtración) · Ganglio linfático (7, cápsula retráctil y tránsito B→T→médula) · Amígdalas (7, anillo de Waldeyer).
- **Sentidos Especiales y Piel:** Ojo y órbita (21, reflejo pupilar/acomodación) · Oído completo (16, onda sonora) · Piel 3D (13, termorregulación).
- **Sistema Reproductor:** Útero, anexos y ligamentos (27, perfusión) · Próstata y vía espermática (13, perfusión).
- **Histología y Célula:** Célula eucariota (15, organelos activos) · Lobulillo hepático (11, flujo sinusoidal) · Médula ósea (14, hematopoyesis).
- **Embriología y Materno-Fetal:** Placenta (7, intercambio fetomaterno) · Glándula mamaria (16, síntesis y eyección ductal).

En total: **159 casos clínicos** y **143 paradas guiadas**.

## Características principales

- **Menú Principal (`HomeMenu`):** vista panorámica de los 12 sistemas y acceso directo a cualquiera de las 42 láminas 3D, con buscador global instantáneo sobre las 1.304 estructuras y filtros por sistema.
- **Selector agrupado dentro del visor:** cambio rápido entre láminas hermanas del mismo sistema o cualquiera de los 42 modelos sin salir del espacio 3D.
- **Animaciones fisiológicas mejoradas:** 22 modos con escalado anclado al centroide de cada órgano, retracción suave con opacidad, indicador de fase en vivo y control de velocidad (`0.5× / 1× / 1.5×`).
- **Identidad visual Cupertino Cálido:** *Atelier Marfil* (claro) y *Atelier Carbón* (oscuro), superficies translúcidas, modo inmersivo (`I`) y optimización real para teléfonos desde `360px`, tablets, laptops y PC.
- **Progreso opcional en la nube:** uso libre sin cuenta; con Google Sign-In guarda estructuras dominadas, favoritas, apuntes personales e historial de quizzes en Cloud Firestore.

## Desarrollo local

```bash
bun install
bun run dev
bun run typecheck
bun run build
```

## Licencias

- **Código fuente:** MIT ([LICENSE](./LICENSE)).
- **Modelos 3D (`public/models/`):** licencias abiertas originales de BodyParts3D / OrganUI / HRA (`CC BY 4.0`, `CC BY-SA 2.1 Japan`, `CC BY-SA 4.0` y `CC0 1.0`).
