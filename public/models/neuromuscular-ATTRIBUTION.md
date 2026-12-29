# Del nervio al movimiento

EVA Atlas · Modelos originales bajo licencia MIT. Se aplica también a las cuatro miniaturas renderizadas a partir de estos archivos.

| Archivo | Representación | Mallas seleccionables |
| --- | --- | --- |
| `axon.glb` | Fibra periférica mielinizada con tres nodos | 8 |
| `sinapsis.glb` | Corte de botón presináptico y espina dendrítica | 7 |
| `placa-motora.glb` | Terminaciones motoras y fibra muscular en detalle | 7 |
| `sarcomero.glb` | Filamentos y discos Z de una unidad contráctil | 7 |

Las geometrías se construyen con Three.js en `scripts/neuromuscular/generate.ts` y se comprimen con Meshopt en `scripts/neuromuscular/glb.ts`. Las posiciones, dimensiones y cantidades se han simplificado para el estudio. Estas representaciones carecen de escala métrica y de datos de pacientes.

La licencia de estos cuatro modelos es independiente de las licencias de los demás conjuntos anatómicos del atlas.
