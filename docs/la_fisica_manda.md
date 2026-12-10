# La física manda. Auditoría de ciencia y versión 0.2, 11 de noviembre de 2026

## 1. Auditoría. ¿Sigue ahí el sentido científico?

Se ha repasado el jugable contra las dos bases de datos de la Pista B (`docs/ciencia/entidades.md` y `docs/ciencia/fenomenos.md`) y contra `docs/02b_ciencia.md`. Casi todo aguantaba. Tres cosas no, y las tres estaban ya avisadas en esos documentos.

| Qué enseñaba el juego | Qué dice la física | Veredicto | Qué se ha hecho |
|---|---|---|---|
| W era un arma que hace daño a todos | La débil casi nunca actúa y cuando actúa no rompe, cambia la identidad (02b, apartado b) | Falso | W ya no hace daño. Transforma (D099) |
| Los monstruos soltaban quarks sueltos por el suelo | Los quarks nunca andan sueltos. Fenomenos.md lo marcaba como licencia | Falso | Los quarks salen atados por cuerdas de gluones y se vuelven a cerrar (D100) |
| Un pión moría y no dejaba nada. Los neutrinos nacían del choque como uno más | El pión deja un muon y un neutrino. El muon deja un electrón y dos neutrinos. El neutrón libre deja protón, electrón y neutrino | Incompleto | Desintegraciones con hijos reales y muon nuevo (D101, D102) |
| Fotón rápido, Gluon de corto alcance, W lento y breve | Fotón sin masa, fuerte confinada, W pesadísimo | Bien | Nada |
| Ceros de la tabla. Fotón no toca al neutrino, Gluon no toca a leptones | Carga y color | Exacto | Nada |
| Fotón hace un quinto al neutrón | El neutrón es neutro pero es un imán diminuto hecho de cargas | Simplificado | Nada |
| El neutrón no brilla, protón y chispa llevan cresta amarilla | Carga neta | Exacto | El muon también lleva cresta |
| Protón con tres quarks dentro, pión con quark y anillo de antiquark | Composición | Exacto | El pión roto deja ahora color y anticolor |
| Rayos rosas que salen del choque | Chorros de hadrones | Simplificado | Desde D095 avanzan desde el vértice |
| Haz visible azul | Un haz en vacío no se ve | Licencia | Se mantiene y queda anotada |
| De un choque salían chispa y protón a partes iguales | Salen sobre todo piones, kaones y protones | Simplificado | Desde la oleada 2 el pión es lo más frecuente. Kaones no hay todavía |

Lo que sigue siendo licencia y hay que saberlo. Un W real vive 3 × 10⁻²⁵ s y no vuela 15 m. El arma elige sola el signo del W que hace falta para cada blanco. En la realidad las cuerdas no se vuelven a cerrar en el mismo hadrón, se rompen y crean hadrones nuevos. Aquí los quarks se separan un instante para que la cuerda se vea. Las vidas medias respetan el orden real y no la escala. Los nombres de las mejoras son piezas y magnitudes reales pero el efecto de Criostato, Calorímetro y Vida media es de juego.

## 2. Lo que hay nuevo

**W transforma.** Cada partícula pasa a su pareja. Neutrino a chispa (electrón), chispa a neutrino, protón a neutrón, neutrón a protón, muon a neutrino. El pión cargado pasa a pión neutro, que ya son dos fotones opuestos y dañan lo que tenga carga en su línea. El neutrino ya no se mata con W. Se convierte en chispa y se remata con Fotón. Dos fuerzas para un monstruo.

**Confinamiento.** Un hadrón roto deja sus quarks atados por cuerdas verdes que vibran. El barión deja rojo, verde y azul. El pión deja un color y su anticolor, pintado como anillo del color complementario. Si tocas el grupo, las cuerdas tiran de todos hacia ti. Si no, las cuerdas se encogen y el monstruo se vuelve a cerrar con el 40 % de la vida. Matar con la fuerza que hace doble da más tiempo.

**Desintegraciones.** Lo inestable lleva un reloj violeta que se vacía. Pión, 8 s. Muon, 16 s. Neutrón, 40 s. Al agotarse deja a sus hijos reales. El reloj del muon casi se para mientras embiste, que es la dilatación del tiempo. El neutrino no se desintegra. A los 24 s se va por la pared, porque nada lo retiene, y ese dato se pierde.

**Ariete muon.** El primo pesado de la chispa. Mismo cuerpo y mismo ojo, coraza gris de masa, cresta de carga. Embiste en línea recta y avisa con un pasillo amarillo. Fotón le hace uno y medio, Gluon nada.

**Lo que sale del choque.** Oleada 1, chispa y protón. Oleada 2, piones. Oleada 3, un W que no se llega a ver y se deshace en chispa y neutrino. Oleada 4, neutrones. Oleada 5, W que se deshace en muon y neutrino.

**La meta es un descubrimiento.** Cada leptón destruido y cada grupo de quarks capturado es un suceso. La significancia crece con la raíz del número de sucesos, como en un experimento. A 3 sigma hay indicio. A 5 sigma hay descubrimiento y se gana. El marcador es un histograma de verdad, con su fondo que cae y un pico que va asomando.

