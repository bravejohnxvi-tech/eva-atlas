# EVA Atlas

Atlas anatómico humano 3D interactivo de código abierto en español, creado especialmente para **Eva** y estudiantes de 1.º y 2.º año de medicina.

**En vivo:** https://eva-atlas.cloud.run

## Contenido: 10 sistemas · 24 láminas 3D · 823 estructuras

- **Sistema Locomotor:** Esqueleto (242, animación de respiración) · Músculos (177, contracción agonista/antagonista).
- **Sistema Cardiovascular:** Corazón (11, ciclo bifásico 72 lpm) · Vasos (52, onda de pulso arterial).
- **Sistema Nervioso:** Encéfalo y ventrículos (19, retracción suave de corteza izquierda) · Médula espinal y columna (63, impulso neural C1→S5).
- **Sistema Respiratorio:** Nariz y senos paranasales (22, flujo aéreo) · Laringe (20, vibración glótica) · Pulmones (20, ventilación alveolar).
- **Sistema Digestivo:** Estómago y tronco celíaco (9, peristalsis) · Intestinos y tenias (11, peristalsis) · Hígado y vías biliares (7, flujo portal/biliar) · Páncreas y vasos (16, secreción/flujo).
- **Sistema Urinario:** Riñones y uréteres (6, filtración/peristalsis) · Vejiga y suelo pélvico (12, ciclo vesical).
- **Sistema Endocrino:** Tiroides y paratiroides (18, perfusión) · Glándulas suprarrenales (12, perfusión).
- **Sistema Linfático e Inmune:** Bazo (9, filtración) · Ganglio linfático (7, cápsula retráctil y tránsito B→T→médula).
- **Sentidos Especiales y Piel:** Ojo y órbita (21, reflejo pupilar/acomodación) · Oído completo (16, onda sonora) · Piel 3D (13, termorregulación).
- **Sistema Reproductor:** Útero, anexos y ligamentos (27, perfusión) · Próstata y vía espermática (13, perfusión).

En total: **116 casos clínicos** y **92 paradas guiadas**.

## Características principales

- **Menú Principal (`HomeMenu`):** vista panorámica de los 10 sistemas y acceso directo a cualquiera de las 24 láminas 3D, con buscador global instantáneo sobre las 823 estructuras y filtros por sistema.
- **Selector agrupado dentro del visor:** cambio rápido entre láminas hermanas del mismo sistema o cualquiera de los 24 modelos sin salir del espacio 3D.
- **Animaciones fisiológicas mejoradas:** 19 modos con escalado anclado al centroide de cada órgano, retracción suave con opacidad, indicador de fase en vivo y control de velocidad (`0.5× / 1× / 1.5×`).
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