**Fin de oleada.** La máquina descarga el haz y hay 6 s sin choques nuevos. El físico recupera 15 de vida y caen tres piezas de la máquina. Caminas hasta una y las otras se apagan. No hay menú ni cartas, como pedía la conclusión 2 de `02a_diseno.md`. El color dice a qué fuerza se engancha.

| Pieza | Familia | Efecto |
|---|---|---|
| Luminosidad | Fotón | Dispara un 30 % más rápido |
| Rayo gamma | Fotón | Pega un 35 % más |
| Compton | Fotón | El fotón rebota a otro blanco con carga, con menos energía |
| Cuerda tensa | Gluon | El látigo llega un 30 % más lejos |
| Acoplo fuerte | Gluon | Pega un 35 % más |
| Trampa de color | Gluon | Los quarks tardan más en cerrarse y se capturan de más lejos |
| Sección eficaz | W | El estallido abarca un 40 % más |
| Par de W | W | Dispara un 40 % más rápido |
| Vida media | W | Lo transformado tarda el doble en reaccionar |
| Blindaje de plomo | Físico | 25 % menos de daño |
| Criostato | Físico | El dash se recarga un 30 % antes |
| Calorímetro | Físico | Cada suceso devuelve un punto de vida |

**Pausa y sonido.** Esc pausa y M apaga el sonido. En táctil hay un botón de pausa junto a la vida. Ocho sonidos nuevos, medidos igual que los demás.

## 3. Lo que dicen las partidas automáticas

48 partidas por estilo, tope de 15 minutos. Un bot no es una persona.

| Estilo | Gana | Tarda en ganar | Dura (mediana) | Sigma (mediana) | Lo que más le daña |
|---|---|---|---|---|---|
| Quieto | 0 % | | 21 s | 0 | protón |
| Camina al azar, dispara bien, no esquiva | 0 % | | 1 min 51 s | 1,4 | haces 51 % |
| Solo Gluon | 0 % | | 1 min 46 s | 1,0 | chispa 65 % |
| Solo Fotón | 17 % | 13 min | 3 min 24 s | 2,1 | neutrino 46 % |
| Juega bien pero sin W | 27 % | 9 min 48 s | 3 min 49 s | 2,6 | neutrino 65 % |
| Juega bien pero sin piezas | 0 % | | 3 min 49 s | 2,9 | chispa 36 % |
| Juega bien | 58 % | 7 min 30 s | 7 min 4 s | 5,0 | haces 32 %, chispa 30 % |

1. **Las tres fuerzas trabajan.** El que juega bien hace 292 bajas con Fotón, 173 con Gluon y 164 transformaciones con W. Antes el Gluon hacía seis de cada diez.
2. **Sin W casi no se gana.** Solo una de cada cuatro. Los neutrinos hacen el 65 % del daño y 68 se van por la pared sin dejar dato.
3. **Las piezas importan.** Sin ellas el mismo bot no gana nunca.
4. **La partida dura lo que tenía que durar.** Siete minutos y medio para ganar, dentro de los siete a diez que fijó la Fase 2.
5. **En pantalla hay 7 monstruos de media y 17 de máximo.**
6. **Lo que no aprieta todavía.** El bot que no va a por los quarks gana casi igual, porque mata con el látigo y los recoge al pasar. La captura solo pesa para quien mata de lejos. Y las desintegraciones casi no se ven si se juega bien, porque un pión dura poco vivo.
7. **El principiante sigue muriendo pronto.** Dos minutos y 1,4 sigma. Los haces le hacen la mitad del daño.

## 4. Lo que no se ha podido comprobar

No oigo los sonidos. No hay medida en un móvil de verdad. Nadie ha jugado una partida entera a mano. El equilibrio sale de bots.

## 5. Fuentes nuevas

- [CERN. Por qué se habla de cinco sigma](https://home.cern/resources/faqs/five-sigma)
- [CERN Bulletin. Cómo se hace un descubrimiento](https://cds.cern.ch/journal/CERNBulletin/2011/21/News%20Articles/1352092?ln=en)
- [ATLAS. Qué pasa cuando falta energía](https://atlas-public.web.cern.ch/updates/blog/what-happens-when-energy-goes-missing)
- [LHCb. Producción de partículas cargadas en choques de protones a 13 TeV](https://arxiv.org/pdf/2107.10090v2)

Las demás afirmaciones salen de las fichas ya enlazadas en `docs/ciencia/`.

## 6. Siguientes pasos

1. Que juegue Michael. Sonido, mandos, fotogramas por segundo en el móvil y si la partida engancha.
2. Que el principiante llegue más lejos. Los haces son su muro.
3. Dar más mordida a la captura para quien juega de cerca y hacer que las desintegraciones se vean en una partida buena.
4. Rarezas en las piezas y evoluciones, que están en el diseño y aún no en el juego.
5. El campo magnético de arena, primera de la lista de oportunidades de 02b. Los cargados giran y los neutros van rectos.
6. Un jefe a 5 sigma en vez de una pantalla. El bosón de Higgs tiene ficha y es una ondulación del suelo.
