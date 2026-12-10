// El bestiario largo. Todo lo que cuenta cada ficha, más allá de la tabla de datos, y cómo se lee en pantalla.
// Cada ficha tiene cuatro pestañas de texto: SALA (qué hace en el juego), ROMPER (qué fuerza le duele y por qué), REAL (qué es de verdad,
// cómo se descubrió, dónde está y cómo se ve en un detector) y RIGOR (qué es real y qué simplifica el juego).

// Una sección es [título, nivel, párrafos...]. Nivel 0 es el de la pestaña. Un título que empieza por * lleva la chapa PASA EN EL JUEGO.
'use strict';
const BESTIARIO = {
  chispa: {
    sala: [
      ['Qué es en la sala', 0, 'La chispa es un electrón. Pequeña, rápida y nerviosa. Se mueve a saltitos y nunca se queda quieta.',
        'No le gusta tenerte cerca. Si te acercas a menos de unos seis metros, se aparta. Si te alejas más de diez, vuelve. Mientras tanto se desliza de lado, siempre de cara a ti.',
        'Sale de casi todos los choques. Cuando llega sola la acompaña una flecha de energía que falta. Esa flecha es su antineutrino, que nadie ve.'],
      ['Cómo ataca', 0, 'Dispara desde lejos, entre cuatro y quince metros. Primero se le enciende la cresta. Esa luz es la señal.',
        'Al poco clava el aviso en el suelo. Una raya roja va desde ella hasta un aro rojo justo donde estás. El rayo ya no te sigue. Cae en el aro unas seis décimas de segundo después.',
        'Quita 12 de vida si estás a menos de un metro del aro o si te quedas en la raya. Nunca disparan más de dos chispas a la vez.'],
      ['Cómo esquivarla', 0, 'Cuando veas el aro, da un paso de lado. No hace falta la esquiva. Basta con salir del círculo y de la raya.',
        'Si la buena fuerza le da mientras carga, el ataque se corta. Con la chispa la buena es el Fotón.'],
    ],
    rompe: [
      ['Qué le duele', 0, 'El Fotón le hace el doble. Además la empuja más que a nadie, porque no pesa casi nada.', 'El Gluon no le hace nada. El látigo la atraviesa y la sala te dice que no le afecta.'],
      ['Por qué', 0, 'El Fotón es la fuerza electromagnética y solo toca lo que tiene carga. La chispa tiene carga y es lo más ligero que existe con carga.',
        'El Gluon es la fuerza fuerte. Solo agarra quarks, y un electrón no tiene ninguno dentro. Es elemental. No está hecho de nada más pequeño.'],
      ['*La W', 0, 'A una chispa sola la W no le hace nada. Con un gólem protón a menos de cuatro metros, la W los junta. El electrón entra en el protón y salen un gólem neutrón y un neutrino que se va por la pared. Se llama captura electrónica.'],
      ['Qué deja', 0, 'Nada dentro. Al romperse, el detector la apunta y ya está. Si salió con su flecha de energía que falta y la rompes en menos de tres segundos, suma tres sucesos en vez de uno.',
        'Si toca a una antichispa, las dos desaparecen en un destello de dos fotones.'],
    ],
    real: [
      ['Qué es', 2, 'Un electrón. Una de las partículas elementales. Es un leptón, de la misma familia que el muon y el tauón.',
        'Carga menos uno. Espín un medio. Pesa 0,511 MeV, unas 1836 veces menos que un protón.',
        'Es estable. Si algún día se deshace, los experimentos dicen que tarda más de 10 elevado a 28 años. Muchísimo más que la edad del universo.'],
      ['Dónde está', 3, 'En todas partes. Cada átomo lleva electrones alrededor de su núcleo. Son los que se comparten en los enlaces, así que toda la química es cosa suya.',
        'La corriente de un cable es un río de electrones. Los metales conducen porque sus electrones de fuera van sueltos.'],
      ['Cómo se descubrió', 3, 'En 1897 J. J. Thomson estudió los rayos catódicos, el brillo que sale de un electrodo dentro de un tubo de vidrio casi vacío. Vio que esos rayos se doblaban con campos eléctricos y magnéticos y que eran partículas mucho más ligeras que cualquier átomo.',
        'Fue la primera partícula más pequeña que un átomo. Thomson ganó el Nobel en 1906.'],
      ['Cómo se ve en un detector', 3, 'En el LHC un electrón deja una traza curva en el detector de silicio, porque el imán dobla todo lo que tiene carga. Luego se para en el calorímetro electromagnético y suelta allí toda su energía en una lluvia corta.',
        'Traza y lluvia juntas dicen electrón. Una lluvia sin traza sería un fotón.'],
    ],
    rigor: [
      ['Las masas', 0, 'Las masas van en MeV, como se hace en física de partículas. En rigor son MeV divididos por la velocidad de la luz al cuadrado.'],
      ['Qué es real', 0, 'Su carga, su masa comparada con la del resto y qué fuerzas siente. Que el Gluon no le haga nada es física. Que el Fotón la empuje lejos tiene sentido, porque es lo más ligero con carga.'],
      ['Qué simplifica el juego', 0, 'Un electrón no lanza rayos, no salta y no huye de nadie. Aquí tiene cuerpo para que se pueda ver y dar.',
        'El doble del Fotón es equilibrio de juego. Solo el cero del Gluon es física.',
        'La captura electrónica de verdad pasa dentro de núcleos o en estrellas que se hunden. Un protón y un electrón sueltos y lentos no llegan, porque el neutrón pesa más que los dos juntos.'],
    ],
  },
  proton: {
    sala: [
      ['Qué es en la sala', 0, 'El gólem protón es grande, lento y cabezota. Camina derecho hacia ti y se planta a unos dos metros y medio.',
        'Es de lo primero que sale de los choques. Tiene sentido. Los haces de la máquina son de protones.'],
      ['Cómo ataca', 0, 'Golpea el suelo. Cuando estás a unos tres metros empieza a cargar. Tiembla y aparece un aro amarillo a su alrededor, de unos tres metros y medio. Dentro del aro un disco se va llenando.',
        'Cuando el disco toca el borde, pega. Tarda algo más de medio segundo. Si sigues dentro, quita 22.'],
      ['Cómo esquivarlo', 0, 'Sal del aro antes de que se llene. Una esquiva hacia atrás basta.',
        'También puedes cortarle el golpe. Si le das con el Gluon mientras carga, el ataque se corta.'],
    ],
    rompe: [
      ['Qué le duele', 0, 'El Gluon le hace el doble. El Fotón apenas le hace mella, menos de la mitad, y el golpe rebota con una flecha que te señala el Gluon.'],
      ['Por qué', 0, 'Un protón son tres quarks atados por la fuerza fuerte. El Gluon es esa fuerza. Tira de las cuerdas que los sujetan.',
        'Tiene carga, así que el Fotón también lo toca. El juego lo deja flojo para que aprendas a cambiar de arma.'],
      ['*La W', 0, 'Solo no cambia. Con una chispa a menos de cuatro metros, la W hace la captura electrónica. Protón y electrón se vuelven un gólem neutrón y un neutrino que se escapa.'],
      ['*Qué deja', 0, 'No deja quarks sueltos. Quedan tres, rojo, verde y azul, atados por cuerdas de gluones. Pasa por encima para medirlos.',
        'Tienes unos seis segundos y medio, o nueve si lo rompiste con el Gluon. Si se acaba el tiempo la cuerda se estira, se rompe y de ella sale un pión débil. Si lo rematas con el Látigo, el gancho se trae los quarks al momento.'],
    ],
    real: [
      ['Qué es', 2, 'Un protón. Un barión, que es un hadrón de tres quarks. Dos quarks arriba y uno abajo.',
        'Carga más uno. Espín un medio. Pesa 938,27 MeV. El MeV, megaelectronvoltio, es la unidad con que se pesan las partículas. Su radio mide unos 0,84 femtómetros, menos de una billonésima de milímetro.',
        'Es estable. Nadie ha visto nunca uno deshacerse. Si lo hace, tarda muchísimo más que la edad del universo.'],
      ['De dónde sale su masa', 2, 'Sus tres quarks juntos pesan unos 9 MeV. Es el uno por ciento del protón. El resto es energía de los gluones y del movimiento de los quarks. Casi toda la masa de tu cuerpo sale de ahí.'],
      ['Dónde está', 3, 'En el núcleo de cada átomo. Cuántos protones tiene dice qué elemento es. Uno es hidrógeno, seis es carbono y ochenta y dos es plomo.',
        'Los protones del CERN salen de una botella de hidrógeno. Desde 2020 se aceleran como iones negativos, un átomo con un electrón de más, en el acelerador Linac4. Al entrar en el siguiente anillo una lámina finísima les quita los dos electrones y queda el protón solo.'],
      ['Cómo se descubrió', 3, 'En 1919 Ernest Rutherford disparó partículas alfa contra nitrógeno y vio salir núcleos de hidrógeno. Eran protones arrancados de otro núcleo.',
        'Que dentro hay quarks se vio en Stanford a finales de los sesenta. Electrones muy rápidos rebotaban contra puntos duros dentro del protón. Friedman, Kendall y Taylor ganaron el Nobel en 1990.'],
      ['Cómo se ve en un detector', 3, 'Deja una traza con carga y se para en el calorímetro de hadrones, la capa gruesa de fuera.',
        'En un choque del LHC no chocan los protones enteros. Chocan sus quarks y gluones, cada uno con una parte de la energía.'],
      ['Curiosidad', 3, 'En 2010 midieron su radio con hidrógeno muónico, un átomo con un muon en vez de un electrón. Salió un 4 % más pequeño de lo esperado. Durante años se habló del enigma del radio del protón.'],
    ],
    rigor: [
      ['Qué es real', 0, 'Los tres quarks atados. Que el Gluon sea lo suyo. Que al estirar la cuerda salga un pión, que es como nacen los hadrones en un choque. Que la W junte protón y electrón en un neutrón y un neutrino.'],
      ['Qué simplifica el juego', 0, 'Los quarks no se pueden sacar sueltos, ni un instante. Aquí quedan atados unos segundos para que los midas.',
        'Un protón no camina ni golpea el suelo. Y la captura de un electrón suelto necesita más energía de la que hay en la sala.'],
    ],
  },
  neutrino: {
    sala: [
      ['Qué es en la sala', 0, 'El fantasma es un neutrino. Flota medio transparente y va hacia ti sin prisa, a unos dos metros por segundo.',
        'Nace cuando de un choque sale un bosón W, que no se ve. El W se deshace en una chispa o un muon y en este fantasma. Por eso llegan juntos.',
        'Si lo dejas, a los veinticuatro segundos se va por la pared. Nada lo retiene. Deja una flecha de energía que falta.'],
      ['Cómo ataca', 0, 'No ataca de verdad. Cuando está a metro y medio se vuelve sólido, brilla violeta y se lanza contra ti.',
        'Te atraviesa. No hace daño ni roba nada. Deja una flecha de energía que falta y un instante en que nada te toca.'],
      ['Cómo esquivarlo', 0, 'No hace falta. Lo que importa es no dejar que se vaya sin medirlo.'],
    ],
    rompe: [
      ['Qué le duele', 0, 'Ni el Fotón ni el Gluon. Los dos lo atraviesan sin hacerle nada.'],
      ['Por qué', 0, 'No tiene carga, así que la electromagnética no lo ve. No tiene quarks, así que la fuerte tampoco. Solo siente la fuerza débil, y la gravedad, que aquí no cuenta.'],
      ['*La W', 0, 'La W lo convierte en su leptón. Si venía con una chispa, se vuelve chispa. Si venía con un muon, se vuelve muon. Cuenta tres sucesos de golpe. Así se detectan los neutrinos de verdad.',
        'A veces sale con el sabor cambiado. Cuanto más ha viajado por la sala, más fácil. Eso es la oscilación de neutrinos.'],
      ['*El Cañón Z', 0, 'El Z lo empuja sin cambiarlo. Se va por la pared igual, pero el empujón cuenta como suceso. Es una corriente neutra.'],
    ],
    real: [
      ['Qué es', 2, 'Un neutrino. Un leptón sin carga. Hay tres sabores, el del electrón, el del muon y el del tauón.',
        'Espín un medio. Pesa tan poco que nadie lo ha logrado pesar. En 2025 el experimento KATRIN dijo que pesa menos de 0,45 electronvoltios. El electrón pesa más de un millón de veces eso.',
        'Es estable. Lo que sí hace es cambiar de sabor por el camino. Eso solo puede pasar si tiene algo de masa.'],
      ['Dónde está', 3, 'Por todas partes. El Sol los fabrica en las reacciones de su centro. Por cada centímetro cuadrado de tu piel pasan unos 65.000 millones cada segundo. Por tu cuerpo entero, cientos de billones.',
        'Te atraviesan también de noche, por debajo, después de cruzar la Tierra. Casi ninguno choca con nada.'],
      ['Cómo se descubrió', 3, 'Wolfgang Pauli lo propuso en 1930 para que la energía cuadrara en la desintegración beta. Lo llamó un remedio desesperado.',
        'Clyde Cowan y Frederick Reines lo cazaron en 1956 junto a un reactor nuclear en Savannah River. Usaron unos cientos de litros de agua con cadmio entre detectores de luz. Veían unos pocos sucesos por hora. Reines ganó el Nobel en 1995.',
        'El neutrino del muon se vio en 1962 y el del tauón en 2000.'],
      ['Cómo se ve en un detector', 3, 'No se ve. En el LHC se deduce. Antes del choque nada va de lado, así que todo lo que sale tiene que sumar cero de lado. Si falta algo, hay algo invisible que se lo llevó. Esa es la energía que falta, la flecha del juego.'],
      ['Curiosidad', 3, 'En 1973 la cámara de burbujas Gargamelle del CERN vio neutrinos que chocaban sin cambiar de identidad. Era la corriente neutra, la primera huella del bosón Z, que se encontró diez años después.',
        'En 2015 dieron el Nobel a Takaaki Kajita y Arthur McDonald por ver que los neutrinos oscilan, lo que demuestra que tienen masa.'],
    ],
    rigor: [
      ['Qué es real', 0, 'No siente ni la luz ni la fuerte. Atraviesa la materia y se lleva energía que nadie ve. Solo la débil lo cambia, y lo cambia por su leptón. Oscila. El Z lo empuja sin cambiarlo.'],
      ['Qué simplifica el juego', 0, 'Aquí va despacio y de verdad va casi a la velocidad de la luz. Aquí se lanza contra ti y de verdad no se lanza contra nadie.',
        'En una sala tan pequeña, de verdad casi nunca oscilaría. El juego lo pone fácil para que lo veas.'],
    ],
  },
  pion: {
    sala: [
      ['Qué es en la sala', 0, 'El murciélago pión vuela. Da vueltas a tu alrededor a un metro del suelo, a entre cinco y siete metros de ti, y no se está quieto.',
        'Es lo que más sale de los choques, igual que en la realidad. Unos tienen carga más y otros menos. Cuando un gólem se rompe y nadie mide sus quarks, de la cuerda rota también nace un pión.',
        'Lleva un aro violeta que gira. Significa que es inestable y que puede deshacerse en cualquier momento. No es una cuenta atrás. Nadie sabe cuándo.'],
      ['Cómo ataca', 0, 'En picado. Cuando estás a menos de diez metros sube, apunta y deja una raya rosa con un aro al final. El aro cae más allá de ti, porque el picado sigue de largo.',
        'Baja durante algo más de medio segundo. Solo hace daño si te pilla cerca cuando va bajo. Quita 14.'],
      ['Cómo esquivarlo', 0, 'Apártate de la raya, de lado. Huir en la misma línea del picado no sirve, porque sigue de largo.'],
    ],
    rompe: [
      ['Qué le duele', 0, 'El Gluon le hace el doble. El Fotón le hace lo normal, porque tiene carga.'],
      ['Por qué', 0, 'Es un hadrón, un quark y un antiquark que ata la fuerte. En el juego el Gluon tira de esa atadura y lo rompe. Y como tiene carga, la luz también lo toca. Solo y sin chocar con nada, de verdad se desintegra por la débil.'],
      ['*La W', 0, 'La W lo hace decaer al instante. Sale un muon aturdido y una flecha. Si rematas el muon antes de que se le pase, es un remate y cuenta más.'],
      ['*Qué deja', 0, 'Dos quarks atados, un color y su anticolor. Se miden igual que los del gólem.'],
      ['*Si lo dejas', 0, 'Se deshace solo en un muon y su neutrino. Lo mismo que hace de verdad.'],
    ],
    real: [
      ['Qué es', 2, 'Un pión. El mesón más ligero. Un quark y un antiquark de los dos más ligeros, arriba y abajo. Hay tres, con carga más, menos y cero.',
        'Espín cero. Los que tienen carga pesan 139,57 MeV, casi siete veces menos que un protón. El neutro, 134,98.'],
      ['*Cómo se deshace', 2, 'El pión con carga vive 26 milmillonésimas de segundo de media. Casi siempre, 99,988 veces de cada 100, se convierte en un muon y un neutrino.',
        'El neutro vive unos trescientos millones de veces menos y casi siempre se deshace en dos fotones. Por eso el juego lo dibuja directamente como dos rayos de luz.'],
      ['Cómo se descubrió', 3, 'Hideki Yukawa lo predijo en 1935. Pensó que algo tenía que pegar los protones y neutrones del núcleo y calculó cuánto pesaría. Ganó el Nobel en 1949.',
        'Lo encontraron en 1947 Cecil Powell, César Lattes y Giuseppe Occhialini con placas fotográficas subidas a las montañas. Primero en el Pic du Midi, en Francia, y luego en Chacaltaya, en Bolivia, a unos 5.600 metros. Powell ganó el Nobel en 1950.'],
      ['Dónde está', 3, 'En el cielo. Los rayos cósmicos chocan con el aire y fabrican piones. Esos piones se deshacen en los muones que llegan al suelo.'],
      ['Cómo se ve en un detector', 3, 'El cargado deja una traza y llega al calorímetro de hadrones. En un choque del LHC salen a montones, en chorros. El neutro se ve por sus dos fotones en el calorímetro electromagnético.'],
    ],
    rigor: [
      ['Qué es real', 0, 'Su composición. Que sea lo que más sale. Que decaiga en muon y neutrino. Que el neutro sean dos fotones. Que nazca de una cuerda que se rompe.'],
      ['Qué simplifica el juego', 0, 'Aquí vive unos seis segundos y de verdad 26 milmillonésimas. Aquí vuela en círculos y de verdad sale disparado en línea recta.'],
    ],
  },
  neutron: {
    sala: [
      ['Qué es en la sala', 0, 'El gólem neutrón es primo del protón. Más gris, más pesado y más lento. Camina hacia ti hasta quedarse a unos tres metros.',
        'Puede salir de un choque, de una captura electrónica que hagas con la W o arrancado del núcleo de plomo con el Gluon.'],
      ['Cómo ataca', 0, 'Salta. Cuando estás entre tres metros y medio y once, fija dónde estás y salta hacia ese punto. Un aro gris en el suelo, de dos metros y medio, marca dónde va a caer.',
        'Aterriza unas siete décimas de segundo después de fijar el sitio. Quita 26, el golpe más fuerte de los monstruos de siempre. Deja el suelo agrietado.'],
      ['Cómo esquivarlo', 0, 'En cuanto veas el aro gris, sal de él. Tienes unas siete décimas de segundo.', 'Pegado a él no salta. Solo salta si estás entre tres metros y medio y once.'],
    ],
    rompe: [
      ['Qué le duele', 0, 'El Gluon le hace el doble. El Fotón casi nada, una quinta parte.'],
      ['Por qué', 0, 'No tiene carga, así que la luz casi no lo nota. Por dentro sí lleva cargas y por eso le hace algo. Son tres quarks, como el protón, y la fuerte es lo suyo.'],
      ['*La W', 0, 'La W lo hace decaer. Se vuelve un gólem protón y suelta una chispa y una flecha. Es la desintegración beta, la de la radiactividad.'],
      ['*Qué deja', 0, 'Tres quarks atados, como el protón.'],
      ['*Si lo dejas', 0, 'Pasados unos veinte segundos se convierte solo en protón.'],
    ],
    real: [
      ['Qué es', 2, 'Un neutrón. Un barión de tres quarks, uno arriba y dos abajo. Sin carga. Espín un medio.',
        'Pesa 939,57 MeV. Un pelo más que el protón, un 0,14 % más. Ese pelo es lo que le permite deshacerse en protón.'],
      ['*Cómo se deshace', 2, 'Suelto vive unos 878 segundos de media, casi un cuarto de hora. Luego se convierte en un protón, un electrón y un antineutrino.',
        'Dentro de un núcleo estable no se deshace nunca. Si lo hiciera, el núcleo que queda pesaría más que el de antes, y eso no puede pasar.'],
      ['Cómo se descubrió', 3, 'James Chadwick lo encontró en 1932. Se bombardeaba berilio con partículas alfa y salía una radiación sin carga que arrancaba protones a la parafina. Chadwick vio que eran partículas neutras con la masa de un protón. Ganó el Nobel en 1935.'],
      ['Dónde está', 3, 'En casi todos los núcleos. Solo el hidrógeno de siempre no lleva ninguno.'],
      ['Cómo se ve en un detector', 3, 'Sin carga no deja traza. Se ve cuando choca con un núcleo y suelta energía en el calorímetro de hadrones.'],
      ['Curiosidades', 3, 'Su vida media sale distinta según cómo se mida. Contando los que quedan en una botella, unos 878 segundos. Contando los protones que salen de un haz, unos 888. Aún no se sabe por qué no cuadran.',
        'No tiene carga y aun así es un pequeño imán. Es la pista de que por dentro hay cargas que se mueven.'],
    ],
    rigor: [
      ['Qué es real', 0, 'Su composición, su masa, en qué se convierte y que la W lo provoque.'],
      ['Qué simplifica el juego', 0, 'Aquí vive unos veinte segundos y de verdad casi un cuarto de hora. Un neutrón no salta.'],
    ],
  },
  muon: {
    sala: [
      ['Qué es en la sala', 0, 'El ariete muon es un electrón grandote. Pesado y terco. Si está lejos se acerca. A menos de diez metros te rodea de lado, esperando su momento.',
        'Puede salir de un choque, junto a su neutrino, o de un pión que se deshace. Lleva el aro violeta de lo inestable.'],
      ['Cómo ataca', 0, 'Embiste en línea recta. Primero apunta y le salen dos raíles amarillos que crecen hacia ti hasta unos catorce metros. Tardan algo más de medio segundo.',
        'Luego sale disparado por el pasillo a 21 metros por segundo. Si te pilla, quita 20. El plomo de tu equipo no lo frena. El muon atraviesa el plomo.'],
      ['Cómo esquivarlo', 0, 'Sal de lado del pasillo entre los raíles. Una vez apunta ya no gira.'],
    ],
    rompe: [
      ['Qué le duele', 0, 'El Fotón, una vez y media. El Gluon nada. Los golpes de materia, como una cascada o la Descarga, le hacen menos de un tercio.'],
      ['Por qué', 0, 'Tiene carga y no tiene quarks. Es un leptón, como la chispa. Y cruza la materia mejor que nada con carga.'],
      ['*La W', 0, 'La W lo hace decaer al momento en una chispa y una flecha.'],
      ['*Si lo dejas', 0, 'Se deshace solo en una chispa y sus dos neutrinos, que son la flecha.'],
      ['*Su reloj', 0, 'Mientras embiste corre a seis décimas de la luz del juego, que aquí va a 34 metros por segundo. A esa velocidad su reloj va un 21 % más lento y vive más. Es la relatividad de Einstein con la fórmula de verdad.'],
    ],
    real: [
      ['Qué es', 2, 'Un muon. Un leptón como el electrón, con la misma carga, menos uno, y el mismo espín, un medio. Pero pesa 207 veces más, 105,66 MeV.'],
      ['*Cómo se deshace', 2, 'Vive 2,2 millonésimas de segundo de media. Luego se convierte en un electrón, un antineutrino del electrón y un neutrino del muon.'],
      ['Cómo se descubrió', 3, 'Carl Anderson y Seth Neddermeyer lo encontraron en 1936 y 1937 en los rayos cósmicos, con una cámara de niebla. Nadie lo esperaba.',
        'En 1941 Bruno Rossi y David Hall midieron que los muones rápidos viven más que los lentos. Fue de las primeras pruebas de que el tiempo se frena al correr.'],
      ['Dónde está', 3, 'Llueven del cielo. Nacen a unos quince kilómetros de altura, cuando los rayos cósmicos chocan con el aire. A ras de suelo cae más o menos uno por centímetro cuadrado cada minuto. Por la palma de tu mano, uno cada segundo o así.',
        'Sin el frenazo del tiempo no llegarían. En 2,2 millonésimas de segundo ni la luz baja quince kilómetros. Llegan porque su reloj va más despacio.'],
      ['Cómo se ve en un detector', 3, 'Es lo único con carga que cruza el detector entero. Atraviesa los calorímetros y llega a las cámaras de muones, por fuera de todo. CMS lleva el muon en el nombre, Compact Muon Solenoid.'],
      ['Curiosidad', 3, 'Con muones del cielo se hizo una radiografía de la Gran Pirámide de Guiza. En 2017 encontraron un hueco de al menos treinta metros que nadie conocía.'],
    ],
    rigor: [
      ['Qué es real', 0, 'Su masa, su vida, en qué se convierte y su reloj lento, con la fórmula exacta. Que atraviese el plomo.'],
      ['Qué simplifica el juego', 0, 'Aquí vive unos once segundos y de verdad 2,2 millonésimas. La luz del juego va a 34 metros por segundo. Un muon no embiste a nadie.'],
    ],
  },
  kaon: {
    sala: [
      ['Qué es en la sala', 0, 'El murciélago kaón vuela como el pión, más morado. De un choque nunca sale solo. Llega con un antikaón o con un gólem lambda.',
        'Tiene dos vidas. Al deshacerse, la mitad de las veces revienta en piones. La otra mitad resulta ser el kaón de vida larga y sigue un rato más.',
        'El de vida larga ya no da vueltas. Cruza la sala en línea recta, rebota en las paredes y lo atraviesa todo.'],
      ['Cómo ataca', 0, 'En picado, como el pión. Avisa con una raya morada a trazos y un rombo donde va a caer. Quita 14.',
        'El de vida larga no avisa. Si te toca al pasar, quita 16.'],
      ['Cómo esquivarlo', 0, 'Igual que al pión, de lado. Al de vida larga, mírale la trayectoria y apártate de su línea.'],
    ],
    rompe: [
      ['Qué le duele', 0, 'El Gluon le hace el doble. El Fotón, una quinta parte.'],
      ['Por qué', 0, 'Es un hadrón sin carga, un quark y un antiquark extraño que ata la fuerte. En el juego el Gluon tira de esa atadura. La luz casi no lo ve. Solo y sin chocar con nada, de verdad se desintegra por la débil, que es la única que cambia la extrañeza.'],
      ['*La W', 0, 'La W le quita la extrañeza. Se deshace al instante en dos piones que salen golpeando todo lo que tenga a menos de tres metros. Si había monstruos al lado, es una combinación y cuenta más. Lánzasela cuando esté rodeado.'],
      ['*Qué deja', 0, 'Dos quarks atados, uno de ellos extraño.'],
    ],
    real: [
      ['Qué es', 2, 'Un kaón neutro. Un mesón con un quark abajo y un antiquark extraño. Su gemelo, el antikaón, lleva un extraño y un antiabajo. Espín cero. Pesa 497,6 MeV, algo más de la mitad que un protón.',
        'El extraño es el tercer quark más ligero. A estas partículas las llamaron extrañas porque nacían muy rápido y se deshacían despacio.'],
      ['*Dos partículas a la vez', 2, 'El kaón neutro y su antikaón se mezclan. Lo que viaja es una mezcla de dos partículas con vidas distintas. La corta vive 0,09 milmillonésimas de segundo. La larga, 51 milmillonésimas, unas 570 veces más.',
        'La corta se deshace en dos piones, con carga 69 veces de cada 100 y neutros el resto. La larga se deshace en pión, electrón y neutrino, en pión, muon y neutrino o en tres piones.'],
      ['Cómo se descubrió', 3, 'George Rochester y Clifford Butler lo vieron en 1947 en Manchester. Fotografiaban rayos cósmicos en una cámara de niebla. En un puñado de fotos de entre miles salían trazas en forma de V. Era algo neutro que se deshacía en dos cargados.',
        'En 1964 James Christenson, James Cronin, Val Fitch y René Turlay vieron en Brookhaven que el kaón largo a veces se deshace en dos piones, una vez de cada quinientas. No debería poder. Fue la primera prueba de que materia y antimateria no se portan exactamente igual. Cronin y Fitch ganaron el Nobel en 1980.'],
      ['Cómo se ve en un detector', 3, 'Sin carga no deja traza. Se ve por lo que deja al deshacerse, dos trazas de carga contraria que salen de un mismo punto, lejos del choque. Una V, como en 1947.'],
      ['Curiosidad', 3, 'Esa pequeña diferencia entre materia y antimateria es una pista de por qué el universo está hecho de materia. Una pista, no la respuesta entera.'],
    ],
    rigor: [
      ['Qué es real', 0, 'Que nazca a pares o con una lambda, porque los choques conservan la extrañeza. Que tenga dos vidas y la mitad caiga en cada una. Sus desintegraciones y cuánto sale de cada una.'],
      ['Qué simplifica el juego', 0, 'Aquí la larga dura casi el doble que la corta. De verdad dura unas 570 veces más. Un kaón no vuela en picado.'],
    ],
  },
  tau: {
    sala: [
      ['Qué es en la sala', 0, 'El ariete tauón es un muon gordo y anaranjado. Se mueve y ataca igual que el muon, pero más grande y con más aguante.',
        'Nace a pares. Un tauón y un antitauón salen del choque en direcciones opuestas.',
        'Vive poquísimo. Unos tres segundos en la sala, si no menos.'],
      ['Cómo ataca', 0, 'Igual que el muon. Raíles amarillos y embestida recta. Quita 20 y también atraviesa el plomo.'],
      ['Cómo esquivarlo', 0, 'Sal del pasillo de lado. O espera. Muchas veces se deshace antes de llegar a ti.'],
    ],
    rompe: [
      ['Qué le duele', 0, 'El Fotón, una vez y media. El Gluon nada, como al muon. Aguanta 80 de vida, el muon 55.'],
      ['Por qué', 0, 'Es un leptón con carga, sin quarks. La luz lo toca y la fuerte no.'],
      ['*La W', 0, 'La W lo hace decaer al instante.'],
      ['*Si lo dejas', 0, 'Se deshace solo. Dos de cada tres veces en un pión y su neutrino. Las otras, en un muon o una chispa con sus neutrinos.'],
    ],
    real: [
      ['Qué es', 2, 'Un tauón. El tercer hermano del electrón y el muon. Leptón, carga menos uno, espín un medio. Pesa 1776,9 MeV, casi dos protones y unas 3500 veces un electrón.',
        'Es el único leptón tan pesado que puede deshacerse en hadrones.'],
      ['*Cómo se deshace', 2, 'Vive 0,29 billonésimas de segundo. Casi a la velocidad de la luz, en ese tiempo recorre unas 87 milésimas de milímetro. El grosor de un pelo.',
        'Unas 18 veces de cada 100 sale un electrón con dos neutrinos. Otras 17, un muon con dos neutrinos. El resto, hadrones y un neutrino.'],
      ['Cómo se descubrió', 3, 'Martin Perl lo encontró a mediados de los setenta en SPEAR, el colisionador de electrones y positrones de Stanford. Vio 24 choques raros con un electrón, un muon y energía que faltaba. Eran parejas de tauones. Ganó el Nobel en 1995.'],
      ['Cómo se ve en un detector', 3, 'Nunca llega a las capas del detector. Se ve por sus hijos y por la energía que se llevan sus neutrinos.'],
      ['Curiosidad', 3, 'Su neutrino fue el último de los tres en verse, en el año 2000, en el experimento DONUT de Fermilab.'],
    ],
    rigor: [
      ['Qué es real', 0, 'Sus desintegraciones y cuánto sale cada una. Que nazca a pares.'],
      ['Qué simplifica el juego', 0, 'Vive segundos y de verdad lo que tarda la luz en cruzar un pelo. Usa el dibujo del muon teñido de naranja.'],
    ],
  },
  lambda: {
    sala: [
      ['Qué es en la sala', 0, 'El gólem lambda es un neutrón con un quark extraño. Violeta, un poco más grande y con más aguante.',
        'Nace junto a un kaón, que se lleva la extrañeza contraria. Lleva el aro de lo inestable y vive unos siete segundos.'],
      ['Cómo ataca', 0, 'Como el neutrón. Salta hacia donde estás, con un aro gris que marca la caída. Quita 26.'],
      ['Cómo esquivarlo', 0, 'Sal del aro gris. Si se deshace cerca, ojo con el protón y el pión que deja.'],
    ],
    rompe: [
      ['Qué le duele', 0, 'El Gluon, el doble. El Fotón, una quinta parte. Aguanta 120 de vida.'],
      ['Por qué', 0, 'Es un barión sin carga, tres quarks atados como el neutrón.'],
      ['*La W', 0, 'La W lo hace decaer al momento.'],
      ['*Si lo dejas', 0, 'Se deshace en un gólem protón y un pión de carga contraria, o en un gólem neutrón y dos rayos de luz. Lo primero sale unas dos veces de cada tres.'],
      ['*Qué deja', 0, 'Tres quarks atados, uno de ellos extraño.'],
    ],
    real: [
      ['Qué es', 2, 'Una lambda. Un barión de tres quarks distintos, arriba, abajo y extraño. Sin carga. Espín un medio. Pesa 1115,7 MeV, un 19 % más que un protón.'],
      ['*Cómo se deshace', 2, 'Vive 0,26 milmillonésimas de segundo. Casi a la luz, eso da para unos ocho centímetros. Se deshace en protón y pión negativo 64 veces de cada 100, y en neutrón y pión neutro casi todas las demás.'],
      ['Cómo se descubrió', 3, 'V. D. Hopper y S. Biswas, en Melbourne, publicaron en 1950 la prueba de una partícula neutra nueva e inestable, encontrada en los rayos cósmicos. Se deshacía en un protón y un pión.'],
      ['Cómo se ve en un detector', 3, 'Como el kaón. Ninguna traza propia y de pronto dos trazas en V, lejos del choque. Una del protón y otra del pión.'],
      ['Curiosidad', 3, 'Al deshacerse dice hacia dónde giraba. En 2017 el experimento STAR, en Estados Unidos, usó lambdas para ver que el plasma de quarks y gluones es el fluido con más remolino que se conoce.'],
    ],
    rigor: [
      ['Qué es real', 0, 'Nace con un kaón y se deshace en protón y pión o en neutrón y dos fotones, con las proporciones reales.'],
      ['Qué simplifica el juego', 0, 'Vive segundos en vez de una fracción de milmillonésima. Usa el dibujo del neutrón teñido.',
        'En el juego siempre nace con un kaón. De verdad también puede nacer junto a su antilambda.'],
    ],
  },
  antichispa: {
    sala: [
      ['Qué es en la sala', 0, 'La antichispa es un positrón, el antielectrón. Se mueve y dispara como la chispa.',
        'Nace a la vez que una chispa, y salen en direcciones opuestas. Así nace la antimateria en un choque, siempre con su pareja.',
        'Si tiene una chispa a menos de dos metros, van una a por la otra.'],
      ['Cómo ataca', 0, 'Su rayo es el de la chispa. Raya y aro rojos, y el rayo cae en el aro seis décimas después. Quita 12.',
        'Además, si te toca, se aniquila contigo. Tú también eres materia. Quita 22.'],
      ['Cómo aprovecharla', 0, 'Empújala contra una chispa. Se tocan, desaparecen las dos y salen dos fotones opuestos que dañan todo lo que tenga carga en su línea.',
        'Si la empujaste hace poco, o se aniquilan cerca de ti, es una aniquilación dirigida y cuenta más. Varias seguidas hacen cadena.'],
    ],
    rompe: [
      ['Qué le duele', 0, 'Lo mismo que a la chispa. Fotón el doble y Gluon nada. El Fotón la empuja casi el doble que a la materia, para que la puedas dirigir.'],
      ['Por qué', 0, 'Tiene carga y no tiene quarks. Igual que el electrón, con la carga al revés.'],
      ['*La W', 0, 'Sola no cambia. Junto a un gólem antiprotón, la W los junta en un antineutrón y un neutrino.'],
    ],
    real: [
      ['Qué es', 2, 'Un positrón. La antipartícula del electrón. Misma masa, 0,511 MeV, mismo espín, un medio, y carga contraria, más uno.',
        'Es estable mientras no toque un electrón. En cuanto lo toca, los dos se convierten en luz.'],
      ['*La aniquilación', 2, 'Si se encuentran casi quietos salen dos fotones de 511 kiloelectronvoltios cada uno, en direcciones opuestas.',
        'A veces antes forman un átomo de un instante, el positronio. De sus dos formas, una da dos fotones y la otra da tres.'],
      ['Cómo se descubrió', 3, 'Carl Anderson lo vio en 1932 en los rayos cósmicos, con una cámara de niebla. Una traza se doblaba como la de un electrón, pero hacia el otro lado. Fue la primera antipartícula. Paul Dirac la había predicho poco antes con sus ecuaciones. Anderson ganó el Nobel en 1936.'],
      ['Dónde está', 3, 'En los hospitales. La P de la prueba PET es de positrón. Inyectan un azúcar con flúor 18, que suelta positrones. Cada uno se aniquila con un electrón del cuerpo y los dos fotones opuestos dicen dónde estaba.'],
      ['Cómo se ve en un detector', 3, 'Como un electrón con la curva al revés. Traza y lluvia en el calorímetro electromagnético.'],
    ],
    rigor: [
      ['Qué es real', 0, 'Su masa, su carga, que se aniquile con la chispa y que salgan dos fotones opuestos.'],
      ['Qué simplifica el juego', 0, 'Un positrón no persigue electrones. Se atraen porque tienen cargas contrarias, y el juego lo exagera para que puedas preparar la aniquilación.',
        'El juego siempre saca dos fotones. De verdad, a veces salen tres.'],
    ],
  },
  antiproton: {
    sala: [
      ['Qué es en la sala', 0, 'El gólem antiprotón es el protón al revés. Rojo, con los colores de sus quarks cambiados. Camina y golpea igual que el protón.',
        'Nace a la vez que un protón, y salen en direcciones opuestas. Si tiene su protón a menos de dos metros, van uno a por el otro.'],
      ['Cómo ataca', 0, 'Como el protón. Aro amarillo a su alrededor y un golpe de 22 cuando se llena.',
        'Si te toca, se aniquila contigo. Quita 22.'],
      ['Cómo aprovecharlo', 0, 'Que se encuentre con su protón lejos de ti, o empújalo hacia él. Al tocarse desaparecen los dos en un destello enorme. Salen dos rayos de luz y hasta dos parejas de piones disparadas.'],
    ],
    rompe: [
      ['Qué le duele', 0, 'El Gluon le hace el doble. El Fotón, poco.'],
      ['Por qué', 0, 'Son tres antiquarks atados. La fuerte no distingue materia de antimateria.'],
      ['*La W', 0, 'Junto a una antichispa, la W los junta en un antineutrón y un neutrino.'],
      ['*Qué deja', 0, 'Tres antiquarks atados, con los colores al revés.'],
    ],
    real: [
      ['Qué es', 2, 'Un antiprotón. Dos antiquarks arriba y uno abajo. Carga menos uno. Espín un medio. La misma masa que el protón, 938,27 MeV.',
        'Es estable mientras no toque materia.'],
      ['*La aniquilación', 2, 'Cuando un antiprotón y un protón se tocan casi quietos, salen piones. Cinco de media.'],
      ['Cómo se descubrió', 3, 'Owen Chamberlain, Emilio Segrè, Clyde Wiegand y Thomas Ypsilantis lo fabricaron en 1955 en el Bevatron de Berkeley, un acelerador con energía de sobra para crearlo. Chamberlain y Segrè ganaron el Nobel en 1959.'],
      ['Dónde está', 3, 'Casi en ningún sitio. En el CERN se fabrican chocando protones contra un blanco y luego se frenan para estudiarlos. El experimento BASE ha guardado antiprotones más de un año en trampas frías.',
        'En marzo de 2026 BASE subió 92 antiprotones a un camión, dentro de su trampa, y los paseó por el CERN. La idea es llevarlos algún día a otros laboratorios.'],
      ['Cómo se ve en un detector', 3, 'Traza de carga negativa y, al final, una aniquilación de la que sale una estrella de piones.'],
    ],
    rigor: [
      ['Qué es real', 0, 'Que se aniquile con su protón y que salgan piones y fotones.'],
      ['Qué simplifica el juego', 0, 'De verdad salen cinco piones de media. Aquí salen dos parejas de carga opuesta y uno neutro, que son los dos rayos de luz. Un antiprotón no persigue protones ni da golpes.'],
    ],
  },
  antineutron: {
    sala: [
      ['Qué es en la sala', 0, 'El gólem antineutrón es el neutrón al revés. Salta y aplasta igual que el neutrón.',
        'No sale de los choques. Solo aparece si lo fabricas tú, juntando con la W un gólem antiprotón y una antichispa.',
        'Si tiene un neutrón cerca, van uno a por el otro. Si te toca, se aniquila contigo.'],
      ['Cómo ataca', 0, 'Como el neutrón, con salto y aro gris. Quita 26. Si te toca, 22.'],
      ['Cómo esquivarlo', 0, 'Sal del aro gris. Y mejor que encuentre un neutrón antes que a ti.'],
    ],
    rompe: [
      ['Qué le duele', 0, 'El Gluon, el doble. El Fotón, casi nada.'],
      ['Por qué', 0, 'Son tres antiquarks sin carga total. Como al neutrón, la luz casi no lo ve.'],
      ['*Si lo dejas', 0, 'Se convierte en antiprotón y suelta una antichispa y una flecha. Contra un neutrón se aniquila.'],
    ],
    real: [
      ['Qué es', 2, 'Un antineutrón. Un antiquark arriba y dos abajo. Sin carga, espín un medio y la misma masa que el neutrón.',
        'No tiene carga y aun así es antimateria. Sus quarks llevan todas las cargas al revés. Hasta su imán apunta al revés que el del neutrón.'],
      ['*Cómo se deshace', 2, 'Suelto se convierte en antiprotón, positrón y neutrino. Por simetría debe vivir lo mismo que el neutrón, casi un cuarto de hora.'],
      ['Cómo se descubrió', 3, 'En 1956, un año después del antiprotón, Bruce Cork, Glen Lambertson, Oreste Piccioni y William Wenzel lo vieron en el Bevatron de Berkeley. Un antiprotón chocaba con un protón y se cambiaban la carga. Salían un neutrón y un antineutrón.'],
      ['Cómo se ve en un detector', 3, 'Sin traza. Se ve cuando se aniquila y suelta de golpe casi dos gigaelectronvoltios en el calorímetro.'],
    ],
    rigor: [
      ['Qué es real', 0, 'Existe, se aniquila con un neutrón y se deshace en antiprotón y positrón.'],
      ['Qué simplifica el juego', 0, 'Aquí solo se fabrica con la W. De verdad sale de choques, como en 1956. Un antiprotón y un positrón sueltos y lentos no tienen energía para formarlo.'],
    ],
  },
  nucleo: {
    sala: [
      ['Qué es en la sala', 0, 'El jefe. Un núcleo de plomo entero, 208 nucleones juntos. Entra por el haz aplastado como un disco, porque va casi a la velocidad de la luz.',
        'Aparece cuando llegas a tres sigma, el indicio.'],
      ['Fase uno', 0, 'Anda hacia ti. Tocarlo quita 20. De vez en cuando carga, y unas líneas amarillas dibujan en el suelo el pasillo por el que va a pasar. Al rato deja de seguirte y fija la línea. A los 1,1 segundos sale disparado.',
        'Si te pilla en la embestida, quita 30. Se para al chocar con el muro o con un bloque de plomo. Si pasa por un blanco de tungsteno, lo dispara en cascada.'],
      ['Fase dos', 0, 'Cuando le queda algo más de la mitad, una de cada dos embestidas te pasa rozando. Su campo aplastado suelta un pulso de luz en un círculo blanco de unos cinco metros. Quita 24. Sal del círculo.',
        'Cada protón que le arrancas lo cambia de elemento. Plomo, talio, mercurio y oro. Cada cambio lo hace algo más rápido.'],
      ['Fase tres', 0, 'Con una cuarta parte de vida se va al centro. Entra otro núcleo por el haz y chocan de frente. Nace la gota de plasma.'],
      ['Cómo esquivarlo', 0, 'Mira el pasillo amarillo y sal de él. Ponte con un bloque de plomo a la espalda para que se estrelle ahí.'],
    ],
    rompe: [
      ['Cerrado', 0, 'Mientras anda y embiste va cerrado. Casi todo le rebota y la sala te dice que lo hagas estrellarse.'],
      ['Abierto', 0, 'Después de estrellarse se abre unos dos segundos y medio. Ahí entra el daño. El Fotón y el Gluon le pegan, y el Gluon además le arranca nucleones. La W es lo que más le entra y cambia un neutrón por un protón dentro de él.'],
      ['*Espalación', 0, 'Cada vez que el Gluon le quita bastante, le arranca un gólem neutrón que sale andando. Pasa de verdad cuando algo muy rápido golpea un núcleo pesado.'],
    ],
    real: [
      ['Qué es', 2, 'Plomo 208. Ochenta y dos protones y ciento veintiséis neutrones. Los dos números son mágicos, cierran capas del núcleo, y por eso es muy estable. Es el núcleo estable más pesado que existe.',
        'Espín cero. Carga más 82. Pesa unas 206 veces un protón. Mide unos 5,5 femtómetros de radio, seis veces y media un protón.'],
      ['*Por qué va aplastado', 2, 'Lo que va casi a la luz se encoge en la dirección en que se mueve. En el LHC los núcleos de plomo van al 99,999994 % de la velocidad de la luz. Vistos desde fuera son tortitas.'],
      ['En el LHC', 3, 'El LHC no solo choca protones. También choca núcleos de plomo. Así se fabrica el plasma de quarks y gluones.',
        'Cuando dos núcleos se cruzan sin tocarse, la luz de uno puede arrancar tres protones al otro. Con 79 protones, el plomo es oro. ALICE lo midió en 2025. Entre 2015 y 2018 salieron unos 86.000 millones de núcleos de oro, 29 billonésimas de gramo. Duran un suspiro, porque chocan enseguida contra el tubo.'],
      ['Curiosidad', 3, 'El bismuto 209 pasó mucho tiempo por el núcleo estable más pesado. En 2003 se vio que se deshace, aunque tarda mil millones de veces la edad del universo. Desde entonces el récord es del plomo 208.'],
    ],
    rigor: [
      ['Qué es real', 0, 'Va aplastado, suelta neutrones al golpearlo y cambia de elemento al perder protones. Choca contra otro y hace plasma. Lo del oro pasa de verdad en el LHC.'],
      ['Qué simplifica el juego', 0, 'El punto duro que se abre es licencia de juego. Un núcleo no anda ni embiste a nadie. Aquí los elementos cambian de uno en uno y despacio.'],
    ],
  },
  plasma: {
    sala: [
      ['Qué es en la sala', 0, 'La gota de plasma nace en la fase tres del jefe, cuando dos núcleos de plomo chocan de frente. Es una bola enorme de luz naranja que se arrastra despacio hacia ti.',
        'Se enfría sola en unos treinta segundos. Al enfriarse encoge y escupe hadrones nuevos, piones, kaones y protones.'],
      ['Cómo ataca', 0, 'Al nacer revienta. Si estás a menos de seis metros, quita 30.',
        'Dentro de ella te quemas poco a poco, 9 cada cuatro décimas de segundo. A los hadrones que entran los funde.'],
      ['Cómo esquivarla', 0, 'Dispárale desde fuera. Rómpela antes de que se enfríe. Si se enfría del todo, se escapa en una última tanda de hadrones y no hay premio.'],
    ],
    rompe: [
      ['Qué le duele', 0, 'El Fotón le entra bien y la W lo normal. El Gluon, menos de la mitad.'],
      ['Por qué', 0, 'El látigo tira de las cuerdas que atan los quarks. En el plasma no hay cuerdas. Los quarks y los gluones van sueltos.'],
    ],
    real: [
      ['Qué es', 2, 'Un estado de la materia. Cuando se calienta y se aprieta lo bastante, protones y neutrones se funden y sus quarks y gluones quedan libres en un caldo.',
        'Se fabrica chocando núcleos pesados. En el LHC, plomo contra plomo.'],
      ['Cuánto dura', 2, 'Un suspiro de verdad. Lo que tarda la luz en recorrer unos diez femtómetros, el ancho de unos pocos protones. Luego se enfría y vuelve a ser hadrones.'],
      ['Lo más caliente', 3, 'En 2012 ALICE midió un plasma de unos 5,5 billones de grados. El récord anterior, de unos 4 billones, era del RHIC, en Estados Unidos. Es más de cien mil veces el centro del Sol.'],
      ['Cómo se descubrió', 3, 'En febrero de 2000 el CERN anunció que siete experimentos del acelerador SPS, chocando plomo, veían un estado nuevo de la materia. Luego se vio que se porta como un líquido casi perfecto, que fluye casi sin rozamiento.'],
      ['Dónde está', 3, 'Ya en ningún sitio. Así era todo el universo unas pocas millonésimas de segundo después del Big Bang.'],
      ['Cómo se ve en un detector', 3, 'Por lo que sale de él. Miles de partículas de un solo choque. Y los chorros de quarks muy rápidos que lo cruzan pierden energía por el camino.'],
    ],
    rigor: [
      ['Qué es real', 0, 'Existe, se hace chocando plomo, funde los hadrones y al enfriarse vuelve a ser hadrones. El Gluon no tiene cuerdas de las que tirar.'],
      ['Qué simplifica el juego', 0, 'Aquí dura treinta segundos y es una bola de varios metros. De verdad dura menos de lo que tarda la luz en cruzar diez femtómetros y mide como un núcleo.'],
    ],
  },
};
// El espín de cada ficha, para la tabla de datos.
const ESPIN = { chispa: '1/2', proton: '1/2', neutrino: '1/2', pion: '0', neutron: '1/2', muon: '1/2', kaon: '0', tau: '1/2', lambda: '1/2', antichispa: '1/2', antiproton: '1/2', antineutron: '1/2', nucleo: '0', plasma: 'No tiene' };
// En qué se convierte cada una, ya con la antimateria al revés. Las estables dicen que no se deshacen.
const B_DECAE = { antineutron: 'Antiprotón, positrón y neutrino', antichispa: 'Nada. Solo se aniquila con un electrón', antiproton: 'Nada. Solo se aniquila con materia', chispa: 'Nada. Es estable', proton: 'Nada. Es estable', neutrino: 'Nada. Cambia de sabor por el camino', nucleo: 'Nada. Es estable', plasma: 'Se enfría en hadrones' };
// Qué pestaña de texto va en cada índice de TABS_FICHA. La 0 es la tabla de datos.
const B_PESTANA = [null, 'sala', 'rompe', 'real', 'rigor'];

// ===================== el panel que se desliza =====================
// Todo lo que va en una pestaña se convierte en una lista de piezas, cada una con su alto y cómo se pinta.
// Solo se pinta entero lo que cabe entero en la ventana. Lo que asoma por un borde va tenue, como fundido, y se recorta.
const B_LIN = 17, B_TIT = 24, B_PAR = 6, B_SEC = 12, B_CACHE = {};
// El movimiento: la rueda y las teclas fijan una meta y el texto llega suave. El dedo arrastra en directo y al soltar sigue con inercia.
function bmueve(ui, max) {
  const dt = clamp(ui.t - (ui.tDesp || ui.t), 0, 0.1); ui.tDesp = ui.t; ui.despMax = max;
  if (!ui.bArr && ui.despVel) { ui.despMeta += ui.despVel * dt; ui.despVel *= Math.exp(-dt * 4); if (Math.abs(ui.despVel) < 8 || ui.despMeta <= 0 || ui.despMeta >= max) ui.despVel = 0; }
  ui.despMeta = clamp(ui.despMeta || 0, 0, max); ui.despF = clamp((ui.despF || 0) + (ui.despMeta - (ui.despF || 0)) * Math.min(1, dt * 16), 0, max);
  if (ui.bArr) ui.despF = ui.despMeta;
}
// Lo que llama principal.js. Devuelven si se ha movido algo, para que la flecha en el tope cambie de pestaña como antes.
function bRueda(ui, dy) { const m0 = ui.despMeta || 0; ui.despVel = 0; ui.despMeta = clamp(m0 + dy, 0, ui.despMax || 0); return Math.abs(ui.despMeta - m0) > 0.5; }
function bTecla(ui, d) { return bRueda(ui, d * B_LIN * 3); }
function bArrastra(ui, fase, y) {
  const ah = performance.now() / 1000;
  if (fase === 'empieza') { ui.bArr = { y0: y, s0: ui.despMeta || 0, yl: y, tl: ah, t0: ah, v: 0 }; ui.despVel = 0; return; }
  const A = ui.bArr; if (!A) return;
  if (fase === 'mueve') { const dt = Math.max(0.001, ah - A.tl); A.v = A.v * 0.6 + 0.4 * (-(y - A.yl) / dt); A.yl = y; A.tl = ah; ui.despMeta = clamp(A.s0 - (y - A.y0), 0, ui.despMax || 0); return; }
  ui.despVel = ah - A.tl < 0.1 ? clamp(A.v, -1500, 1500) : 0; ui.bArr = null; return Math.abs((A.yl || A.y0) - A.y0) < 6 && ah - (A.t0 || ah) < 0.45;      /* sin moverse y corto, fue un toque */
}

// El nivel en que puede salir cada una, para la pista del que no has visto. Se lee de NIVS, así sigue a los niveles si cambian.
const B_BOLSA = { We: ['chispa', 'neutrino'], Wmu: ['muon', 'neutrino'], KK: ['kaon', 'lambda'], KL: ['kaon'], par_e: ['chispa', 'antichispa'], par_p: ['proton', 'antiproton', 'antineutron'], par_tau: ['tau'], higgs: ['jefeHiggs'] };
const B_HIJOS = { nucleo: ['plasma'], jefeAntihelio: ['ahGas'], jefeKilonova: ['nucleoR', 'knDisco'] };
let B_DONDE = null;
function bDonde(k) { if (!B_DONDE) { B_DONDE = {}; if (typeof NIVS !== 'undefined') NIVS.forEach((N, L) => { if (!N) return;
    const ks = [N.jefe && N.jefe.id, ...Object.keys(N.base || {}), ...(N.orden || []).map(o => o.k)]; for (const q of ks) for (const m of [q, ...(B_BOLSA[q] || []), ...(B_HIJOS[q] || [])]) if (m && !B_DONDE[m]) B_DONDE[m] = L; }); }
  return B_DONDE[k] || 0; }
function bPista(k) { const L = bDonde(k); return L ? 'It shows up in level ' + L : 'Find it in the hall'; }

// ----- el retrato -----
// Qué se pinta de cada uno. Por defecto, el ciclo de andar de la sala (ufrMon). Los jefes y los que en la sala se pintan con otro nombre llevan aquí sus cuadros.
// piezas junta varios cuadros en uno, con su desplazamiento en texeles. proc se pinta a mano porque no tiene cuadro.
const B_RET = {
  plasma: { proc: 'plasma', w: 44, h: 44 },
  ahGas: { proc: 'atomo', w: 44, h: 30 },
  indeciso: { fr: ['indeciso0_m0', 'indeciso0_m1', 'indeciso0_m2', 'indeciso0_m3'], per: 0.09, flota: true },
  ipsilon: { fr: ['ipsilon_m3_0', 'ipsilon_m3_1'], per: 0.18 },
  jefeTop: { fr: ['jefeTop0_m0', 'jefeTop0_m1'], per: 0.2 },
  jefeDucha: { fr: ['du_lider0', 'du_lider1', 'du_lider2'], per: 0.16 },
  nucleoR: { fr: ['kn_nuc3_m0', 'kn_nuc3_m1'], per: 0.3 },
  knDisco: { fr: ['kn_agujero_m0'] },
  jefeGemelo: { fr: ['fisico_0_q'], tinte: [0.16, 0.03, 0.3, 0.42], cont: '#ff5ac8' },
  jefeAntihelio: { piezas: [[['ah_n0'], -12, -15], [['ah_p0'], 12, -15], [['ah_p0'], -12, 2], [['ah_n0'], 12, 2]] },
  jefeKilonova: { piezas: [[['kn_estrella_m0', 'kn_estrella_m1', 'kn_estrella_m2', 'kn_estrella_m3'], -27, -5], [['kn_estrella_m2', 'kn_estrella_m3', 'kn_estrella_m0', 'kn_estrella_m1'], 27, 0]], per: 0.14 },
};
function bSpec(k) { const R = B_RET[k]; if (R && R.proc) return R;
  if (R && R.piezas) return { piezas: R.piezas.map(p => [p[0].filter(f => M.frames[f]), p[1], p[2]]).filter(p => p[0].length), per: R.per || 0.15 };
  const fr = R && R.fr ? R.fr.filter(f => M.frames[f]) : ufrMon(k), um = ufmon(k);
  return { piezas: fr.length ? [[fr, 0, 0]] : [], per: R && R.per || um.per, flota: R && R.flota !== undefined ? R.flota : um.flota, tinte: R && R.tinte || FICHAS[k].tinte, cont: R && R.cont }; }
// La caja que ocupa en texeles, con el pie en 0 y el ancla en 0. La de todos sus cuadros, para que no baile al andar.
const B_CAJA = {};
function bCaja(k) { if (B_CAJA[k]) return B_CAJA[k]; const S = bSpec(k); if (S.proc) return (B_CAJA[k] = { x0: -S.w / 2, x1: S.w / 2, y0: -S.h, y1: 0, ok: true });
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const [fr, dx, dy] of S.piezas) for (const n of fr) { const f = M.frames[n], b = kpie(n); x0 = Math.min(x0, dx - f.px); x1 = Math.max(x1, dx + f.w - f.px); y0 = Math.min(y0, dy - b); y1 = Math.max(y1, dy); }
  if (x0 > x1) return { x0: -10, x1: 10, y0: -20, y1: 0, ok: false };
  if (S.flota) y0 -= Math.round((y1 - y0) * 0.22);      /* el que vuela va un poco alto, con su sombra en el suelo */
  return (B_CAJA[k] = { x0, x1, y0, y1, ok: true }); }
// Los colores de la silueta. El cuerpo es marino y el filo lleva el color de la familia, así se lee sobre el fondo oscuro.
const B_SIL = { cuerpo: '#0e1540', tinte: [0.07, 0.1, 0.3, 0.84], brillo: 0.32 };
// Un cuadro con su contorno. sil lo deja en silueta con filo de color. e es la escala.
function bPinta(n, x, pie, e, o) {
  const f = M.frames[n]; if (!f || !ATLAS_IMG) return null; const ctx = UI_CTX, w = f.w * e, h = f.h * e, ax = o.esp ? f.w - f.px : f.px;
  const dx = Math.round(x - ax * e), dy = Math.round(pie - kpie(n) * e), r = Math.max(1, Math.round(e));
  ctx.save(); ctx.imageSmoothingEnabled = e < 1; if (o.esp) { ctx.translate(dx * 2 + w, 0); ctx.scale(-1, 1); }
  if (o.sil) { const filo = ksilueta(n, o.filo || K.azul); if (filo) { ctx.globalAlpha = B_SIL.brillo; for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) ctx.drawImage(filo, dx + ox * r, dy + oy * r, w, h);      /* un halo ancho y tenue */
      ctx.globalAlpha = 1; for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) ctx.drawImage(filo, dx + ox * r, dy + oy * r, w, h); }      /* y el filo de un texel */
    ctx.drawImage(kcuadro(n, B_SIL.tinte), dx, dy, w, h); }      /* el cuerpo es el dibujo casi apagado: se intuyen ojos y piezas, no el color */
  else { const cont = ksilueta(n, o.cont || K.borde); if (cont) for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) ctx.drawImage(cont, dx + ox * r, dy + oy * r, w, h);
    ctx.drawImage(kcuadro(n, o.tinte), dx, dy, w, h); }
  ctx.restore(); return { f: n, dx, dy, esc: e, w, h, pie }; }
// Pinta el retrato de k con el pie en (cx, pie), lo más grande que quepa en maxW por maxH. A escala entera siempre que se pueda, que es píxel.
// o.sil en silueta, o.filo su color, o.max la escala más alta, o.t el reloj. Devuelve la escala.
function bRetrato(k, cx, pie, maxW, maxH, o) {
  o = o || {}; const S = bSpec(k), C = bCaja(k), ctx = UI_CTX, cw = C.x1 - C.x0, ch = C.y1 - C.y0, t = o.t || 0;
  const q = Math.max(1, Math.round(window.ESC_CSS || 1)); let e = Math.min(maxW / cw, maxH / ch, o.max || 99); if (e >= 1) { const ef = Math.floor(e * q) / q; e = ef >= e * 0.82 ? ef : Math.floor(e * 4) / 4; } else e = Math.max(0.3, e);      /* en pasos de un píxel de pantalla, que el texel quede entero */
  const ox = cx - (C.x0 + C.x1) / 2 * e;
  if (S.proc) { bProc(S.proc, ox, pie, e, o, t); return e; }
  if (S.flota) { ctx.fillStyle = o.sil ? 'rgba(2,4,14,0.45)' : 'rgba(2,4,14,0.55)'; ctx.beginPath(); ctx.ellipse(ox, pie - e, Math.max(4, cw * e * 0.28), Math.max(2, e * 2.5), 0, 0, 6.2832); ctx.fill(); }
  const sube = S.flota ? Math.round((C.y1 - C.y0) * 0.22 / 1.22) * e + Math.round(Math.sin(t * 3) * e) : 0;
  const ps = S.piezas.slice().sort((a, b) => a[2] - b[2]); let r = null;
  ps.forEach(([fr, dx, dy], i) => { const n = fr[Math.floor(t / (S.per || 0.15)) % fr.length], q = bPinta(n, ox + (o.esp ? -dx : dx) * e, pie + dy * e - sube, e, { sil: o.sil, filo: o.filo, tinte: S.tinte, cont: S.cont, esp: o.esp }); if (!r) r = q; });
  if (o.apunta && r) window.__kmon = Object.assign(r, { flota: !!S.flota }); return e; }
// Los que no tienen cuadro. La gota de plasma y el átomo de hidrógeno del gas, con su forma también en silueta.
function bProc(tipo, cx, pie, e, o, t) {
  const ctx = UI_CTX, sil = o.sil, filo = o.filo || K.azul;
  const disco = (x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill(); };
  if (tipo === 'plasma') { const r = 21 * e, y = pie - 22 * e;
    if (sil) { ctx.save(); ctx.globalAlpha = B_SIL.brillo; disco(cx, y, r + 2 * e, filo); ctx.globalAlpha = 1; disco(cx, y, r + e, filo); disco(cx, y, r, B_SIL.cuerpo); ctx.restore(); return; }
    disco(cx, y, r + e, K.borde); uplasmaIcono(cx, y, r); return; }
  if (tipo === 'atomo') { const y = pie - 15 * e, rx = 20 * e, ry = 9 * e, a = t * 2.2, ex = cx + Math.cos(a) * rx, ey = y + Math.sin(a) * ry;
    ctx.save(); ctx.lineWidth = Math.max(1.5, e * 1.2);
    if (sil) { ctx.strokeStyle = filo; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.ellipse(cx, y, rx, ry, 0, 0, 6.2832); ctx.stroke(); ctx.globalAlpha = 1; disco(cx, y, 5 * e + e, filo); disco(cx, y, 5 * e, B_SIL.cuerpo); disco(cx + rx, y, 3 * e + e, filo); disco(cx + rx, y, 3 * e, B_SIL.cuerpo); ctx.restore(); return; }
    ctx.strokeStyle = 'rgba(120,200,255,0.25)'; ctx.lineWidth = 6 * e; ctx.beginPath(); ctx.ellipse(cx, y, rx, ry, 0, 0, 6.2832); ctx.stroke();      /* la nube del electrón */
    ctx.strokeStyle = 'rgba(180,230,255,0.75)'; ctx.lineWidth = Math.max(1.5, e); ctx.beginPath(); ctx.ellipse(cx, y, rx, ry, 0, 0, 6.2832); ctx.stroke();
    disco(cx, y, 5 * e + e, K.borde); disco(cx, y, 5 * e, '#ff5a3a'); disco(cx - 1.5 * e, y - 1.5 * e, 1.8 * e, '#ffc0a0');      /* un protón de núcleo */
    disco(ex, ey, 3 * e + e, K.borde); disco(ex, ey, 3 * e, '#19b4ff'); disco(ex - e, ey - e, e, '#e0fbff'); ctx.restore(); }
}

// El bestiario de los entes =====================
// Ocho familias. Una ficha con vitrina viva, botonera de fuerzas, tarjetas, reglas y cinco pestañas, y un índice con tres vistas. El cuaderno se lee página a página en MORE.
// Lee los ente2 del kit (ENTES2).
// Todo lo del kit se llama en tiempo de pintar y con typeof delante, así la ficha no se rompe si falta algo.
const B15_FAM = [
  { id: 'leptones', n: 'LEPTONS', col: '#19b4ff', l: 'Elementary and alone. They never feel the strong force. The electron, the muon, the tau and their neutrinos.' },
  { id: 'quarks', n: 'QUARKS & FORCES', col: '#ffd23a', l: 'The three forces you carry, and the heavy bosons that carry the weak force and mass. The top quark dies before it can bind.' },
  { id: 'mesones', n: 'MESONS', col: '#b68cff', l: 'A quark and an antiquark tied by a gluon string. Every meson decays, very often into another meson.' },
  { id: 'bariones', n: 'BARYONS', col: '#ff9a1f', l: 'Three quarks, one of each colour. Protons and neutrons are baryons. You find almost all your own mass here.' },
  { id: 'antimateria', n: 'ANTIMATTER', col: '#ff5a8a', l: 'Same mass, every charge flipped. When it touches matter, both turn into light or into lighter particles.' },
  { id: 'nucleos', n: 'NUCLEI & ATOMS', col: '#52e08a', l: 'Protons and neutrons held by what is left of the strong force. Add electrons and you get an atom.' },
  { id: 'detector', n: 'IN THE DETECTOR', col: '#e0fbff', l: 'Not one particle but many at once. Showers, jets and pile ups. The shapes a detector really sees.' },
  { id: 'cosmos', n: 'IN THE COSMOS', col: '#ff7a4a', l: 'The biggest fights, far from the hall. Cosmic rays, the first plasma of the universe and stars that merge.' },
];
// Masa en MeV, vida en segundos (Infinity es estable, null no aplica), año del hallazgo y
// desintegraciones con sus proporciones reales del PDG 2024. Los productos son ids del bestiario o un nombre suelto.
const B15_NB = [[1, ['proton', 'chispa', 'neutrino'], 'n → p e⁻ ν̄ₑ']];
const B15_VIEJOS = {
  chispa: { f: 'leptones', s: 'e⁻', q: -1, m: 0.511, v: Infinity, a: 1897 },
  neutrino: { f: 'leptones', s: 'ν', q: 0, m: 1e-7, v: Infinity, a: 1956 },
  muon: { f: 'leptones', s: 'μ⁻', q: -1, m: 105.66, v: 2.197e-6, a: 1936, dec: [[1, ['chispa', 'neutrino', 'neutrino'], 'μ⁻ → e⁻ ν̄ₑ νμ']] },
  jefeZ: { f: 'quarks', p: 'jefe', s: 'Z⁰', q: 0, m: 91188, v: 2.64e-25, a: 1983, dec: [[0.699, ['hadrons'], 'Z → q q̄'], [0.2, ['neutrino', 'neutrino'], 'Z → ν ν̄'], [0.101, ['chispa', 'antichispa'], 'Z → ℓ⁺ ℓ⁻']] },
  jefeHiggs: { f: 'quarks', p: 'jefe', s: 'H', q: 0, m: 125200, v: 1.6e-22, a: 2012, dec: [[0.58, ['b', 'b̄'], 'H → b b̄'], [0.214, ['W', 'W'], 'H → W W*'], [0.082, ['g', 'g'], 'H → g g'], [0.063, ['τ⁺', 'τ⁻'], 'H → τ⁺ τ⁻'], [0.029, ['c', 'c̄'], 'H → c c̄'], [0.026, ['Z', 'Z'], 'H → Z Z*'], [0.0023, ['γ', 'γ'], 'H → γ γ']] },
  jefeTop: { f: 'quarks', p: 'jefe', s: 't', q: 2 / 3, ct: '+2/3', m: 172570, v: 5e-25, a: 1995, qk: ['t'], sab: 't', dec: [[0.998, ['W', 'b'], 't → W⁺ b']] },
  pion: { f: 'mesones', s: 'π⁺', q: 1, ct: '±1', m: 139.57, v: 2.603e-8, a: 1947, qk: ['u', 'd̄'], dec: [[0.99988, ['muon', 'neutrino'], 'π⁺ → μ⁺ νμ'], [0.00012, ['antichispa', 'neutrino'], 'π⁺ → e⁺ νₑ']] },
  kaon: { f: 'mesones', s: 'K⁰', q: 0, m: 497.61, v: 8.954e-11, a: 1947, qk: ['d', 's̄'], sab: 's', dec: [[0.346, ['pion', 'pion'], 'K_S → π⁺ π⁻'], [0.154, ['π⁰', 'π⁰'], 'K_S → π⁰ π⁰'], [0.203, ['pion', 'chispa', 'neutrino'], 'K_L → π e ν'], [0.135, ['pion', 'muon', 'neutrino'], 'K_L → π μ ν'], [0.098, ['π⁰', 'π⁰', 'π⁰'], 'K_L → 3π⁰'], [0.063, ['pion', 'pion', 'π⁰'], 'K_L → π⁺ π⁻ π⁰']] },
  jpsi: { f: 'mesones', s: 'J/ψ', q: 0, m: 3096.9, v: 7.1e-21, a: 1974, qk: ['c', 'c̄'], sab: 'c', dec: [[0.877, ['hadrons'], 'J/ψ → hadrons'], [0.0597, ['chispa', 'antichispa'], 'J/ψ → e⁺ e⁻'], [0.0596, ['muon', 'muon'], 'J/ψ → μ⁺ μ⁻']] },
  tetraquark: { f: 'mesones', s: 'T꜀꜀⁺', q: 1, m: 3875, v: 1.4e-20, a: 2021, qk: ['c', 'c', 'ū', 'd̄'], sab: 'c', dec: [[1, ['D⁰', 'D⁰', 'pion'], 'T꜀꜀⁺ → D⁰ D⁰ π⁺']] },
  proton: { f: 'bariones', s: 'p', q: 1, m: 938.27, v: Infinity, a: 1919, qk: ['u', 'u', 'd'] },
  neutron: { f: 'bariones', s: 'n', q: 0, m: 939.57, v: 878.4, a: 1932, qk: ['u', 'd', 'd'], dec: B15_NB },
  neutronLento: { f: 'bariones', s: 'n', q: 0, m: 939.57, v: 878.4, a: 1934, qk: ['u', 'd', 'd'], dec: B15_NB },
  jefeOmega: { f: 'bariones', p: 'jefe', s: 'Ω⁻', q: -1, m: 1672.45, v: 8.21e-11, a: 1964, qk: ['s', 's', 's'], sab: 's', dec: [[0.678, ['Λ', 'K⁻'], 'Ω⁻ → Λ K⁻'], [0.236, ['Ξ⁰', 'π⁻'], 'Ω⁻ → Ξ⁰ π⁻'], [0.086, ['Ξ⁻', 'π⁰'], 'Ω⁻ → Ξ⁻ π⁰']] },
  pentaquark: { f: 'bariones', s: 'P꜀⁺', q: 1, m: 4457, v: 1e-22, a: 2015, qk: ['u', 'u', 'd', 'c', 'c̄'], sab: 'c', dec: [[1, ['jpsi', 'proton'], 'P꜀⁺ → J/ψ p']] },
  antichispa: { f: 'antimateria', s: 'e⁺', q: 1, m: 0.511, v: Infinity, a: 1932, anti: 1, gem: 'chispa' },
  antiproton: { f: 'antimateria', s: 'p̄', q: -1, m: 938.27, v: Infinity, a: 1955, qk: ['ū', 'ū', 'd̄'], anti: 1, gem: 'proton' },
  antineutron: { f: 'antimateria', s: 'n̄', q: 0, m: 939.57, v: 878.4, a: 1956, qk: ['ū', 'd̄', 'd̄'], anti: 1, gem: 'neutron', dec: [[1, ['antiproton', 'antichispa', 'neutrino'], 'n̄ → p̄ e⁺ νₑ']] },
  jefeAntihelio: { f: 'antimateria', p: 'jefe', s: '⁴H̄e', q: -2, m: 3727.4, v: Infinity, a: 2011, anti: 1, nuc: [2, 2] },
  jefeGemelo: { f: 'antimateria', p: 'jefe', s: 'YOU', q: 0, ct: 'Every charge flipped', m: 3.9e31, v: Infinity, a: null, anti: 1 },
  alfa: { f: 'nucleos', s: 'α', q: 2, m: 3727.4, v: Infinity, a: 1899, nuc: [2, 2] },
  nucleoR: { f: 'nucleos', s: 'ᴬZ', q: 50, ct: '+26 to +79', m: 171700, v: 0.1, a: 1957, dec: [[1, ['β'], '(Z, A) → (Z+1, A) e⁻ ν̄ₑ']] },
  nucleo: { f: 'nucleos', p: 'jefe', s: '²⁰⁸Pb', q: 82, m: 193700, v: Infinity, a: 1949, nuc: [82, 126] },
  jefeUranio: { f: 'nucleos', p: 'jefe', s: '²³⁵U', q: 92, m: 218900, v: 2.22e16, a: 1938, nuc: [92, 143], dec: [[1, ['²³¹Th', 'alfa'], '²³⁵U → ²³¹Th α']] },
  apilamiento: { f: 'detector', s: 'PU', q: null, m: null, v: null, a: 2010 },
  jefeDucha: { f: 'cosmos', p: 'jefe', s: 'EAS', q: null, m: null, v: null, a: 1938 },
  plasma: { f: 'cosmos', p: 'elite', s: 'QGP', q: 0, ct: 'Colour set free', m: null, v: 3.3e-23, a: 2005, dec: [[1, ['hadrons'], 'QGP → hadrons']] },
  jefeKilonova: { f: 'cosmos', p: 'jefe', s: 'GW170817', q: 0, m: 3e60, v: null, a: 2017 },
};
// Lo que se lee bajo la vitrina al probar una fuerza en uno de los 28 de hoy, según cuánto le hace en la partida.
const B15_LINEA = {
  foton: { doble: 'Double damage. Light pushes hardest on small things with charge.', normal: 'Normal damage. It carries electric charge.', poco: 'Little damage. It carries no net electric charge.', atraviesa: 'It passes through. No electric charge, so light cannot touch it.' },
  gluon: { doble: 'Double damage. The gluon pulls on the string that binds its quarks.', normal: 'Normal damage. The strong force holds it together.', poco: 'Little damage. There is no string here to pull.', atraviesa: 'It passes through. No quarks inside, nothing for the strong force to grab.' },
  w: { transforma: 'The weak force changes what it is.', normal: 'Normal damage. Here the weak force changes nothing.', atraviesa: 'Nothing happens.' },
};
const B15_VISTAS = ['FAMILIES', 'TIMELINE', 'STANDARD MODEL'];      /* el cuaderno salió del índice. Sus páginas siguen en MORE, LOGBOOK */
const B15_SELLOS = [['SEEN', '#bfe6ff'], ['MEASURED', '#19b4ff'], ['ANALYSED', '#ff9a1f']];

const B15_ERAS = [[0, 1929, 'BEFORE THE MACHINES', 'Tubes, foils and the first nuclei.'], [1930, 1953, 'THE COSMIC RAY YEARS', 'Cloud chambers and photographic plates on mountains.'], [1954, 1972, 'THE BUBBLE CHAMBERS', 'Accelerators make what the sky only hinted at.'], [1973, 1989, 'THE NOVEMBER REVOLUTION', 'Charm, bottom and the weak bosons.'], [1990, 2009, 'THE GREAT COLLIDERS', 'The top quark and a perfect liquid.'], [2010, 9999, 'THE LHC ERA', 'The Higgs, exotic hadrons and the sky in waves.']];

// ----- el registro unificado -----
const B15 = { n2: '', cache: {}, lista: null, tapa: {}, piezas: {} };
function b15E2() { try { return typeof ENTES2 !== 'undefined' && ENTES2 ? ENTES2 : {}; } catch (e) { return {}; } }
function b15Reset() { const E = b15E2(), n = Object.keys(E).length + ':' + ORDEN_FICHAS.length; if (B15.n2 === n) return; B15.n2 = n; B15.cache = {}; B15.lista = null; B15.piezas = {}; B15.tapa = {}; if (typeof B16 !== 'undefined') B16.ficha = {};
  for (const id in E) { if (!E[id] || E[id].oculto) continue; B15.tapa[id] = id; if (E[id].monstruo) B15.tapa[E[id].monstruo] = id; } }
const b15Anio = (f) => { const m = String(f === undefined || f === null ? '' : f).match(/(1[6-9]\d\d|20\d\d)/); return m ? +m[1] : null; };
// La ficha de cualquier id del bestiario con la forma del contrato. Si hay ente2 manda ese, también sobre el viejo al que encarna.
function fichaE(id) { b15Reset(); if (B15.cache[id] !== undefined) return B15.cache[id]; const E = b15E2(), t = B15.tapa[id];
  let r = null; if (E[id]) r = b15DeE2(id, E[id]); else if (t && E[t]) r = fichaE(t); else if (B15_VIEJOS[id] && FICHAS[id]) r = b15DeViejo(id);
  return (B15.cache[id] = r); }
function b15DeE2(id, E) { const T = E.tabs || {}, H = T.history || {};
  return Object.assign({}, E, { id, clave: E.monstruo || id, viejo: false, familia: E.familia || 'detector', papel: E.papel || 'normal', nivel: +E.nivel || 0, quarks: E.quarks || [], decay: E.decay || [], pruebas: E.pruebas || {}, tabs: T, anio: b15Anio(H.fecha), nuc: E.nuc || null, espin: E.espin || null }); }
const B15_PDG=(y,s2)=>"Particle Data Group, Review of Particle Physics, International Journal of Modern Physics A 41, 2630011 ("+y+"), "+s2+".",B15_NOBEL=(y,s2)=>"Nobel Prize in Physics "+y+", "+s2+", nobelprize.org.";const B15_AME="M. Wang, W. J. Huang, F. G. Kondev, G. Audi and S. Naimi, Chinese Physics C 45, 030003 (2021).";const B15_FUENTES={chispa:[B15_PDG(2026,"leptons"),"J. J. Thomson, Philosophical Magazine 44, 293 (1897)."],antichispa:[B15_PDG(2026,"leptons"),"C. D. Anderson, Physical Review 43, 491 (1933)."],neutrino:[B15_PDG(2026,"neutrino properties"),"F. Reines and C. L. Cowan, Nature 178, 446 (1956)."],muon:[B15_PDG(2026,"leptons"),"S. H. Neddermeyer and C. D. Anderson, Physical Review 51, 884 (1937)."],jefeZ:[B15_PDG(2026,"Z boson"),"UA1 Collaboration, G. Arnison et al., Physics Letters B 126, 398 (1983)."],jefeHiggs:[B15_PDG(2026,"Higgs boson"),"ATLAS Collaboration, Physics Letters B 716, 1 (2012).","CMS Collaboration, Physics Letters B 716, 30 (2012)."],jefeTop:[B15_PDG(2026,"top quark"),"CDF Collaboration, Physical Review Letters 74, 2626 (1995).","D0 Collaboration, Physical Review Letters 74, 2632 (1995)."],pion:[B15_PDG(2026,"light unflavored mesons"),"C. M. G. Lattes, H. Muirhead, G. P. S. Occhialini and C. F. Powell, Nature 159, 694 (1947)."],kaon:[B15_PDG(2026,"strange mesons"),"G. D. Rochester and C. C. Butler, Nature 160, 855 (1947)."],jpsi:[B15_PDG(2026,"c c̄ mesons"),"J. J. Aubert et al., Physical Review Letters 33, 1404 (1974).","J. E. Augustin et al., Physical Review Letters 33, 1406 (1974)."],tetraquark:["LHCb Collaboration, Nature Physics 18, 751 (2022)."],proton:[B15_PDG(2026,"baryons"),"E. Rutherford, Philosophical Magazine 37, 581 (1919)."],neutron:[B15_PDG(2026,"baryons"),"J. Chadwick, Nature 129, 312 (1932)."],neutronLento:[B15_PDG(2026,"baryons"),B15_NOBEL(1938,"Enrico Fermi")],jefeOmega:[B15_PDG(2026,"baryons"),"V. E. Barnes et al., Physical Review Letters 12, 204 (1964)."],pentaquark:["LHCb Collaboration, Physical Review Letters 115, 072001 (2015).","LHCb Collaboration, Physical Review Letters 122, 222001 (2019)."],antiproton:[B15_PDG(2026,"baryons"),"O. Chamberlain, E. Segrè, C. Wiegand and T. Ypsilantis, Physical Review 100, 947 (1955)."],antineutron:[B15_PDG(2026,"baryons"),"B. Cork, G. R. Lambertson, O. Piccioni and W. A. Wenzel, Physical Review 104, 1193 (1956)."],jefeAntihelio:["STAR Collaboration, Nature 473, 353 (2011)."],alfa:["E. Rutherford, Philosophical Magazine 47, 109 (1899).",B15_AME],nucleo:[B15_AME],nucleoR:["E. M. Burbidge, G. R. Burbidge, W. A. Fowler and F. Hoyle, Reviews of Modern Physics 29, 547 (1957)."],jefeUranio:["O. Hahn and F. Strassmann, Naturwissenschaften 27, 11 (1939).","L. Meitner and O. R. Frisch, Nature 143, 239 (1939).","National Nuclear Data Center, ENSDF, uranium 235, nndc.bnl.gov."],jefeDucha:["P. Auger, P. Ehrenfest, R. Maze, J. Daudin and R. A. Fréon, Reviews of Modern Physics 11, 288 (1939)."],plasma:["Brookhaven National Laboratory, news release, 18 April 2005."],jefeKilonova:["LIGO Scientific Collaboration and Virgo Collaboration, Physical Review Letters 119, 161101 (2017)."]};function b15FuentesViejo(id){return(B15_FUENTES[id]||[]).slice()}function  b15DeViejo(id) { const V = B15_VIEJOS[id], F = FICHAS[id], KD = typeof enteDatos === 'function' ? enteDatos(id) : null;
  if (KD) { const A = KD.A || 0; return Object.assign({}, KD, { id, clave: id, viejo: true, n: F.n, real: KD.real || F.real, papel: KD.papel || V.p || 'normal', nivel: KD.nivel || bDonde(id), monstruo: id, anio: V.a, nuc: A >= 2 && typeof KD.carga === 'number' ? [Math.abs(KD.carga), A - Math.abs(KD.carga)] : V.nuc || null,
    espin: typeof ESPIN !== 'undefined' && ESPIN[id] || null, decay: KD.decay || [], pruebas: KD.pruebas || b15PruebasViejo(id), tabs: null, fuentes: b15FuentesViejo(id) }); }      /* la física de los 28 es la del kit, KIT28 */
  return { id, clave: id, viejo: true, familia: V.f, papel: V.p || 'normal', nivel: bDonde(id), n: F.n, real: F.real, simbolo: V.s, carga: V.q, cargaTxt: V.ct || null, masaMeV: V.m, vidaS: V.v, quarks: V.qk || [], sabor: V.sab || null, anti: !!V.anti, gemelo: V.gem || null, monstruo: id, nuc: V.nuc || null, anio: V.a,
    espin: typeof ESPIN !== 'undefined' && ESPIN[id] || null, decay: (V.dec || []).map(d => ({ p: d[0], productos: d[1], rot: d[2] })), pruebas: b15PruebasViejo(id), tabs: null, fuentes: b15FuentesViejo(id) }; }
function b15PruebasViejo(k) { const out = {}, ef = (mu) => mu === undefined || mu === null ? null : mu <= 0 ? 'atraviesa' : mu < 0.75 ? 'poco' : mu < 1.75 ? 'normal' : 'doble';
  [['foton', 0], ['gluon', 1]].forEach(([q, i]) => { const e = ef(typeof TABLA !== 'undefined' && TABLA[i] ? TABLA[i][k] : undefined); if (e) out[q] = { efecto: e, linea: B15_LINEA[q][e] }; });
  const w = b15SecW(k), cambia = typeof PAREJA !== 'undefined' && PAREJA[k]; out.w = { efecto: cambia || (w && !/^(nothing|nada)/i.test(trK(w))) ? 'transforma' : 'normal', linea: w || (cambia ? B15_LINEA.w.transforma : B15_LINEA.w.normal) }; return out; }
// La primera frase de la sección de la W de la ficha vieja, ya en inglés.
function b15SecW(k) { const B = BESTIARIO[k]; if (!B || !B.rompe) return null; const s = B.rompe.find(q => /^\*?(la w|the w)$/i.test(q[0])); return s && s[2] ? b15Frases(trK(s[2]))[0] : null; }
const b15Frases = (s) => String(s || '').split(/(?<=[.!?])\s+(?=\S)/).filter(Boolean);
// La lista entera, por familia, nivel de aparición y masa. Las armas (nivel 0) van primero en su familia.
function b15Lista() { b15Reset(); if (B15.lista) return B15.lista; const E = b15E2(), fi = (f) => Math.max(0, B15_FAM.findIndex(q => q.id === f));
  const vis = typeof enteLista === 'function' ? enteLista() : Object.keys(E).filter(k => !E[k].oculto), ids = vis.concat(Object.keys(B15_VIEJOS).filter(k => FICHAS[k] && ORDEN_FICHAS.includes(k) && !B15.tapa[k]));
  const L = ids.map(fichaE).filter(Boolean), mm = (F) => typeof F.masaMeV === 'number' ? F.masaMeV : 1e99;
  L.sort((a, b) => fi(a.familia) - fi(b.familia) || (a.nivel || 0) - (b.nivel || 0) || mm(a) - mm(b));
  return (B15.lista = L); }
function b15DeFam(i) { const f = B15_FAM[i].id; return b15Lista().filter(F => F.familia === f); }
function b15FamDe(id) { const F = fichaE(id); return F ? Math.max(0, B15_FAM.findIndex(q => q.id === F.familia)) : 0; }
function bClave(id) { const F = fichaE(id); return F ? F.clave : id; }
// Lo que sabes de un ente. Las armas las llevas tú y están abiertas enteras.
function bNivelE(F, g) { if (!F) return 0; if (F.papel === 'arma') return 3; return univel(F.clave, g); }
function b15Stats(F, g) { const c = g.cuaderno, k = F.clave; return { vistos: c.vistos[k] || 0, medidos: c.medidos[k] || 0, decaidos: (c.decaidos || {})[k] || 0, cambiados: (c.cambiados || {})[k] || 0, nivel: bNivelE(F, g), nombre: g.nombre || '' }; }
// ----- lo que va al guardado -----
// cuaderno.frags[n] vale 1 si el fragmento está abierto y 2 si ya se leyó en el cuaderno. cuaderno.sellos[clave] es el último sello estampado.
function b15Frag(F) { const C = F && F.tabs && F.tabs.caso; return C && C.frag && C.frag.n ? C.frag : null; }
function bFragsSync(g) { const c = g.cuaderno; c.frags = c.frags || {}; c.sellos = c.sellos || {};
  for (const F of b15Lista()) { const fr = b15Frag(F); if (!fr) continue; let ab = bNivelE(F, g) >= 3; if (typeof fr.abre === 'function') { try { ab = !!fr.abre(g); } catch (e) { ab = false; } } if (ab && !c.frags[fr.n]) c.frags[fr.n] = 1; } }
function bAbre(ui, g) { b15Reset(); bFragsSync(g); const L = b15Lista(), nu = L.find(F => g.cuaderno.nuevos && g.cuaderno.nuevos[F.clave]), F = nu || fichaE(ui.ficha) || L.find(q => bNivelE(q, g) > 0) || L[0];
  ui.ficha = F ? F.id : null; ui.bFam = F ? b15FamDe(F.id) : 0; ui.bVer = 0; ui.bVis = nu ? 0 : ui.bVis || 0; ui.foco = F ? 'ficha_' + F.id : 'volver'; ui.bTl = null; }
function bAbreFicha(ui, g, id) { const F = fichaE(id); if (!F) return; const c = g.cuaderno; c.sellos = c.sellos || {}; bFragsSync(g);
  if (ui.ficha !== id && typeof vitrinaReinicia === 'function') vitrinaReinicia(id); if (ui.ficha !== id && typeof B16 !== 'undefined') B16.sq = null; ui.ficha = id; ui.bVer = 1; ui.bMas = 0; ui.bFam = b15FamDe(id); ui.foco = 'ficha_' + id; ui.tabF = 0; ui.bAbre = 0; ui.bRes = null; ui.bDet = 0; ui.bClave = null; delete c.nuevos[F.clave];
  const nv = bNivelE(F, g), s0 = c.sellos[F.clave] || 0; if (nv > s0 && F.papel !== 'arma') { ui.bSello = { id, de: s0, a: nv, t0: ui.t + 0.3 }; c.sellos[F.clave] = nv; } else ui.bSello = null; }

// ----- piezas de dibujo comunes -----

const b15ColQ = (q) => { const B = typeof BIBLIA !== 'undefined' && BIBLIA.carga; return q === null || q === undefined || !q ? (B ? B.neu.luz : K.gris) : q < 0 ? (B ? B.neg.luz : K.azul) : (B ? B.pos.luz : K.naranja); };
function b15tx(s, x, y, tam, col, al, fu, it) { if (!it) return ktx(s, x, y, tam, col, al, fu); const ctx = UI_CTX; s = trK(s); ctx.font = 'italic ' + kfu(tam, fu); ctx.textAlign = al || 'left'; ctx.fillStyle = col; ctx.fillText(s, x, y); return ctx.measureText(s).width; }
// El texto de un símbolo. '‾' delante pide una raya encima de todo, la de la antimateria.
const b15SimTxt = (s) => String(s || '').replace(/^‾/, '');
// La chapa del símbolo. Contorno del color de su carga y doble si la carga es dos (biblia, código de color).
function b15Chapa(s, x, y, q, o) { o = o || {}; const ctx = UI_CTX, t = b15SimTxt(s), tam = o.tam || 13, w = Math.ceil(kancho(t, tam, 'ChakraB')) + 14, h = tam + 8, col = o.col || b15ColQ(q), al = o.al === 'right' ? x - w : o.al === 'center' ? x - w / 2 : x;
  kpoli(al - 2, y - 2, w + 4, h + 4, 4, 0); ctx.fillStyle = K.borde; ctx.fill(); kpoli(al, y, w, h, 4, 0); ctx.fillStyle = col; ctx.fill(); kpoli(al + 2, y + 2, w - 4, h - 4, 3, 0); ctx.fillStyle = o.fondo || '#0b1232'; ctx.fill();
  if (Math.abs(q || 0) === 2) { kpoli(al + 4, y + 4, w - 8, h - 8, 2, 0); ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.stroke(); }
  ktx(t, al + w / 2, y + 4, tam, '#ffffff', 'center', 'ChakraB'); if (/^‾/.test(s)) { ctx.fillStyle = '#ffffff'; const tw = kancho(t, tam, 'ChakraB'); ctx.fillRect(Math.round(al + w / 2 - tw / 2), y + 3, Math.round(tw), 1); }
  return w; }
// El dibujo de cada familia (b15Glifo) se quitó. Ninguna etiqueta de categoría lleva símbolo, solo el nombre
// Las fichas de los quarks. Color de carga por posición, el antiquark en anillo con el anticolor, y la letra del sabor dentro (biblia, código de color).
const B15_QCOL = { R: '#ff4538', G: '#45d466', B: '#4785ff', r: '#38f0ff', g: '#ff45e0', b: '#ffe045' };
const B15_SABOR = { s: '#a46cff', c: '#2fd0c0', b: '#3a5cff', t: '#ffc23a' };
function b15QCols(qs) { if (typeof kitColoresQuarks === 'function') { try { const Q = kitColoresQuarks(qs); if (Q && Q.length === qs.length) return Q.map(q => q.col); } catch (e) { } } let k = 0, j = 0; return qs.map(q => b15EsAnti(q) ? B15_QCOL['rgb'[j++ % 3]] : B15_QCOL['RGB'[k++ % 3]]); }
const b15EsAnti = (q) => /[\u0304\u0305]/.test(String(q).normalize('NFD'));
function b15Fmt(v, uni) { if (v === null || v === undefined || !(v > 0)) return uni === 'MeV' ? 'no single mass' : 'no single lifetime'; if (v === Infinity) return 'stable';
  if (uni === 'MeV' && typeof kitMasaTxt === 'function' && v <= 1e7) return kitMasaTxt(v); if (uni !== 'MeV' && typeof kitVidaTxt === 'function') return kitVidaTxt(v);
  if (uni === 'MeV') { const t = [[1e6, 'TeV'], [1e3, 'GeV'], [1, 'MeV'], [1e-3, 'keV'], [1e-6, 'eV']]; if (v > 1e7) return 'off the scale'; for (const [k, u] of t) if (v >= k || u === 'eV') { const z = v / k; return String(z >= 100 ? Math.round(z) : z >= 10 ? z.toFixed(1) : z.toPrecision(3)).replace(/\.0+$/, '') + ' ' + u; } }
  const t = [[3.156e16, 'billion years'], [3.156e7, 'years'], [86400, 'days'], [60, 'minutes'], [1, 's'], [1e-3, 'ms'], [1e-6, 'µs'], [1e-9, 'ns'], [1e-12, 'ps'], [1e-15, 'fs'], [1e-18, 'as'], [1e-21, 'zs'], [1e-24, 'ys']];
  for (const [k, u] of t) if (v >= k || u === 'ys') { const z = v / k; return String(z >= 100 ? Math.round(z) : z >= 10 ? z.toFixed(1) : z.toPrecision(2)).replace(/\.0+$/, '') + ' ' + u; } return String(v); }

// ----- el panel que se desliza, ahora para cualquier lista de piezas -----
// Las piezas que apuntan zonas van después de la zona de arrastre, así un toque abre y un arrastre lee.
function b15Panel(ui, clave, piezas, x, y, w, h, o) {
  o = o || {}; const ctx = UI_CTX, total = piezas.reduce((a, p) => a + p.h, 0), max = Math.max(0, total - h);
  if (ui.bClave !== clave) { ui.bClave = clave; ui.despF = ui.despMeta = o.ir ? clamp(o.ir, 0, max) : 0; ui.despVel = 0; ui.bArr = null; }
  if (o.ve !== undefined) { const a = o.ve, b = o.ve + (o.veH || 40); if (a < (ui.despMeta || 0)) ui.despMeta = a; else if (b > (ui.despMeta || 0) + h) ui.despMeta = b - h; }      /* el elegido con teclado siempre a la vista */
  bmueve(ui, max); ui.bVista = h; const s = Math.round(ui.despF || 0), mueve = !!ui.bArr || Math.abs((ui.despMeta || 0) - (ui.despF || 0)) > 0.6 || Math.abs(ui.despVel || 0) > 8;
  kzona('lee', x, y, w + 12, h, 'lee');
  ctx.save(); ctx.beginPath(); ctx.rect(x - 4, y - 2, w + 8, h + 4); ctx.clip();
  let yy = y - s; piezas.forEach((p, i) => { const a = yy, b = yy + p.h; yy = b; if (!p.pinta || b <= y - 2 || a >= y + h + 2) return;
    let entera = a >= y - 1 && b <= y + h + 1; if (entera && p.sec) { let fin = b; for (let j = i + 1; j < piezas.length && !piezas[j].pinta; j++) fin += piezas[j].h; const q = piezas.slice(i + 1).find(z => z.pinta); if (q) entera = fin + q.h <= y + h + 1; }
    const ver = entera ? 1 : mueve ? 0.3 : 0; if (!ver && !p.fondo) return; ctx.save(); if (!p.fondo) ctx.globalAlpha *= ver; p.pinta(x, a, ver); ctx.restore(); });      /* ver 1 entera, 0.3 asomando mientras se mueve, 0 quieta y cortada */      /* quieto, solo lo que cabe entero */
  ctx.restore();
  if (max > 0) { const bx = x + w + 6, th = Math.max(18, Math.round(h * h / total)), ty = y + Math.round((h - th) * s / max); ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fillRect(bx, y, 4, h); ctx.fillStyle = K.azul; ctx.fillRect(bx, ty, 4, th); }
  return { total, max, s }; }

// ----- los textos de la ficha, con una sola forma para los ente2 y para los 28 de hoy -----
// Una sección es { tit, nv, juega, pars }. nv es el nivel que la abre. 1 visto, 2 medido, 3 analizado.
function b15Sec(s, nv) { if (!Array.isArray(s)) return { tit: '', nv, juega: false, pars: [String(s)] }; let t = String(s[0] || ''), n = nv, p = s.slice(1); if (typeof s[1] === 'number') { n = Math.max(1, s[1]); p = s.slice(2); } const j = t[0] === '*'; return { tit: j ? t.slice(1) : t, nv: n, juega: j, pars: p.map(String) }; }
const b15EsHist = (t) => /descubri|histor|revolution|discover/i.test(t);
function b15Textos(F, g) {
  const st = b15Stats(F, g);
  if (!F.viejo) { const T = F.tabs || {}, C = T.caso || {}, H = T.history || {}; let tu = C.tu; if (typeof tu === 'function') { try { tu = tu(st); } catch (e) { tu = null; } }
    return { caso: { cab: C.cab || 'CASE FILE ' + b15SimTxt(F.simbolo) + '.', vis: C.vis || '', varela: C.varela || '', souto: C.souto || '', tu: tu || b15TuAuto(st), frag: b15Frag(F) },
      physics: (T.physics || []).map((s, i) => b15Sec(s, i ? 2 : 1)), hall: (T.hall || []).map(s => b15Sec(s, 1)),
      history: { fecha: H.fecha || '', quien: H.quien || '', donde: H.donde || '', imagen: H.imagen || '', txt: (H.txt || []).map((p, i) => ({ nv: i ? 3 : 2, p: String(p) })) },
      rigour: { real: (T.rigour && T.rigour.real) || [], game: (T.rigour && T.rigour.game) || [] } }; }
  const B = BESTIARIO[F.id] || {}, Fi = FICHAS[F.id] || {}, real = B.real || [], sala = B.sala || [], rompe = B.rompe || [], rigor = B.rigor || [], tr1 = (s) => trK(String(s || ''));
  const hist = real.filter(s => b15EsHist(s[0])), idx = b15Lista().filter(q => q.familia === F.familia).indexOf(F) + 1;
  const dos = (secs) => { const s = secs && secs[0]; return s ? b15Frases(tr1(s[2])).slice(0, 2).join(' ') : ''; };
  return { caso: { cab: 'CASE FILE ' + b15SimTxt(F.simbolo) + ' ' + String(Math.max(1, idx)).padStart(2, '0') + '. NIGHT ' + Math.max(1, F.nivel || 1) + '. HALL B.', vis: dos(sala), varela: dos(real.filter(s => !b15EsHist(s[0]))), souto: tr1(Fi.aviso || Fi.truco || ''), tu: b15TuAuto(st), frag: null },
    physics: real.filter(s => !b15EsHist(s[0])).map(s => b15Sec(s, 1)).concat(rompe.filter(s => /^\*?(por qué|why)/i.test(s[0])).map(s => b15Sec(s, 1))).map(s => Object.assign(s, { nv: Math.max(1, s.nv) })),
    hall: sala.map(s => b15Sec(s, 1)).concat(rompe.filter(s => !/^\*?(por qué|why)/i.test(s[0])).map(s => Object.assign(b15Sec(s, 2), { nv: 2 }))).map(s => Object.assign(s, { nv: Math.max(1, s.nv) })),
    history: { fecha: F.anio ? String(F.anio) : '', quien: '', donde: '', imagen: '', txt: [].concat(...hist.map(s => s.slice(2))).map((p, i) => ({ nv: i ? 3 : 2, p: tr1(p) })) },
    rigour: { real: [].concat(...rigor.filter(s => !/simplific/i.test(s[0])).map(s => s.slice(2).map(tr1))), game: [].concat(...rigor.filter(s => /simplific/i.test(s[0])).map(s => s.slice(2).map(tr1))) } };
}
// Tu nota sale de tus datos de verdad (biblia, el lore).
function b15TuAuto(st) { if (!st || !st.vistos) return ''; const v = st.vistos, m = st.medidos, vez = (n) => n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times';
  let s = 'Seen ' + vez(v) + '. Measured ' + vez(m) + '.'; if (st.decaidos) s += ' I watched it decay ' + vez(st.decaidos) + '.'; if (st.cambiados) s += ' I changed it with the W ' + vez(st.cambiados) + '.'; if (!m) s += ' Not one clean measurement yet.'; else if (m >= UMBRAL_ANALIZADO) s += ' Enough data to sign the file.'; return s; }




// ----- la vitrina -----
// Manda la del kit (vitrinaPinta). Si no está o falla, una peana con el retrato de la sala y el destello de la última prueba.
// El encuadre. Una regla para todos. La caja es la del cuerpo real del dibujo en los estados que se ven en bucle (pose, avanza, avisa y recibe),
// medida píxel a píxel con kitCrudo en diez momentos de cada uno. Cada borde es el que cubre el 85 % de esos cuarenta momentos, más la pose quieta del kit.
// Así una estela que asoma a ratos (la del electrón al andar) no encoge a nadie. Los efectos del ataque (la chispa del abanico, la onda del π⁰, la traza del kaón) no cuentan.
// La escala es la mayor que cabe con margen, con un tope para que los pequeños no se pixelen de más, y se ajusta a cuartos de píxel.
const B17 = { caja: {} }, B17_EST = ['pose', 'avanza', 'avisa', 'recibe'], B17_TOPE = { carta: 3, ficha: 4 };
function b17Caja(id) { if (B17.caja[id]) return B17.caja[id]; const F = enteDatos(id), md = vitMide(id), U = Object.assign({}, md.bb), V = (F && F.vitrina) || {}, L = { x0: [], x1: [], y0: [], y1: [] };
  for (const e of B17_EST) { const d = e === 'pose' ? 3 : (V.dur && V.dur[e]) || (BIBLIA.dur && BIBLIA.dur[e]) || 1; for (let i = 0; i < 10; i++) { const te = d * i / 10; let R = null; try { R = kitCrudo(id, e, te, { t: te }); } catch (q) { R = null; } const b = R && R.bb; if (b) for (const k in L) L[k].push(b[k]); } }
  // Las ocho direcciones también caben. Pose y andar en las cinco vistas, y su espejo
  if (F && (F.vistas || F.gemelo)) for (const g of [0, 45, 135, 180, 225, 270, 315]) for (const [e, te] of [['pose', 0.3], ['pose', 1.6], ['avanza', 0.2], ['avanza', 0.9]]) { let R = null; try { R = kitCrudo(id, e, te, { t: te, g }); } catch (q) { R = null; } const b = R && R.bb; if (b) for (const k in L) L[k].push(b[k]); }
  if (L.x0.length) { const q = (a, menor) => { a.sort((u, v) => menor ? u - v : v - u); return a[Math.floor(a.length * 0.15)]; }; U.x0 = Math.min(U.x0, q(L.x0, 1)); U.x1 = Math.max(U.x1, q(L.x1, 0)); U.y0 = Math.min(U.y0, q(L.y0, 1)); U.y1 = Math.max(U.y1, q(L.y1, 0)); }
  const H = 2, cx = (md.bb.x0 + md.bb.x1) / 2;      /* H es el filo de la silueta, dos texeles por lado. cx es el centro que usa el kit para colocar el cuerpo */
  return (B17.caja[id] = { x0: U.x0 - H, x1: U.x1 + H, y0: U.y0 - H, y1: Math.max(U.y1, 0) + H, half: Math.max(cx - U.x0, U.x1 - cx) + H }); }
// El rumbo de ocho del ente en la ficha (0 de espaldas, 90 a la derecha, 180 de frente).
// Entra de tres cuartos de frente, espera un poco y gira despacio, 45 grados cada 1,3 s. Arrastrar la escena lo gira con la mano, como el físico
// en Character (UI.pjAng y UI.tPj, que mueve principal.js con la zona giraPj). Al soltar se queda 2,5 s y sigue girando desde ahí.
function b8Rumbo(ui, id) { const t = ui.t; let R = B16.r8; if (!R || R.id !== id) { R = B16.r8 = { id, tl: t }; ui.pjAng = -Math.PI / 4; ui.tPj = t - 1.2; }
  const dt = Math.max(0, Math.min(0.1, t - R.tl)); R.tl = t; if (t - (ui.tPj === undefined ? -9 : ui.tPj) > 2.5) ui.pjAng = (ui.pjAng || 0) + dt * 0.6;
  const i8 = ((Math.round((ui.pjAng || 0) / (Math.PI / 4)) % 8) + 8) % 8; return (180 + i8 * 45) % 360; }
// Las cartas del índice giran todas a la vez, más despacio, 45 grados cada 2 s desde tres cuartos de frente
const b8Carta = (t) => (135 + 45 * Math.floor(Math.max(0, t) / 2)) % 360;
const b17Ajusta = (e) => e >= 2 ? Math.floor(e) : e >= 1 ? Math.floor(e * 4) / 4 : e;
// Dónde y a qué escala va el ente en una caja. En carta y silueta el cuerpo va centrado en los dos ejes. En la ficha el pie queda en su suelo (0.8 o 0.84 del alto).
// Devuelve { e, y, h } para pasar a vitrinaPinta. y y h se estiran para que el pie del kit (y + 0.84 h o 0.8 h) caiga donde toca y su recorte no corte nada. Quien llama recorta a su caja.
// La caja de la pose. Las cartas del indice y las miniaturas solo ensenan al ente quieto, girando. Su caja es la de esa pose
// en las direcciones que se ven, entera. Con la caja grande de b17Caja, que cuenta la estela al andar y el aviso, el chorro salia a un lado y los altos, cortados.
// cx es el centro que usa el kit para colocar el cuerpo: con el se centra la caja y no el eje del kit. Las medidas van hechas en ente_cajas.js (B17_POSES).
const B17P = { caja: {} };
function b17CajaPose(id) { if (B17P.caja[id]) return B17P.caja[id]; const F = enteDatos(id), md = vitMide(id), U = Object.assign({}, md.bb), gs = [undefined, 0, 45, 90, 135, 180, 225, 270, 315];      /* las cartas giran siempre, tenga o no vistas propias el ente */
  for (const g of gs) for (const te of [0.2, 0.9, 1.6, 2.3]) { let Rk = null; try { Rk = kitCrudo(id, 'pose', te, g === undefined ? { t: te } : { t: te, g }); } catch (q) { Rk = null; } const b = Rk && Rk.bb; if (b) { U.x0 = Math.min(U.x0, b.x0); U.x1 = Math.max(U.x1, b.x1); U.y0 = Math.min(U.y0, b.y0); U.y1 = Math.max(U.y1, b.y1); } }
  const H = 2; return (B17P.caja[id] = { x0: U.x0 - H, x1: U.x1 + H, y0: U.y0 - H, y1: U.y1 + H, cx: (md.bb.x0 + md.bb.x1) / 2 }); }
// Las cartas y las miniaturas se pintan en un lienzo aparte y se guardan (el indice iba a tirones y las miniaturas salian cortadas o a un lado).
// 1. Cada una se vuelve a pintar solo de vez en cuando, mas espaciado cuanto mas cuesta, y nunca todas en el mismo fotograma. La que cuesta mas de 25 ms, como la gota, se queda quieta.
// 2. El lienzo es el doble de la caja. Tras pintar se mira donde han caido de verdad los pixeles. Si el dibujo se sale de la ventana del centro, la camara lo sigue,
//    y si no cabe, la escala baja. Asi el ente sale siempre entero y centrado, aunque se mueva por su carril (el chorro) o su caja medida no coincida con lo que se pinta.
const B17_CACHE = new Map(), B17_BF = 1.5; let B17_CN = 0;      // B17_BF: el lienzo mide vez y media la caja, un cuarto de margen por cada lado
function b15VitCache(ctx, F, x, y, w, h, t, modo) {
  try {
    if (typeof document === 'undefined') return false;
    const BF = B17_BF, m = ctx.getTransform(), k = Math.max(0.5, Math.hypot(m.a, m.b)), W = Math.max(2, Math.round(BF * w * k)), Hh = Math.max(2, Math.round(BF * h * k)), key = F.id + '|' + modo + '|' + W + 'x' + Hh, cw = BF * w / 2, chh = BF * h / 2;
    let Q = B17_CACHE.get(key); if (Q && Q.mal) return false;
    if (!Q) { let px = 0; for (const v of B17_CACHE.values()) px += v.c ? v.c.width * v.c.height : 0; if (B17_CACHE.size > 90 || px > 2.4e7) B17_CACHE.clear();
      let Cp; try { Cp = b17CajaPose(F.id); } catch (e) { B17_CACHE.set(key, { mal: true }); return false; }
      const mg = Math.max(3, Math.round(Math.min(w, h) * 0.08)), c = document.createElement('canvas'), mc = document.createElement('canvas'); c.width = W; c.height = Hh; mc.width = Math.ceil(BF * w); mc.height = Math.ceil(BF * h);
      // los dos lienzos se leen a menudo (la vitrina lee el suyo para la silueta y aqui se mira donde cae el dibujo): en memoria, sin ir y volver a la grafica
      Q = { c, q: c.getContext('2d', { willReadFrequently: true }), mc, mq: mc.getContext('2d', { willReadFrequently: true }), tR: 0, n: 0, coste: 0, fase: (B17_CN++ % 8) / 8, mg, mw: 0, mh: 0, ox: (Cp.x0 + Cp.x1) / 2 - Cp.cx, oy: (Cp.y0 + Cp.y1) / 2, wx: cw - w / 2, wy: chh - h / 2,
        e: b17Ajusta(Math.min((w - 2 * mg) / (Cp.x1 - Cp.x0), (h - 2 * mg) / (Cp.y1 - Cp.y0), B17_TOPE.carta)) };
      B17_CACHE.set(key, Q); }
    // El ritmo va por el reloj y no por t: la misma carta puede llegar aqui con dos t distintos en un fotograma y se repintaba cada vez.
    const ahora = performance.now(), fijo = Q.coste > 25, per = Math.max(1000 / 15, Q.coste * 25), toca = Q.n < 2 || (!fijo && (Q.n < 3 || ahora - Q.tR >= per));
    if (toca) { const t0 = ahora, q = Q.q, e = Q.e; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W, Hh); q.setTransform(W / (BF * w), 0, 0, Hh / (BF * h), 0, 0); q.imageSmoothingEnabled = false;
      try { q.save(); vitrinaPinta(F.id, q, Math.round(-Q.ox * e), Math.round(chh - Q.oy * e) - Math.round(BF * h * 0.84), BF * w, BF * h, t, modo, { escala: e, g: b8Carta(t) }); q.restore(); } catch (err) { Q.mal = true; return false; }
      if (Q.n < 3 || Q.n % 3 === 0) {      // donde han caido los pixeles, mirado a un pixel virtual. Las tres primeras veces y luego una de cada tres
        const mq = Q.mq, mw = Q.mc.width, mh = Q.mc.height; mq.clearRect(0, 0, mw, mh); mq.drawImage(Q.c, 0, 0, mw, mh); const D = mq.getImageData(0, 0, mw, mh).data; let x0 = mw, x1 = -1, y0 = mh, y1 = -1;
        for (let jj = 0, o = 3; jj < mh; jj++) for (let ii = 0; ii < mw; ii++, o += 4) if (D[o] > 40) { if (ii < x0) x0 = ii; if (ii > x1) x1 = ii; if (jj < y0) y0 = jj; if (jj > y1) y1 = jj; }
        if (x1 >= x0) { x1++; y1++; const cxb = (x0 + x1) / 2, cyb = (y0 + y1) / 2, mg = Q.mg, xa = cw - w / 2, xb = cw + w / 2, ya = chh - h / 2, yb = chh + h / 2; Q.mw = Math.max(Q.mw, (x1 - x0) / e); Q.mh = Math.max(Q.mh, (y1 - y0) / e);
          const cabeX = x1 - x0 <= w - 2 * mg + 1, cabeY = y1 - y0 <= h - 2 * mg + 1;
          if (Q.n < 2 || !cabeX) Q.ox += (cxb - cw) / e; else if (x0 < xa + 1) Q.ox += (x0 - xa - mg) / e; else if (x1 > xb - 1) Q.ox += (x1 - xb + mg) / e;      // la camara sigue al dibujo solo cuando se sale de la ventana
          if (Q.n < 2 || !cabeY) Q.oy += (cyb - chh) / e; else if (y0 < ya + 1) Q.oy += (y0 - ya - mg) / e; else if (y1 > yb - 1) Q.oy += (y1 - yb + mg) / e;
          { const ideal = b17Ajusta(Math.min((w - 2 * mg) / Q.mw, (h - 2 * mg) / Q.mh, B17_TOPE.carta)); Q.e = Q.n < 2 ? ideal : Math.min(e, ideal); }      // las dos primeras veces la escala se ajusta a lo que se ve. Despues solo baja
          Q.wx = Math.max(0, Math.min(BF * w - w, cabeX && x0 >= xa && x1 <= xb ? xa : cxb - w / 2)); Q.wy = Math.max(0, Math.min(BF * h - h, cabeY && y0 >= ya && y1 <= yb ? ya : cyb - h / 2)); } }      // la ventana que se copia: la del centro, o la que rodea al dibujo si este se ha ido
      const ms = performance.now() - t0; if (Q.n === 1) Q.coste = ms; else if (Q.n > 1) Q.coste = Q.coste * 0.7 + ms * 0.3;      /* la primera vez no cuenta: carga cosas que luego ya estan */
      Q.tR = Q.n === 2 ? ahora - Q.fase * Math.max(1000 / 15, Q.coste * 25) : ahora; Q.n++; }
    const sm = ctx.imageSmoothingEnabled, kx = W / (BF * w), ky = Hh / (BF * h); ctx.imageSmoothingEnabled = false; ctx.drawImage(Q.c, Math.round(Q.wx * kx), Math.round(Q.wy * ky), Math.round(w * kx), Math.round(h * ky), x, y, w, h); ctx.imageSmoothingEnabled = sm; return true;
  } catch (e) { return false; }
}
function b17Marco(id, x, y, w, h, modo) { if (modo === 'carta' || modo === 'sil') { const Cp = b17CajaPose(id), m = Math.max(3, Math.round(Math.min(w, h) * 0.08)), e = b17Ajusta(Math.min((w - 2 * m) / (Cp.x1 - Cp.x0), (h - 2 * m) / (Cp.y1 - Cp.y0), B17_TOPE.carta)), pie = y + h / 2 - (Cp.y0 + Cp.y1) / 2 * e, hh = 4 * h; return { e, y: Math.round(pie) - Math.round(hh * 0.84), h: hh, pie, dx: Math.round((Cp.cx - (Cp.x0 + Cp.x1) / 2) * e) }; } const C = b17Caja(id);
  const k = modo === 'fsil' ? 0.84 : 0.8, pie = y + Math.round(h * k), m = Math.max(8, Math.round(h * 0.05)), mov = Math.round(w * 0.06);      /* mov es lo que se mueve al andar y al atacar */
  const e = b17Ajusta(Math.min((w / 2 - m - mov) / C.half, (pie - y - m) / -C.y0, C.y1 > 2 ? (y + h - pie - 2) / C.y1 : 99, B17_TOPE.ficha)); return { e, y, h, pie }; }
function b15Vit(F, x, y, w, h, t, modo, ui) { if (typeof vitrinaPinta === 'function') { const ctx = UI_CTX; if ((modo === 'carta' || modo === 'sil') && b15VitCache(ctx, F, x, y, w, h, t, modo)) return; ctx.save(); try { const P = b17Marco(F.id, x, y, w, h, modo); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); vitrinaPinta(F.id, ctx, x + (P.dx || 0), P.y, w, P.h, t, modo, { escala: P.e, g: b8Carta(t) }); ctx.restore(); return; } catch (e) { ctx.restore(); if (!B15.avisado) { B15.avisado = 1; try { console.warn('[coq] vitrina ' + F.id + ' ' + e.message); } catch (q) { } } } }
  b15VitBase(F, x, y, w, h, t, modo, ui); }
function b15VitBase(F, x, y, w, h, t, modo, ui) { const ctx = UI_CTX, col = B15_FAM[b15FamDe(F.id)].col, sil = modo === 'sil', det = modo === 'detector', pie = y + Math.round(h * 0.8), cx = x + Math.round(w * (modo === 'carta' ? 0.5 : 0.44));
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  if (det) { ctx.fillStyle = '#02040e'; ctx.fillRect(x, y, w, h); const ox = x + w / 2, oy = y + h / 2, R = Math.min(w, h) * 0.46; [[1, '#1a2a5a'], [0.78, '#3a1a2a'], [0.5, '#123a2a'], [0.22, '#2a2a4a']].forEach(([k, c]) => { ctx.strokeStyle = c; ctx.lineWidth = Math.max(4, R * 0.12); ctx.beginPath(); ctx.arc(ox, oy, R * k, 0, 6.2832); ctx.stroke(); });
    const n = 5 + (F.decay && F.decay[0] ? F.decay[0].productos.length : 2); for (let i = 0; i < n; i++) { const a = i * 2.4 + 0.3, cu = (i % 2 ? 1 : -1) * 0.8 / R, L = R * (0.5 + (i % 3) * 0.25); ctx.strokeStyle = i % 3 ? K.amarillo : K.azul; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.quadraticCurveTo(ox + Math.cos(a) * L * 0.5 + Math.cos(a + 1.57) * cu * L * L * 0.3, oy + Math.sin(a) * L * 0.5 + Math.sin(a + 1.57) * cu * L * L * 0.3, ox + Math.cos(a) * L, oy + Math.sin(a) * L); ctx.stroke(); }
    ctx.fillStyle = '#ffffff'; ctx.fillRect(ox - 2, oy - 2, 4, 4); ctx.restore(); return; }
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#060a22'); g.addColorStop(0.62, '#0c1440'); g.addColorStop(1, '#141f5a'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = col; ctx.globalAlpha = 0.16; ctx.lineWidth = 1; for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(cx + i * w * 0.05, pie - h * 0.18); ctx.lineTo(cx + i * w * 0.16, y + h); ctx.stroke(); } for (let j = 0; j < 4; j++) { const yy = pie - h * 0.18 + Math.pow(j / 3, 1.6) * (y + h - pie + h * 0.18); ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke(); } ctx.globalAlpha = 1;
  const k = F.monstruo || F.id, puede = typeof FICHAS !== 'undefined' && FICHAS[k] && typeof bRetrato === 'function';
  ctx.fillStyle = 'rgba(2,4,14,0.55)'; ctx.beginPath(); ctx.ellipse(cx, pie, w * 0.16, Math.max(3, h * 0.03), 0, 0, 6.2832); ctx.fill();
  if (puede) bRetrato(k, cx, pie, w * (modo === 'carta' ? 0.86 : 0.56), h * 0.72, { sil, filo: col, t, max: modo === 'carta' ? 3 : 6 });
  if (modo !== 'carta' && !sil) { const dx = x + w * 0.84, dy = pie; ctx.fillStyle = 'rgba(2,4,14,0.5)'; ctx.beginPath(); ctx.ellipse(dx, dy, 10, 3, 0, 0, 6.2832); ctx.fill(); ctx.fillStyle = '#c9b48a'; ctx.fillRect(dx - 6, dy - 30, 12, 24); ctx.fillStyle = '#8a7652'; ctx.fillRect(dx - 1, dy - 6, 2, 6); ctx.fillStyle = '#e8d8b0'; ctx.beginPath(); ctx.arc(dx, dy - 36, 7, 0, 6.2832); ctx.fill(); ctx.fillStyle = K.borde; ctx.fillRect(dx - 3, dy - 37, 2, 2); ctx.fillRect(dx + 2, dy - 37, 2, 2); }      /* el muñeco del becario, de prácticas para las pruebas */
  const R = ui && ui.bRes, u = R ? (ui.t - R.t0) : 9; if (R && u < 1.6 && !sil && modo !== 'carta') { const fz = { foton: K_FZ[0], gluon: K_FZ[1], w: K_FZ[2] }[R.que], cy = pie - h * 0.3;
    if (fz) { const a = clamp(1 - u / 1.2, 0, 1), pasa = R.ef === 'atraviesa'; ctx.globalAlpha = a; ctx.fillStyle = fz; ctx.fillRect(x, cy - 2, (pasa ? w : cx - x) * clamp(u * 4, 0, 1), 4); if (!pasa && u > 0.25) { const r = (R.ef === 'doble' ? 22 : R.ef === 'poco' ? 8 : 14) * (0.6 + u); ctx.strokeStyle = fz; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.2832); ctx.stroke(); } if (R.ef === 'transforma') { ctx.strokeStyle = K.violeta; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(cx, cy, 10 + i * 8 + u * 20, 0, 6.2832); ctx.stroke(); } } ctx.globalAlpha = 1; }
    if (R.que === 'decay' && F.decay && F.decay.length) { const D = F.decay[0], n = D.productos.length; D.productos.forEach((p, i) => { const a = -1.57 + (i - (n - 1) / 2) * 0.9, r = 12 + u * 50, px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r * 0.7, Q = fichaE(p), KP = !Q && typeof kitProducto === 'function' ? kitProducto(p) : null; ctx.globalAlpha = clamp(1.6 - u, 0, 1); ctx.fillStyle = Q ? B15_FAM[b15FamDe(Q.id)].col : KP && KP.col || '#ffffff'; ctx.beginPath(); ctx.arc(px, py, 4, 0, 6.2832); ctx.fill(); ktx(Q ? b15SimTxt(Q.simbolo) : KP && KP.s || p, px, py + 6, 13, '#ffffff', 'center', 'ChakraB'); }); ctx.globalAlpha = 1; } }
  ctx.restore(); }
const b15Pct = (p) => { const v = p * 100; return (v >= 99 && v < 100 ? v.toFixed(2) : v >= 10 ? v.toFixed(0) : v >= 1 ? v.toFixed(1) : v.toPrecision(2)) + ' %'; };


// ----- el índice. Tres vistas. Familias con cartas vivas, línea del tiempo y mapa del modelo estándar -----
function b15Seg(nombres, sel, x, y, w, h, ui, idp, acc) { const ctx = UI_CTX, n = nombres.length, nat = nombres.map(s => Math.ceil(kancho(s, 13, 'Goldman')) + 20), igual = Math.floor((w - (n - 1) * 4) / n), extra = Math.max(0, (w - (n - 1) * 4 - nat.reduce((a, b) => a + b, 0)) / n), ws = nat.every(q => q <= igual) ? nat.map((q, i) => i < n - 1 ? igual : w - (n - 1) * (igual + 4)) : nat.map(q => Math.floor(q + extra)), xs = ws.map((q, i) => x + ws.slice(0, i).reduce((a, b) => a + b + 4, 0));      /* las pestañas se reparten el ancho por igual si todas caben. Si no, cada una mide lo que su nombre, así ninguna va en dos líneas */
  nombres.forEach((s, i) => { const on = i === sel, tw = ws[i], tx = xs[i], foco = ui.foco === idp + i; kpoli(tx, y, tw, h, 5, 2); ctx.fillStyle = on ? K.hielo : foco ? '#1c3c9a' : 'rgba(10,18,56,0.92)'; ctx.fill();      /* Sin raya de color en las apagadas */
    const ls = kancho(s, 13, 'Goldman') <= tw - 8 ? [s] : klineas(s, tw - 6, 13, 'Goldman'), lh = 14, y0 = y + Math.round((h - ls.length * lh) / 2) + 1; ls.forEach((l, j) => ktx(l, tx + tw / 2, y0 + j * lh, 13, on ? K.borde : K.hielo, 'center', 'Goldman'));
    uzona(idp + i, tx, y, tw + (i < n - 1 ? 4 : 0), h, acc + i); }); return { xs, ws }; }
function b15Ind(ui) { const T = ktoque(), v = clamp(ui.bVis || 0, 0, B15_VISTAS.length - 1); ui.bVis = v;
  kboton('volver', 8, 8, 76, T, 'BACK', ui, { tam: 14, accion: 'volver' });
  b15Seg(B15_VISTAS, v, 8 + 76 + 12, 8, VW - 8 - (8 + 76 + 12), T, ui, 'bvis_', 'set:bVis:');
  const y0 = 8 + T + 10; if (v === 0) b15Familias(ui, y0); else if (v === 1) b15Tiempo(ui, y0); else b15Mapa(ui, y0); }
// Un nombre en una o dos líneas, en Goldman si cabe y si no en la letra estrecha. Nunca se corta.
function b15Ajusta(s, w, n) { for (const fu of ['Goldman', 'ChakraB']) { const ls = kancho(s, 13, fu) <= w ? [trK(s)] : klineas(s, w, 13, fu); if (ls.length <= n && ls.every(l => kancho(l, 13, fu) <= w + 0.5)) return { ls, fu }; } return { ls: klineas(s, w, 13, 'ChakraB'), fu: 'ChakraB' }; }
function b15Familias(ui, y0) { const ctx = UI_CTX, g = ui.guarda, c = g.cuaderno, T = ktoque(), sw = clamp(Math.round(VW * 0.355), 220, 270), sx = 8, fi = clamp(ui.bFam || 0, 0, 7), th = Math.max(T, 50), tw = Math.floor((sw - 6) / 2), L = b15Lista();
  B15_FAM.forEach((Q, i) => { const x = sx + (i % 2) * (tw + 6), y = y0 + Math.floor(i / 2) * (th + 5), on = i === fi, foco = ui.foco === 'bfam_' + i, Ms = b15DeFam(i), vis = Ms.filter(F => bNivelE(F, g) > 0).length, nuevo = Ms.some(F => c.nuevos && c.nuevos[F.clave]);
    kcaja(x, y, tw, th, { col: on ? Q.col : foco ? K.azul : K.apagado, c: 5, sombra: on, arriba: on ? '#22307a' : K.panel, abajo: on ? '#151f5c' : K.panel2 });
    /* sin el dibujo de la familia. El nombre y debajo la cuenta, a la izquierda y en un bloque centrado en alto */
    const ls = kancho(Q.n, 13, 'Goldman') <= tw - 14 ? [Q.n] : klineas(Q.n, tw - 14, 13, 'Goldman'), cnt = vis + '/' + b17Cuentan(Ms, g).length, bh = ls.length * 14 + 16, by = y + Math.round((th - bh) / 2), mx = x + tw / 2;      /* Nombre y cuenta centrados en su caja */
    ls.forEach((l, j) => ktx(l, mx, by + j * 14, 13, on ? '#ffffff' : K.hielo, 'center', 'Goldman')); ktx(cnt, mx, by + ls.length * 14 + 2, 13, Ms.length && vis === b17Cuentan(Ms, g).length ? K.verde : vis ? K.gris : K.tenue, 'center', 'ChakraB');
    if (nuevo) { ctx.fillStyle = K.amarillo; ctx.beginPath(); ctx.arc(x + tw - 6, y + 6, 4, 0, 6.2832); ctx.fill(); } uzona('bfam_' + i, x, y, tw + 6, th + 5, 'set:bFam:' + i); });
  { let y = y0 + 4 * (th + 5) + 6; const LD = b17Cuentan(L, g), n = LD.length, nk = [1, 2, 3].map(k => LD.filter(F => bNivelE(F, g) >= k).length), filas = [['SEEN', nk[0], n, B15_SELLOS[0][1]], ['MEASURED', nk[1], n, B15_SELLOS[1][1]], ['ANALYSED', nk[2], n, B15_SELLOS[2][1]]], fh = Math.min(22, Math.floor((VH - 8 - y) / 3));      /* sin la barra FRAGMENTS */      /* el progreso por capas */
    if (fh >= 17) filas.forEach(([t, a, b, col], i) => { const yy = y + i * fh, s = a + '/' + b, ww = Math.ceil(kancho(s, 13, 'ChakraB')), lw2 = Math.ceil(kancho('MEASURED', 13, 'Goldman')) + 8, bx = sx + lw2, bw = sw - lw2 - ww - 8; ktx(t, sx, yy, 13, K.gris, 'left', 'Goldman'); ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fillRect(bx, yy + 5, bw, 6); ctx.fillStyle = col; ctx.fillRect(bx, yy + 5, Math.round(bw * (b ? a / b : 0)), 6); ktx(s, sx + sw, yy, 13, K.hielo, 'right', 'ChakraB'); }); }
  const Q = B15_FAM[fi], Ms = b15DeFam(fi), px = sx + sw + 10, pw = VW - 8 - px, py = y0, ph = VH - 8 - py, vis = Ms.filter(F => bNivelE(F, g) > 0).length;
  kcaja(px, py, pw, ph, { col: fi === 4 ? 'rojo2' : 'azul2' });      /* el título sin el dibujo de la familia delante */
  const ct = vis + ' of ' + b17Cuentan(Ms, g).length + ' seen', cw = Math.ceil(kancho(ct, 13, 'Goldman')); let tam = 22; while (tam > 15 && kancho(Q.n, tam, 'Goldman') * 1.1 > pw - 28 - cw - 20) tam--; krot(Q.n, px + 14, py + 9, tam, { col: fi === 4 ? 'rojo' : 'azul' }); ktx(ct, px + pw - 12, py + 13, 13, Ms.length && vis === b17Cuentan(Ms, g).length ? K.verde : K.gris, 'right', 'Goldman');
  const ls = klineas(Q.l, pw - 28, 13, 'ChakraB').slice(0, 2); ls.forEach((l, i) => ktx(l, px + 14, py + 38 + i * 16, 13, K.hielo, 'left', 'ChakraB'));
  const gx = px + 10, gy = py + 38 + ls.length * 16 + 8, gw = pw - 20, gh = py + ph - 8 - gy, n = Ms.length, sep = 7; if (!n) { ktx('Nothing here yet.', gx + gw / 2, gy + gh / 2 - 7, 13, K.tenue, 'center', 'ChakraB'); return; }
  let best = null; for (let cols = 1; cols <= n; cols++) { const rows = Math.ceil(n / cols), cw2 = Math.floor((gw - (cols - 1) * sep) / cols), ch = Math.floor((gh - (rows - 1) * sep) / rows), w = Math.min(cw2, Math.round(ch / 1.25), 132), h = Math.min(ch, Math.round(w * 1.6)); if (w < 56) continue; const s = w * h; if (!best || s > best.s) best = { cols, rows, w, h, s }; }
  if (!best) best = { cols: n, rows: 1, w: Math.floor((gw - (n - 1) * sep) / n), h: gh };
  const { cols, rows, w: cw3, h: ch3 } = best, oy = gy + Math.round((gh - rows * ch3 - (rows - 1) * sep) / 2);
  Ms.forEach((F, i) => { const r = Math.floor(i / cols), enF = Math.min(cols, n - r * cols), x = gx + Math.round((gw - enF * cw3 - (enF - 1) * sep) / 2) + (i - r * cols) * (cw3 + sep), y = oy + r * (ch3 + sep); b15Carta(ui, F, x, y, cw3, ch3, Q, i); }); }
// Una carta viva. La vitrina pequeña en bucle, el nombre, el símbolo, el papel y los tres sellos en pequeño.
function b15Carta(ui, F, x, y, w, h, Q, i) { const ctx = UI_CTX, g = ui.guarda, nv = bNivelE(F, g), foco = ui.foco === 'ficha_' + F.id, nuevo = g.cuaderno.nuevos && g.cuaderno.nuevos[F.clave];      /* carta limpia. El ente arriba, solo. Debajo el nombre, y abajo la chapa y tres puntos */
  kcaja(x, y, w, h, { col: foco ? K.naranja : nv ? (F.anti ? 'rojo2' : 'azul3') : K.apagado, c: 6, sombra: foco, arriba: nv ? '#1a2766' : '#0d1440', abajo: nv ? '#0c1236' : '#080d2c', brillo: false });
  const A = nv ? klineas(b16Nombre(F), w - 10, 13, 'ChakraB').slice(0, 2) : ['???'], fh = 25, nh = A.length * 15 + 4, vh = h - nh - fh - 4;
  ctx.save(); ctx.beginPath(); ctx.rect(x + 3, y + 3, w - 6, vh); ctx.clip(); b15Vit(F, x + 3, y + 3, w - 6, vh, ui.t + i * 0.37, nv ? 'carta' : 'sil', null); ctx.restore();
  A.forEach((l, j) => ktx(l, x + w / 2, y + 3 + vh + 2 + j * 15, 13, nv ? '#ffffff' : K.gris, 'center', nv ? 'ChakraB' : 'Goldman'));
  const fy = y + h - fh, dw = 26; let cw = 0; if (nv) { const sw = Math.ceil(kancho(b15SimTxt(F.simbolo), 13, 'ChakraB')) + 14; if (sw <= w - dw - 16) cw = b15Chapa(F.simbolo, x + 6, fy, F.carga, { tam: 13 }); }
  const dx = cw ? x + w - 8 - dw + 3 : x + w / 2 - 10; for (let k = 0; k < 3; k++) { ctx.fillStyle = nv > k ? B16_NIV[k][1] : K.apagado; ctx.beginPath(); ctx.arc(dx + k * 10, fy + 10, 3, 0, 6.2832); ctx.fill(); }
  if (nuevo) { ctx.fillStyle = K.amarillo; ctx.beginPath(); ctx.arc(x + w - 9, y + 9, 4, 0, 6.2832); ctx.fill(); }
  uzona('ficha_' + F.id, x, y, w, h, 'ficha:' + F.id); }
// La línea del tiempo de los hallazgos, por épocas. Se desliza y un toque abre la ficha.
function b15Tiempo(ui, y0) { const ctx = UI_CTX, g = ui.guarda, x = 8, w = VW - 16, h = VH - 8 - y0, L = b15Lista().filter(F => F.papel !== 'arma' || F.anio).slice().sort((a, b) => (a.anio || 9999) - (b.anio || 9999)), out = [], pos = {};
  kcaja(x, y0, w, h, { col: 'azul2' }); const iw = w - 34;
  let era = -1; L.forEach((F, i) => { const e = F.anio ? B15_ERAS.findIndex(E => F.anio >= E[0] && F.anio <= E[1]) : 6;
    if (e !== era) { era = e; const E = e < 6 ? B15_ERAS[e] : [0, 0, 'TONIGHT', 'Not a discovery. A reflection.']; out.push({ h: out.length ? 40 : 34, pinta: (xx, yy) => { const o = out.length && yy > y0 + 20 ? 6 : 0; ktx(E[2], xx, yy + o + 2, 16, K.amarillo, 'left', 'Goldman'); const tw = Math.ceil(kancho(E[2], 16, 'Goldman')); const sub = kancho(E[3], 13, 'ChakraB') + tw + 14 <= iw ? E[3] : ''; if (sub) ktx(sub, xx + tw + 12, yy + o + 5, 13, K.gris, 'left', 'ChakraB'); } }); }      /* Sin línea amarilla bajo la época, el color va en su nombre */
    pos[F.id] = out.reduce((a, p) => a + p.h, 0);
    out.push({ h: 46, fondo: 1, pinta: (xx, yy, ver) => { const nv = bNivelE(F, g), foco = ui.foco === 'ficha_' + F.id, Q = B15_FAM[b15FamDe(F.id)]; ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(xx + 58, yy, 2, 46); if (!ver) return; ctx.save(); ctx.globalAlpha *= ver;
      if (foco) { ctx.fillStyle = 'rgba(25,180,255,0.16)'; ctx.fillRect(xx - 4, yy + 1, iw + 8, 44); }
      ktx(F.anio ? String(F.anio) : 'NOW', xx, yy + 14, 16, nv ? K.amarillo : K.gris, 'left', 'Goldman'); ctx.fillStyle = K.borde; ctx.fillRect(xx + 54, yy + 18, 10, 10); ctx.fillStyle = nv ? Q.col : K.apagado; ctx.fillRect(xx + 55, yy + 19, 8, 8);
      ctx.save(); ctx.beginPath(); ctx.rect(xx + 72, yy + 3, 52, 40); ctx.clip(); b15Vit(F, xx + 72, yy + 3, 52, 40, ui.t + i * 0.4, nv ? 'carta' : 'sil', null); ctx.restore(); ctx.strokeStyle = nv ? Q.col : K.apagado; ctx.lineWidth = 1; ctx.strokeRect(xx + 72.5, yy + 3.5, 51, 39);
      const tx = xx + 134, tw = iw - 134; ktx(nv ? b16Nombre(F) : '???', tx, yy + 6, 13, nv ? '#ffffff' : K.gris, 'left', 'Goldman'); const sub = nv ? b16Ficha(F).lema || '' : (b17Pista(F) || 'Find it in the hall.'), sl = klineas(sub, tw, 13, 'ChakraB');
      if (sl.length === 1) ktx(sl[0], tx, yy + 24, 13, nv ? K.gris : K.tenue, 'left', 'ChakraB'); ctx.restore(); if (ver === 1) uzona('ficha_' + F.id, xx - 4, yy + 1, iw + 8, 44, 'lee|ficha:' + F.id); } }); });
  const fo = ui.foco && ui.foco.startsWith('ficha_') ? ui.foco.slice(6) : null; ui.bTlLista = L.map(F => F.id);
  b15Panel(ui, 'tiempo', out, x + 14, y0 + 10, iw, h - 20, { ve: fo && pos[fo] !== undefined && ui.bTlTec ? pos[fo] : undefined, veH: 46 }); ui.bTlTec = 0; }
// El mapa del modelo estándar. Lo que has encontrado se llena y lo que falta es un hueco.
const B15_SM = [
  [0, 0, 'u', 'up', 'q', '2.2 MeV', '+2/3'], [0, 1, 'c', 'charm', 'q', '1.27 GeV', '+2/3'], [0, 2, 't', 'top', 'q', '173 GeV', '+2/3'], [0, 3, 'g', 'gluon', 'b', '0', '0'],
  [1, 0, 'd', 'down', 'q', '4.7 MeV', '−1/3'], [1, 1, 's', 'strange', 'q', '93 MeV', '−1/3'], [1, 2, 'b', 'bottom', 'q', '4.19 GeV', '−1/3'], [1, 3, 'γ', 'photon', 'b', '0', '0'],
  [2, 0, 'e', 'electron', 'l', '0.511 MeV', '−1'], [2, 1, 'μ', 'muon', 'l', '106 MeV', '−1'], [2, 2, 'τ', 'tau', 'l', '1.78 GeV', '−1'], [2, 3, 'Z', 'Z boson', 'b', '91.2 GeV', '0'],
  [3, 0, 'νₑ', 'electron neutrino', 'l', 'under 0.45 eV', '0'], [3, 1, 'νμ', 'muon neutrino', 'l', 'under 0.45 eV', '0'], [3, 2, 'ντ', 'tau neutrino', 'l', 'under 0.45 eV', '0'], [3, 3, 'W', 'W boson', 'b', '80.4 GeV', '±1'],
  [0, 4, 'H', 'Higgs boson', 'h', '125 GeV', '0']];
const B15_SMCOL = { q: '#c86cff', l: '#52e08a', b: '#ff7a3a', h: '#ffd23a' };
const b15Sabor = (q) => String(q).normalize('NFD').replace(/[̀-ͯ]/g, '')[0];
// Quién llena cada casilla. Los quarks se ven dentro de los hadrones. Las tres fuerzas las llevas tú.
function b15SmQuien(C, g) { const s = C[2], vis = b15Lista().filter(F => bNivelE(F, g) > 0), sim = (F) => b15SimTxt(F.simbolo || '');
  if (C[4] === 'q') return vis.filter(F => (F.quarks || []).some(q => b15Sabor(q) === s));
  if (s === 'e') return vis.filter(F => /^e[⁻⁺]?$/.test(sim(F)) || F.clave === 'chispa' || F.clave === 'antichispa');
  if (s === 'μ' || s === 'τ') return vis.filter(F => sim(F).startsWith(s));
  if (s[0] === 'ν') return vis.filter(F => sim(F).startsWith('ν'));
  return vis.filter(F => sim(F) === s || sim(F).startsWith(s + '⁰') || (s === 'W' && /^W/.test(sim(F)))); }
const b15SmArma = (s) => s === 'g' || s === 'γ' || s === 'W';
// Cada casilla del modelo estándar con lo que es, su masa y su carga con cifras, cuándo y cómo se vio, un dato y dónde sale en la sala.
// Cifras del PDG 2026 (resúmenes de quarks, leptones y bosones), puestas al día en la última revisión científica. El tope del neutrino es el de KATRIN de 2025, el mismo de la ficha. Comparaciones con el protón, 938,27 MeV.
const B15_SMX = {
  u: { mc: '1/434 of a proton', q: 'The lightest quark. Two ups and a down make every proton.', f: '1968 · SLAC, California', c: 'Electrons fired at protons bounced off hard points inside them.', d: 'All three quarks of a proton add up to just 1% of its mass. The rest is the energy of the quarks and gluons moving inside.' },
  d: { mc: '1/200 of a proton', q: 'The partner of the up, a bit heavier. A neutron is one up and two downs.', f: '1968 · SLAC, California', c: 'Seen in the same experiments as the up quark.', d: 'When a down turns into an up, a neutron becomes a proton. That is radioactivity.' },
  s: { mc: '1/10 of a proton', q: 'A heavier cousin of the down. It lives inside kaons and lambdas.', f: '1947 · Manchester', c: 'Kaons left unusual V shaped tracks in a cloud chamber.', d: 'It is called strange because the particles that contain it lived much longer than expected.' },
  c: { mc: '1.4 protons', q: 'A heavy cousin of the up. It hides inside the J/psi.', f: '1974 · SLAC and Brookhaven', c: 'Two teams found the J/psi in the same week of November.', d: 'Physicists still call that week the November Revolution.' },
  b: { mc: '4.5 protons', q: 'A heavy cousin of the down. How it breaks up compares matter and antimatter.', f: '1977 · Fermilab, Illinois', c: 'A new heavy particle, the Upsilon, showed up in proton collisions.', d: 'Japan and California built special colliders, called B factories, to make hundreds of millions of them.' },
  t: { mc: '184 protons', q: 'The heaviest basic particle ever found. It breaks up before it can join other quarks.', f: '1995 · Fermilab, Illinois', c: 'Two teams spotted it in proton antiproton collisions.', d: 'One top quark weighs about as much as a whole tungsten atom.' },
  e: { mc: '1/1836 of a proton', q: 'The lightest charged particle. It fills the outside of every atom.', f: '1897 · Cambridge', c: 'J. J. Thomson bent cathode rays with magnets and electric fields. They were far lighter than any atom.', d: 'Every chemical reaction, in you too, is electrons moving between atoms.' },
  'μ': { mc: '207 electrons', q: 'A heavier cousin of the electron. It lives 2.2 millionths of a second, then becomes an electron and two neutrinos.', f: '1936 · Caltech, California', c: 'Anderson and Neddermeyer found it in cosmic rays.', d: 'Cosmic muons are going through your hand right now, about one a second.' },
  'τ': { mc: '1.9 protons', q: 'The heaviest cousin of the electron. It lives less than a trillionth of a second.', f: '1975 · SLAC, California', c: 'Martin Perl saw odd events with one electron and one muon.', d: 'It is the only lepton heavy enough to break into particles made of quarks.' },
  'νₑ': { mc: 'under a millionth of an electron', q: 'No charge and almost no mass. It barely touches anything.', f: '1956 · Savannah River, USA', c: 'Cowan and Reines caught antineutrinos coming out of a nuclear reactor.', d: 'About 65 billion neutrinos from the Sun cross each square centimetre of you every second.' },
  'νμ': { mc: 'under a millionth of an electron', q: 'The neutrino of the muon. Neutrinos change type as they travel.', f: '1962 · Brookhaven, New York', c: 'The first neutrino beam made muons and never electrons.', d: 'That experiment won the 1988 Nobel Prize.' },
  'ντ': { mc: 'under a millionth of an electron', q: 'The neutrino of the tau. It was the last lepton to be found.', f: '2000 · Fermilab, Illinois', c: 'The DONUT experiment at Fermilab caught it in thick layers of photographic film.', d: 'The discovery rested on just four events.' },
  'γ': { mc: 'no mass at all', q: 'The particle of light. It carries the force of electricity and magnets.', f: '1923 · St. Louis, USA', c: 'Arthur Compton saw X rays bounce off electrons like billiard balls.', d: 'Einstein proposed it in 1905 to explain how light knocks electrons out of metal. His Nobel Prize was for this work, not for relativity.' },
  g: { mc: 'no mass at all', cc: 'it carries colour', q: 'The carrier of the strong force. It glues quarks together.', f: '1979 · DESY, Hamburg', c: 'Collisions made three jets instead of two. The third was a gluon.', d: 'Gluons carry the strong charge themselves, so they stick to each other too.' },
  W: { mc: '86 protons', cc: '+1 or −1', q: 'A carrier of the weak force. It turns one particle into another.', f: '1983 · CERN, Geneva', c: 'Two CERN teams found it in proton antiproton collisions.', d: 'Without it the Sun could not burn. It turns protons into neutrons.' },
  Z: { mc: '97 protons', q: 'The neutral carrier of the weak force. It pushes without changing anything.', f: '1983 · CERN, Geneva', c: 'Found a few months after the W, by the same two teams.', d: 'From 1989 to 1995 a CERN collider recorded about 17 million of them.' },
  H: { mc: '133 protons', q: 'A ripple in the Higgs field, an invisible field that fills space and gives the basic particles their mass.', f: '2012 · CERN, Geneva', c: 'ATLAS and CMS announced it on 4 July 2012.', d: 'Predicted in 1964. Higgs and Englert won the 2013 Nobel Prize.' } };
const B15_SMM = { u: '2.16 MeV', d: '4.70 MeV', s: '92.9 MeV', c: '1.27 GeV', b: '4.19 GeV', t: '172.6 GeV', e: '0.511 MeV', 'μ': '105.7 MeV', 'τ': '1.777 GeV', 'νₑ': 'under 0.45 eV', 'νμ': 'under 0.45 eV', 'ντ': 'under 0.45 eV', 'γ': '0', g: '0', W: '80.36 GeV', Z: '91.19 GeV', H: '125.1 GeV' };
const B15_SMFAM = { q: 'QUARK', l: 'LEPTON', b: 'FORCE CARRIER', h: 'SCALAR BOSON' };
function b15Mapa(ui, y0) { const ctx = UI_CTX, g = ui.guarda, x = 8, w = VW - 16, h = VH - 8 - y0, P = KM.pad, T = ktoque(); kcaja(x, y0, w, h, { col: 'azul2' });
  const hy = y0 + P + 22, gap = 5, cs = Math.floor(Math.min((w * 0.58 - 2 * P - 4 * gap) / 5, (y0 + h - P - hy - 16 - 3 * gap) / 4)), gx = x + P, gy = hy + 16, sel = clamp(ui.bSm || 0, 0, B15_SM.length - 1);
  const est = B15_SM.map(C => { const q = b15SmQuien(C, g); return { q, ok: q.length > 0 || b15SmArma(C[2]) }; }), nok = est.filter(e => e.ok).length;
  ktx('THE STANDARD MODEL', x + P, y0 + P - 2, 16, K.amarillo, 'left', 'Goldman'); ktx(nok + ' of ' + B15_SM.length + ' found', x + w - P, y0 + P, 13, nok === B15_SM.length ? K.verde : K.gris, 'right', 'Goldman');
  ['I', 'II', 'III'].forEach((t, i) => ktx(t, gx + i * (cs + gap) + cs / 2, hy, 13, K.tenue, 'center', 'Goldman'));
  B15_SM.forEach((C, i) => { const [r, c, s] = C, cx = gx + c * (cs + gap), cy = gy + r * (cs + gap), hh = C[4] === 'h' ? 2 * cs + gap : cs, E = est[i], col = B15_SMCOL[C[4]], on = i === sel, foco = ui.foco === 'bsm_' + i;
    if (E.ok) { kpoli(cx, cy, cs, hh, 5, 0); ctx.fillStyle = col; ctx.fill(); kpoli(cx + 2, cy + 2, cs - 4, hh - 4, 4, 0); ctx.fillStyle = on ? '#1c2a70' : '#0d1440'; ctx.fill(); let tam = Math.min(24, Math.round(cs * 0.42)); ktx(s, cx + cs / 2, cy + hh / 2 - tam / 2 - (cs > 50 ? 6 : 0), tam, '#ffffff', 'center', 'Goldman'); if (cs > 50 && kancho(C[3], 13, 'ChakraB') <= cs - 6) ktx(C[3], cx + cs / 2, cy + hh / 2 + 8, 13, col, 'center', 'ChakraB'); }
    else { ctx.save(); ctx.setLineDash([4, 3]); ctx.strokeStyle = on ? K.hielo : K.tenue; ctx.lineWidth = 1.5; ctx.strokeRect(cx + 1.5, cy + 1.5, cs - 3, hh - 3); ctx.restore(); ktx('?', cx + cs / 2, cy + hh / 2 - 9, 18, K.tenue, 'center', 'Goldman'); }
    if (on || foco) { ctx.strokeStyle = foco ? K.amarillo : K.hielo; ctx.lineWidth = 2; ctx.strokeRect(cx - 2, cy - 2, cs + 4, hh + 4); }
    uzona('bsm_' + i, cx - gap / 2, cy - gap / 2, cs + gap, hh + gap, 'b15:sm:' + i); });
  // la casilla elegida. La columna empieza donde acaba la rejilla, con el mismo aire que la separa del borde
  const C = B15_SM[sel], E = est[sel], X = B15_SMX[C[2]] || {}, ix = gx + 5 * cs + 4 * gap + 2 * P, iw = x + w - P - ix, col = B15_SMCOL[C[4]], lh = 15, ok = E.ok;
  ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(ix - P, y0 + P, 1, h - 2 * P);
  const ls = (t, ww) => klineas(t || '', ww || iw, 13, 'ChakraB'), alto = (n) => n ? (n - 1) * lh + 15 : 0;
  // dónde sale en la sala. Solo lo que ya viste. Lo que no, no dice nada más
  const arma = b15SmArma(C[2]), nom = E.q.slice(0, 2).map(F => b16Nombre(F)), mas = E.q.length - nom.length;
  const sala = arma ? 'You carry it. It is your ' + (C[2] === 'γ' ? 'Photon.' : C[2] === 'g' ? 'Gluon.' : 'W.') : !ok ? 'Not found yet. It fills in when you meet it.' : (C[4] === 'q' ? 'Inside ' : 'You met it as ') + nom.join(' and ') + (mas > 0 ? ' and ' + mas + ' more.' : '.');
  const boton = E.q.length > 0, bw = boton ? Math.min(Math.round(iw * 0.42), Math.ceil(kancho('OPEN FILE', 13, 'Goldman')) + 40) : 0;
  // los bloques en orden. Si no caben, se va lo de menos peso. El aire que sobra se reparte igual entre ellos
  const masa = B15_SMM[C[2]] || C[5], carga = C[6];
  const B = [
    { k: 'cab', h: 36, p: 9 },
    { k: 'num', h: 42, p: 8 },
    { k: 'que', ls: ls(X.q), p: 7 },
    { k: 'fue', ls: ls(X.c), p: 5 },
    { k: 'dat', ls: ls(X.d), eti: 1, p: 4 },
    { k: 'sal', ls: ls(sala, iw - (boton ? bw + KM.gap : 0)), p: 6 } ];
  B.forEach(b => { if (b.k === 'fue') { b.fl = klineas('FOUND  ' + X.f, iw, 13, 'Goldman'); b.h = alto(b.fl.length) + 2 + alto(b.ls.length); } else if (b.k === 'sal') b.h = Math.max(boton ? T : 0, alto(b.ls.length)); else if (b.ls) b.h = alto(b.ls.length) + (b.eti ? 19 : 0); });
  const top = y0 + P + 24, fondo = y0 + h - P, cabe = () => B.reduce((a, b) => a + b.h, 0) + (B.length - 1) * 6 <= fondo - top;
  /* si no cabe, primero se va la etiqueta DID YOU KNOW, luego la frase de cómo se vio entera (queda la fecha y el sitio) y después bloques enteros. Nunca media frase */
  while (!cabe()) { const d = B.find(b => b.k === 'dat'); if (d && d.eti) { d.eti = 0; d.h -= 19; continue; } const f = B.find(b => b.k === 'fue'); if (f && f.ls.length) { f.ls = []; f.h = alto(f.fl.length); continue; } const m = B.filter(b => b.p < 9).sort((a, b) => a.p - b.p)[0]; if (!m) break; B.splice(B.indexOf(m), 1); }
  const sobra = fondo - top - B.reduce((a, b) => a + b.h, 0), hueco = B.length > 1 ? Math.min(16, Math.floor(sobra / (B.length - 1))) : 0; let yy = top + Math.max(0, Math.floor((sobra - hueco * (B.length - 1)) / 2));
  for (const b of B) {
    if (b.k === 'cab') { ktx(C[2], ix, yy + 2, 26, ok ? '#ffffff' : K.tenue, 'left', 'Goldman'); const nx = ix + Math.max(30, Math.ceil(kancho(C[2], 26, 'Goldman')) + 10), A = b15Ajusta(C[3].toUpperCase(), ix + iw - nx, 1);
      ktx(A.ls[0], nx, yy + 1, 13, col, 'left', A.fu); ktx(B15_SMFAM[C[4]] + (C[4] === 'q' || C[4] === 'l' ? ' · GEN ' + ['I', 'II', 'III'][C[1]] : ''), nx, yy + 20, 13, K.gris, 'left', 'Goldman'); }
    else if (b.k === 'num') { const cw = Math.floor((iw - KM.gap) / 2); [['MASS', masa, X.mc], ['CHARGE', carga, X.cc]].forEach(([e, v, sub], n) => { const bx = ix + n * (cw + KM.gap);
        kcaja(bx, yy, cw, b.h, { col: 'azul3', c: 5, sombra: false, brillo: false, arriba: '#121b4c', abajo: '#0b1232' }); ktx(e, bx + 8, yy + 5, 13, K.gris, 'left', 'Goldman');
        let tam = 16; while (tam > 13 && kancho(v, tam, 'Goldman') > cw - 16) tam--; const vx = bx + 8, vv = kancho(v, tam, 'Goldman') <= cw - 16 ? v : ls(v, cw - 16)[0]; ktx(vv, vx, yy + 21, tam, '#ffffff', 'left', 'Goldman');
        if (sub && kancho(v, tam, 'Goldman') + 10 + kancho(sub, 13, 'ChakraB') <= cw - 16) ktx(sub, bx + cw - 8, yy + 23, 13, K.gris, 'right', 'ChakraB'); }); }
    else if (b.k === 'que') b.ls.forEach((l, n) => ktx(l, ix, yy + n * lh, 13, K.hielo, 'left', 'ChakraB'));
    else if (b.k === 'fue') { b.fl.forEach((l, n) => ktx(l, ix, yy + n * lh, 13, K.azul, 'left', 'Goldman')); const fy = yy + alto(b.fl.length) + 2; b.ls.forEach((l, n) => ktx(l, ix, fy + n * lh, 13, K.hielo, 'left', 'ChakraB')); }
    else if (b.k === 'dat') { let dy = yy; if (b.eti) { ktx('DID YOU KNOW', ix, dy, 13, K.amarillo, 'left', 'Goldman'); dy += 19; } b.ls.forEach((l, n) => ktx(l, ix, dy + n * lh, 13, b.eti ? K.hielo : K.amarillo, 'left', 'ChakraB')); }
    else if (b.k === 'sal') { const ty = yy + Math.round((b.h - alto(b.ls.length)) / 2); b.ls.forEach((l, n) => ktx(l, ix, ty + n * lh, 13, ok ? K.verde : K.tenue, 'left', 'ChakraB'));
      if (boton) kboton('bsm_abre', ix + iw - bw, yy + Math.round((b.h - T) / 2), bw, T, 'OPEN FILE', ui, { tam: 13, accion: 'ficha:' + E.q[0].id, fijo: true }); }
    yy += b.h + hueco; } }

// La ficha simple =====================
// Una pantalla limpia. Arriba el nombre. A la izquierda el ente grande en su escena, solo, sin nada encima. A la derecha tres datos,
// cómo vencerlo y dos frases. MORE abre la historia, el cuaderno y lo que es real. Lee el bloque ficha de cada ente2 y, si falta, FICHA0 o lo deriva.
const B16_EF = { doble: ['Strong', '#52e08a'], normal: ['Normal', '#e0fbff'], poco: ['Weak', '#ffd23a'], atraviesa: ['Immune', '#ff7a6a'], inmune: ['Immune', '#ff7a6a'], transforma: ['Changes it', '#c79bff'] };
const B16_PAL = { strong: 'doble', double: 'doble', normal: 'normal', weak: 'poco', little: 'poco', immune: 'inmune', 'passes through': 'atraviesa', 'changes it': 'transforma', transforms: 'transforma' };
const B16_FZ = [['foton', 'PHOTON'], ['gluon', 'GLUON'], ['w', 'W'], ['z', 'Z']];
const B16_NIV = [['SEEN', '#bfe6ff'], ['MEASURED', '#19b4ff'], ['ANALYSED', '#ff9a1f']];
const B16_EST = { doble: 'recibe', normal: 'recibe', poco: 'recibe', atraviesa: 'atraviesa', inmune: 'atraviesa', transforma: 'transforma' };
const B16_BUCLE = [{ e: 'pose', d: 1.6 }, { e: 'avanza', d: 2.6 }, { e: 'pose', d: 1.1 }, { e: 'avisa', fx: 'aviso' }, { e: 'ataca', fx: 'golpe' }, { e: 'pose', d: 1.4 }];
const B16 = { sq: null, ficha: {} };
const b16FzCol = (q) => (typeof BIBLIA !== 'undefined' && BIBLIA.fuerza && BIBLIA.fuerza[q]) || { foton: K_FZ[0], gluon: K_FZ[1], w: K_FZ[2], z: '#7ab8ff' }[q] || '#ffffff';
const b16Kit = (id) => { try { return typeof enteDatos === 'function' ? enteDatos(id) : null; } catch (e) { return null; } };

// ----- los datos de la página principal -----
// Campo a campo manda el bloque ficha del ente2, después FICHA0 (ente_fichas.js) y al final lo que se deriva de sus pestañas o del bestiario viejo.
const b16Vale = (s) => typeof s === 'string' && s.trim().length > 1 && !/PROVISIONAL|TODO|^\s*\.\.\.\s*$/i.test(s);
function b16Ficha(F) { if (!F) return {}; if (B16.ficha[F.id]) return B16.ficha[F.id];
  const A = F.ficha && typeof F.ficha === 'object' ? F.ficha : {}, Z = (typeof FICHA0 !== 'undefined' && (FICHA0[F.id] || FICHA0[F.clave])) || {}, out = {}; let D = null;
  for (const k of ['lema', 'que', 'dato', 'masaComp']) { if (b16Vale(A[k])) out[k] = A[k]; else if (b16Vale(Z[k])) out[k] = Z[k]; else if (Z[k] === '' && k === 'masaComp') out[k] = ''; else { D = D || b16Deriva(F); out[k] = D[k] || ''; } }
  out.beat = A.beat && typeof A.beat === 'object' ? A.beat : null;
  return (B16.ficha[F.id] = out); }
// Lo que se puede sacar de lo que ya hay. Primera frase de physics y de hall en los ente2, y de REAL y SALA en los 28 de hoy.
function b16Deriva(F) { const fr = (s, n) => b15Frases(trK(String(s || ''))).slice(0, n).join(' '), out = { masaComp: b16MasaComp(F.masaMeV) };
  if (!F.viejo && F.tabs) { const P = (F.tabs.physics || [])[0], H = (F.tabs.hall || [])[0], par = (s) => Array.isArray(s) ? s.slice(typeof s[1] === 'number' ? 2 : 1).find(b16Vale) : s;
    out.que = b16Vale(par(P)) ? fr(par(P), 2) : ''; out.dato = b16Vale(par(H)) ? fr(par(H), 1) : ''; out.lema = trK(F.real || ''); return out; }
  const B = (typeof BESTIARIO !== 'undefined' && BESTIARIO[F.id]) || {}, R = (B.real || [])[0], S = (B.sala || [])[0];
  out.que = R ? fr(R[2], 2) : ''; out.dato = S ? fr(S[2], 1) : ''; out.lema = trK(F.real || ''); return out; }
function b16MasaComp(m) { if (!(m > 0)) return ''; if (m < 1e-3) return 'almost nothing'; if (m < 0.6) return '1/' + Math.round(938.272 / m) + ' of a proton'; if (m < 100) return Math.round(m / 0.511) + ' electrons';      /* Sin unidades de física. Lo pesado en protones, lo ligero en electrones */
  const p = m / 938.272; if (p < 0.4) return '1/' + Math.round(1 / p) + ' of a proton'; if (p < 0.6) return 'half a proton'; if (p < 0.95) return +p.toFixed(1) + ' of a proton'; if (p < 1.05) return 'about a proton'; return (p >= 10 ? Math.round(p) : +p.toPrecision(2)) + ' protons'; }
// Las tres cifras. Una masa enorme (el gemelo) va en kilos.
function b16Masa(F) { const m = F.masaMeV; if (!(m > 0)) return null; if (m <= 1e-6) return '< 0.45 eV';      /* el neutrino. La regla lleva 10⁻⁷ MeV de relleno, la medida es solo un tope (KATRIN 2024) */ if (m > 1e9) return Math.round(m * 1.78266e-30) + ' kg'; return typeof kitMasaTxt === 'function' ? kitMasaTxt(m) : b15Fmt(m, 'MeV'); }
const B16_SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const b16Cien = (v) => { const e = Math.floor(Math.log10(v)), m = v / Math.pow(10, e), mm = +m.toPrecision(2); return (mm === 1 ? '' : mm + '×') + '10' + String(e).split('').map(c => B16_SUP[c]).join(''); };
function b16Vida(F) { const s = F.vidaS; if (s === Infinity) return 'Stable'; if (!(s > 0)) return null; if (s < 1e-9) return b16Cien(s) + ' s'; return typeof kitVidaTxt === 'function' ? kitVidaTxt(s) : b15Fmt(s, 's'); }
// La vida en potencia de diez y segundos (2.2 × 10⁻⁶ s), que ocupa poco. Entre 1 y 1000 s la cifra tal cual
function b16VidaPal(sg) { if (sg === Infinity) return 'Stable'; if (!(sg > 0)) return null; if (sg >= 0.01 && sg < 1000) return String(+sg.toPrecision(sg < 1 ? 2 : 3)) + ' s';
  let e = Math.floor(Math.log10(sg)), m = +(sg / Math.pow(10, e)).toPrecision(2); if (m >= 10) { m = +(m / 10).toPrecision(2); e++; }
  return (m === 1 ? '' : m + ' × ') + '10' + String(e).split('').map(c => B16_SUP[c]).join('') + ' s'; }
function b16Carga(F) { if (F.cargaTxt) return String(F.cargaTxt).replace(/-/g, '−'); const q = F.carga; if (q === null || q === undefined || typeof q !== 'number') return null; if (!q) return '0';
  const a = Math.abs(q), s = q > 0 ? '+' : '−', t = Number.isInteger(a) ? String(a) : Math.abs(a * 3 - Math.round(a * 3)) < 0.01 ? Math.round(a * 3) + '/3' : a.toFixed(2); return s + t; }
// Cómo le va cada fuerza.
function b16Efecto(F, q) { const B = b16Ficha(F).beat; if (B && B[q]) { const w = String(B[q]).toLowerCase().trim(); if (B16_PAL[w]) return B16_PAL[w]; }
  let P = F.pruebas && F.pruebas[q]; if (!P && typeof kitPruebasFisica === 'function') { try { P = kitPruebasFisica(F)[q]; } catch (e) { P = null; } } return P && P.efecto || null; }
// La línea corta de la prueba. Si la primera frase solo repite el efecto (Double damage.), sale la segunda, que dice por qué.
function b16Linea(s) { const fr = b15Frases(trK(String(s || ''))); if (fr.length > 1 && fr[0].split(/\s+/).length <= 4) fr.shift(); return fr.join(' '); }
function b16LineaF(F, q) { const P = (F.pruebas && F.pruebas[q]) || (typeof kitPruebasFisica === 'function' ? (() => { try { return kitPruebasFisica(F)[q]; } catch (e) { return null; } })() : null); return P && P.linea ? b16Linea(P.linea) : ''; }
function b16Decae(F) { const D = (F.decay || []).slice().sort((a, b) => b.p - a.p)[0]; if (D) return (D.rot || '') + (D.p < 0.9995 ? '. ' + Math.round(D.p * 1000) / 10 + '% of the time.' : '.');
  return F.aniquila ? 'Stable. It only vanishes when it meets its matter twin.' : F.estableTxt ? String(F.estableTxt) : F.vidaS === Infinity ? 'Stable. It never decays.' : 'It does not decay into named products.'; }
const b16Estable = (F) => !(F.decay || []).length && !F.aniquila;

// ----- la escena. El ente solo, con su suelo y su luz. Su propio bucle, sin muñeco ni rótulos -----
function b16Dur(E, it) { if (it.d) return it.d; const V = (E && E.vitrina) || {}; return (V.dur && V.dur[it.e]) || (typeof BIBLIA !== 'undefined' && BIBLIA.dur && BIBLIA.dur[it.e]) || 1; }
function b16Paso(id, t) { const E = b16Kit(id); let S = B16.sq; if (!S || S.id !== id) S = B16.sq = { id, t0: t, i: 0, lista: [{ e: 'nace', fx: 'nace' }], bucle: false };
  if (t < S.t0 || t - S.t0 > 40) S.t0 = t;
  for (let n = 0; n < 30 && t - S.t0 >= b16Dur(E, S.lista[S.i]); n++) { S.t0 += b16Dur(E, S.lista[S.i]); S.i++; if (S.i >= S.lista.length) { if (!S.bucle) { S.lista = B16_BUCLE; S.bucle = true; } S.i = 0; } }
  const it = S.lista[S.i]; return { it, te: t - S.t0, d: b16Dur(E, it), E }; }
function b16Lanza(id, lista, t) { B16.sq = { id, t0: t, i: 0, lista, bucle: false }; }
// El fondo de la vitrina en píxeles, el mismo para todos los entes.
// Un trozo de la sala de colisiones visto de lado. Pared de paneles con su riel y tres pilotos, el filo ámbar de la sala, suelo de baldosas en perspectiva,
// el foco de arriba tramado y el charco de luz donde pisa el ente, del color de su familia. Todo apagado para que el ente mande.
// Un píxel del fondo mide 2 del lienzo, como las cajas de la interfaz. Se pinta una vez en un lienzo pequeño y se guarda.
// La pista de un ente que aún no has visto. En la demo, lo que sale después de su último nivel no dice nada más.
// El último nivel de la demo es DEMO.nivMax de armas_demo.js cuando la demo está encendida (demoActiva). Si no, el juego entero, todo como antes.
const b17DemoNiv = () => typeof demoActiva === 'function' && demoActiva() && typeof DEMO === 'object' ? DEMO.nivMax : 0;
// Lo que cuenta para los totales. En la demo, solo lo que sale en sus niveles o lo que ya has visto. Antes el total era el del juego entero
const b17Cuentan = (Ms, g) => Ms;      /* La cuenta es la de las cartas que se ven, tambien las de fuera de la demo (con tres cartas no puede poner 1/1) */
function b17Pista(F) { if (!F.nivel) return ''; const D = b17DemoNiv(); return D && F.nivel > D ? 'Not in the demo.' : 'Appears in level ' + F.nivel + '.'; }
const B17_FONDO = new Map();
function b17Fondo(ctx, x, y, w, h, pieY, t, col) { const P = 2, W = Math.max(8, Math.ceil(w / P)), H = Math.max(8, Math.ceil(h / P)), pie = Math.round((pieY - y) / P), fr = Math.floor((t || 0) * 1.2) % 2, k = W + 'x' + H + ':' + pie + ':' + (col || '') + ':' + fr;
  let c = B17_FONDO.get(k); if (!c) { if (B17_FONDO.size > 40) B17_FONDO.clear(); c = b17FondoPinta(W, H, pie, col || '#19b4ff', fr); B17_FONDO.set(k, c); }
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(c, Math.round(x), Math.round(y), W * P, H * P); ctx.restore(); }
function b17FondoPinta(W, H, pie, col, fr) { const c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d'), im = q.createImageData(W, H), d = im.data;
  const rgb = (s) => { s = s.replace('#', ''); return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)]; }, mez = (a, b, u) => a.map((v, i) => Math.round(v + (b[i] - v) * u));
  const C = { techo: rgb('#060a20'), pared: rgb('#0b1236'), panel: rgb('#0d153f'), junta: rgb('#070a22'), filo: rgb('#141e52'), riel: rgb('#18245e'), zocalo: rgb('#090e2c'), ambar: rgb('#7a5c22'), suelo: rgb('#111a44'), suelo2: rgb('#0e1539'), lechada: rgb('#080c28'), luzS: rgb('#1a2862') };
  const fam = rgb(col), luz1 = mez(C.suelo, fam, 0.18), luz2 = mez(C.suelo, fam, 0.32), cono = mez(C.pared, fam, 0.1);
  const hz = Math.max(6, Math.min(H - 6, pie - Math.max(4, Math.round(H * 0.1)))), cx = W / 2, pon = (i, j, v) => { const o = (j * W + i) * 4; d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 255; };
  const pw = Math.max(12, Math.round(W / 6)), ry = Math.round(hz * 0.58), z0 = 2.4 / 0.06;
  for (let j = 0; j < H; j++) { const fila = j >= hz ? (j - hz + 0.5) / Math.max(1, H - hz) : 0, zf = 2.4 / (fila + 0.06), zn = 2.4 / ((j + 1 - hz + 0.5) / Math.max(1, H - hz) + 0.06), lin = j >= hz && Math.floor(zf) !== Math.floor(zn), tw = 5 + 34 * fila;
    for (let i = 0; i < W; i++) { let v;
      if (j < hz) { const rel = (i - cx + pw / 2) / pw, sj = Math.abs(rel - Math.round(rel)) * pw;
        v = j < 3 ? C.techo : (j < 7 && (i + j) % 2 === 0) ? C.techo : C.pared;
        if (j >= 3 && j < hz - 3) { if (sj < 0.5) v = C.junta; else if (sj < 1.5 && rel > Math.round(rel)) v = C.filo; else if (j > 6) v = C.panel; }
        if (j === ry) v = C.junta; if (j === ry + 1) v = C.riel;
        if (j >= hz - 3) v = j === hz - 3 ? C.filo : C.zocalo; if (j === hz - 1) v = C.ambar;
        // el foco de arriba, un trapecio tramado y muy tenue
        const anc = W * (0.12 + 0.3 * j / hz); if (j > 3 && Math.abs(i - cx) < anc && (i + j) % 2 === 0 && v !== C.junta && v !== C.ambar) v = cono; }
      else { const rel = (i - cx) / tw, sx = Math.abs(rel - Math.round(rel)) * tw, imp = (Math.round(rel) + Math.floor(zf)) % 2;
        v = imp ? C.suelo : C.suelo2; if (sx < 0.6 || lin) v = C.lechada; if (j === hz) v = C.luzS;
        // el charco de luz donde pisa el ente
        const ex = (i - cx) / (W * 0.36), ey = (j - pie) / Math.max(2, W * 0.36 * 0.22), r = ex * ex + ey * ey;
        if (r < 0.35 && v !== C.lechada) v = luz2; else if (r < 1 && (i + j) % 2 === 0 && v !== C.lechada) v = luz1; else if (r < 1 && v === C.lechada) v = mez(C.lechada, fam, 0.12); }
      // los lados se oscurecen con trama, así la mirada va al centro
      const borde = Math.min(i, W - 1 - i); if (borde < 2 || (borde < 5 && (i + j) % 2 === 0)) v = mez(v, [3, 5, 16], 0.5);
      pon(i, j, v); } }
  // tres pilotos en el riel, uno parpadea
  [0.2, 0.5, 0.8].forEach((u, n) => { const i = Math.round(W * u) + (n === 1 ? 3 : 0), j = ry - 3; if (j < 4 || i < 3 || i > W - 4) return; const on = n !== 2 || fr, cl = n === 0 ? rgb('#2a8fb0') : n === 1 ? rgb('#3a7a52') : rgb('#a03a2a'); pon(i, j, on ? cl : C.junta); pon(i + 1, j, on ? mez(cl, [0, 0, 0], 0.4) : C.junta); });
  q.putImageData(im, 0, 0); return c; }
function b16Escena(F, x, y, w, h, t, nv, ui) { const ctx = UI_CTX, col = B15_FAM[b15FamDe(F.id)].col;
  if (typeof vitrinaPinta !== 'function' || !b16Kit(F.id)) { b16Respaldo(F, x, y, w, h, t, nv); return; }
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  try {
    b17Fondo(ctx, x, y, w, h, y + Math.round(h * (nv ? 0.8 : 0.84)), t, col);      /* el fondo en píxeles de la sala, el mismo para todos */
    const g8 = ui ? b8Rumbo(ui, F.id) : undefined;      /* El ente gira por sus ocho direcciones. Se arrastra para girarlo, como el físico en Character */
    if (!nv) { vitrinaPinta(F.id, ctx, x, y, w, h, t, 'sil', { filo: col, escala: b17Marco(F.id, x, y, w, h, 'fsil').e, suelo: false, g: g8 }); }
    else { const P = b16Paso(F.id, t), it = P.it;
      if (!it.e) { }
      else { const kd = ((P.E.vitrina || {}).dur || {})[it.e] || 1; vitrinaPinta(F.id, ctx, x, y, w, h, t, 'ficha', { escala: b17Marco(F.id, x, y, w, h, 'ficha').e, muneco: false, suelo: false, estado: it.e, te: Math.min(P.te / P.d, 0.999) * kd, fx: it.fx, f: it.f, D: it.D, g: g8 }); } }
  } catch (e) { if (!B15.avisado) { B15.avisado = 1; try { console.warn('[coq] escena ' + F.id + ' ' + e.message); } catch (q) { } } ctx.restore(); b16Respaldo(F, x, y, w, h, t, nv); return; }
  ctx.restore(); }
// Si el kit no está, el retrato de la sala en su peana
function b16Respaldo(F, x, y, w, h, t, nv) { const ctx = UI_CTX, col = B15_FAM[b15FamDe(F.id)].col, pie = y + Math.round(h * 0.8), cx = x + w / 2; ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#060a22'); g.addColorStop(1, '#141f5a'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(2,4,14,0.55)'; ctx.beginPath(); ctx.ellipse(cx, pie, w * 0.16, 4, 0, 0, 6.2832); ctx.fill();
  const k = F.monstruo || F.id; if (typeof FICHAS !== 'undefined' && FICHAS[k]) bRetrato(k, cx, pie, w * 0.6, h * 0.66, { sil: !nv, filo: col, t, max: 6 });      /* Sin retrato no se pinta el símbolo de la familia */
  ctx.restore(); }
// Lo que hace cada botón. La escena lo enseña y la línea de debajo de la fila lo dice en una frase
function b16Prueba(ui, que) { const F = fichaE(ui.ficha); if (!F) return; const nv = bNivelE(F, ui.guarda), E = b16Kit(F.id); if (nv < (que === 'avanza' || que === 'ataca' ? 1 : 2)) { ui.bRes = { que, id: F.id, t0: ui.t, cerrado: 1 }; return; }
  let lista = [{ e: 'pose' }], linea = '';
  if (que === 'avanza') { lista = [{ e: 'avanza', d: 2.6 }]; linea = 'This is how it moves in the hall.'; }
  else if (que === 'ataca') { lista = [{ e: 'avisa', fx: 'aviso' }, { e: 'ataca', fx: 'golpe' }, { e: 'pose', d: 0.5 }]; linea = 'Its attack. The warning always comes first.'; }
  else if (que === 'decay') { linea = b16Decae(F);
    if (E && !b16Estable(F) && typeof decayAnim === 'function') { let R = null; try { R = typeof vitrinaPrueba === 'function' ? vitrinaPrueba(F.id, 'decay') : null; } catch (e) { R = null; }
      const D = decayAnim(F.id, R && R.canal !== undefined && R.canal >= 0 ? { canal: R.canal } : {}); if (D) { const Dw = Object.assign({}, D, { pinta: (c, cx, cy, e, u, caja) => D.pinta(c, cx, cy, e, u, Object.assign({}, caja, { carta: true })) });
        lista = [{ e: 'muere', fx: 'decay', D: Dw }, { e: null, d: 0.45 }, { e: 'nace', fx: 'nace' }]; if (R && R.linea && !D.estable) linea = (D.rot || '') + (D.p < 0.9995 ? '. ' + (typeof kitPct === 'function' ? kitPct(D.p) : Math.round(D.p * 100) + '%') + ' of the time.' : '.'); } }
    else lista = [{ e: 'pose', d: 0.8 }]; }
  else { const ef = b16Efecto(F, que); linea = b16LineaF(F, que); if (ef) lista = [{ e: 'pose', fx: 'lanza', f: que, d: 0.45 }, { e: B16_EST[ef] || 'recibe', fx: ef === 'atraviesa' || ef === 'inmune' ? 'cruza' : 'impacto', f: que }, { e: 'pose', d: 0.5 }]; }
  if (E) b16Lanza(F.id, lista, ui.t); ui.bRes = { que, id: F.id, t0: ui.t, linea }; }

// ----- la rejilla -----
// Margen de 8 por fuera. A la izquierda el 40 % del ancho. La fila de abajo de las dos columnas va a la misma altura.
function b16Geo() { const T = ktoque(), M = 8, top = M + T + 10, lw = Math.round(VW * 0.34), rx = M + lw + 14, bot = VH - M - T; return { T, M, top, lw, rx, rw: VW - M - rx, bot, sh: bot - 8 - top }; }

// ----- la barra de arriba. Volver, familia, nombre, símbolo, progreso y flechas -----
function b16Barra(ui, F, nv, G) { const ctx = UI_CTX, T = G.T, y = G.M, cy = y + T / 2, FA = B15_FAM[b15FamDe(F.id)], L = b15Lista(), o = L.map(q => q.id), j = Math.max(0, o.indexOf(F.id));
  kboton('volver', G.M, y, 76, T, 'BACK', ui, { tam: 14, accion: ui.bMas ? 'set:bMas:0' : 'volver' });
  const ax = VW - G.M - T; kboton('b_sig', ax, y, T, T, '>', ui, { tam: 16, sk: 0, accion: 'ficha:' + o[(j + 1) % o.length], fijo: true }); kboton('b_ant', ax - 6 - T, y, T, T, '<', ui, { tam: 16, sk: 0, accion: 'ficha:' + o[(j - 1 + o.length) % o.length], fijo: true });
  // el progreso. Tres puntos y la palabra de lo que ya sabes
  const pal = nv ? B16_NIV[nv - 1] : ['NOT SEEN', K.tenue], dw = 3 * 8 + 2 * 5, pw = Math.ceil(kancho(pal[0], 13, 'Goldman')), x1 = ax - 6 - T - 14;
  const nx = G.M + 76 + 14, nom = nv ? b16Nombre(F).toUpperCase() : '???', sim = nv ? F.simbolo : '?', cw = Math.ceil(kancho(b15SimTxt(sim), 13, 'ChakraB')) + 14, fam = FA.n, famW = Math.ceil(kancho(fam, 13, 'Goldman')) + 2 * KM.pad;      /* La píldora solo lleva el nombre, sin símbolo */
  const anchoN = (t) => (typeof pancho === 'function' ? pancho(nom, Math.round(t * 1.3)) : kancho(nom, t, 'Goldman') * 1.1) + 6;
  let conPal = true, conFam = true, tam = 22; const cabe = () => nx + (conFam ? famW + 12 : 0) + anchoN(tam) + 12 + cw <= x1 - dw - (conPal ? pw + 10 : 0);
  while (!cabe() && tam > 18) tam--; if (!cabe()) conPal = false; if (!cabe()) conFam = false; while (!cabe() && tam > 13) tam--;
  const px = x1 - dw; for (let i = 0; i < 3; i++) { const on = nv > i, dx = px + i * 13 + 4, S = ui.bSello && ui.bSello.id === F.id ? ui.bSello : null; let r = 4;
    if (S && i + 1 > S.de && i + 1 <= S.a) { const u = ui.t - S.t0 - (i - S.de) * 0.25; if (u < 0) { ctx.fillStyle = K.apagado; ctx.beginPath(); ctx.arc(dx, cy, 4, 0, 6.2832); ctx.fill(); continue; } if (u < 0.5) { r = 4 + 4 * Math.sin(Math.min(1, u / 0.5) * Math.PI); ctx.save(); ctx.globalAlpha = 1 - u * 2; ctx.strokeStyle = B16_NIV[i][1]; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(dx, cy, 6 + u * 24, 0, 6.2832); ctx.stroke(); ctx.restore(); if (!S['son' + i] && typeof SON !== 'undefined' && SON.conoce) { S['son' + i] = 1; try { SON.conoce(i + 1); } catch (e) { } } } }
    ctx.fillStyle = K.borde; ctx.beginPath(); ctx.arc(dx, cy, r + 1.5, 0, 6.2832); ctx.fill(); ctx.fillStyle = on ? B16_NIV[i][1] : K.apagado; ctx.beginPath(); ctx.arc(dx, cy, r, 0, 6.2832); ctx.fill(); }
  if (conPal) ktx(pal[0], px - 10, cy - 7, 13, pal[1], 'right', 'Goldman');
  // la familia en su píldora, con su color
  let x = nx; if (conFam) { const w = famW, h = 24, py = Math.round(cy - h / 2); kpoli(x, py, w, h, 6, 0); ctx.fillStyle = FA.col; ctx.fill(); kpoli(x + 2, py + 2, w - 4, h - 4, 5, 0); ctx.fillStyle = '#0b1232'; ctx.fill();
    ktx(fam, x + w / 2, cy - 7, 13, FA.col, 'center', 'Goldman'); x += w + 12; }      /* Sin símbolo, el nombre centrado en su píldora. Si no cabe, la píldora se va entera */
  krot(nom, x, Math.round(cy - tam / 2), tam, { col: F.anti ? 'rojo' : 'azul' }); x += anchoN(tam) + 6;
  b15Chapa(sim, x, Math.round(cy - 10), nv ? F.carga : null); }

// ----- la columna izquierda. La escena y los tres iconos -----
function b16Icono(tipo, cx, cy, col) { const ctx = UI_CTX; ctx.save(); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (tipo === 'avanza') { for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.35 + i * 0.3; ctx.fillRect(cx - 10 + i * 0, cy - 6 + i * 4 - 0, 7 - i * 2, 2); } ctx.globalAlpha = 1; ctx.beginPath(); ctx.moveTo(cx - 1, cy - 8); ctx.lineTo(cx + 9, cy); ctx.lineTo(cx - 1, cy + 8); ctx.closePath(); ctx.fill(); }
  else if (tipo === 'ataca') { ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 - Math.PI / 2, r = i % 2 ? 4 : 10; ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); }
  else { ctx.beginPath(); ctx.arc(cx - 6, cy, 3.5, 0, 6.2832); ctx.fill(); for (const a of [-0.75, 0, 0.75]) { const ex = cx - 3 + Math.cos(a) * 13, ey = cy + Math.sin(a) * 11; ctx.beginPath(); ctx.moveTo(cx - 3, cy); ctx.lineTo(ex, ey); ctx.stroke(); ctx.beginPath(); ctx.arc(ex, ey, 2, 0, 6.2832); ctx.fill(); } }
  ctx.restore(); }
function b16BotonIco(ui, id, tipo, x, y, s, ab, sel) { const ctx = UI_CTX, foco = ui.foco === id, pul = ui.pulsado && ui.pulsado.id === id, on = sel || foco;
  kcaja(x, y + (pul ? 1 : 0), s, s, { col: on ? K.azul : ab ? K.azul3 : K.apagado, c: Math.min(8, s / 3), sombra: !pul, arriba: on ? '#1c7cf0' : K.panel, abajo: on ? '#0a4ec8' : K.panel2 });
  if (ab) b16Icono(tipo, x + s / 2, y + s / 2 + (pul ? 1 : 0), on ? '#ffffff' : K.hielo); else kcandado(x + s / 2 - 5, y + s / 2 - 7, K.tenue);
  kzona(id, x, y, s, s, 'b15:prueba:' + tipo); }
function b16Izq(ui, F, nv, G) { const ctx = UI_CTX, FA = B15_FAM[b15FamDe(F.id)], x = G.M, y = G.top, w = G.lw;
  // La escena se acorta y debajo va el cuadro de mensajes, entre el dibujo y los botones
  const D = b16Dlg(ui, F, nv, w), dy = G.bot - 8 - D.h, h = dy - KM.sep - y;
  kcaja(x, y, w, h, { col: nv ? 'azul3' : K.apagado, c: 6, relleno: '#060a22', brillo: false });
  b16Escena(F, x + 3, y + 3, w - 6, h - 6, ui.t, nv, ui); kzona('b16gira', x + 3, y + 3, w - 6, h - 6, 'giraPj');      /* Arrastrar o tocar la escena la gira (principal.js, giraPj) */
  // la luz de la familia, muy tenue, desde arriba. Solo color, nada que leer
  /* la luz de la familia ya va tramada en el fondo de píxeles */
  b16DlgPinta(ui, D, x, dy, w);
  const R = ui.bRes && ui.bRes.id === F.id ? ui.bRes : null, T = G.T, by = G.bot;
  [['avanza', 1], ['ataca', 1], ['decay', 2]].forEach(([q, pide], i) => b16BotonIco(ui, 'bp_' + q, q, x + i * (T + 6), by, T, nv >= pide, R && R.que === q && ui.t - R.t0 < 3));
  const prac = nv && typeof practicaHay === 'function' && F.papel !== 'arma' && practicaHay(F.clave);
  if (prac) { const pw = Math.min(140, w - 3 * (T + 6) - 4), px = x + w - pw; kboton('practica', px, by, pw, T, 'PRACTICE', ui, { tam: 13, accion: nv ? 'practica:' + F.clave : 'bp_no', apagado: !nv, fijo: true }); } }
// ----- el cuadro de mensajes bajo la escena -----
// Lo que antes salía en una línea bajo HOW TO BEAT IT. Lo que dice cada fuerza, el decay, andar, atacar, lo que falta por medir y la pista en reposo.
const B16_MSG = { avanza: 'This is how it moves in the hall.', ataca: 'Its attack. The warning always comes first.', pista: 'Pick a force to see what it does.', pista2: 'Pick a force to see what it does. Strong hurts it most and Immune does nothing.', nosee: 'Not seen yet.' };
const B16_DLG = { lh: 15, tam: 13, fu: 'ChakraB' };
// El mensaje de ahora y su color
function b16DlgMsg(ui, F, nv, ls) { const R = ui.bRes && ui.bRes.id === F.id ? ui.bRes : null, g = ui.guarda, arma = F.papel === 'arma';
  if (R && R.cerrado) return { s: nv ? b16Falta(F, g, R.que) : B16_MSG.nosee, col: nv ? K.amarillo : K.tenue, R };
  if (R && R.linea) return { s: R.linea, col: K.hielo, R };
  if (!nv) return { s: B16_MSG.nosee, col: K.tenue };
  if (nv < 2 && !arma) return { s: b16Falta(F, g, 'foton'), col: K.amarillo };
  if (arma) return { s: 'Pick a move to see it.', col: K.tenue };
  return { s: ls(B16_MSG.pista2).length <= ls.n ? B16_MSG.pista2 : B16_MSG.pista, col: K.tenue }; }
// El alto se reserva para el mensaje más largo de este ente, así nada salta al pulsar. Si alguno sale más largo, el alto crece y ya no baja
function b16Dlg(ui, F, nv, w) { const tw = w - 2 * KM.pad, ls = (s) => klineas(s, tw, B16_DLG.tam, B16_DLG.fu), g = ui.guarda, arma = F.papel === 'arma';
  const cand = [B16_MSG.avanza, B16_MSG.ataca, B16_MSG.pista, b16Decae(F)];
  if (!arma) B16_FZ.forEach(([q]) => cand.push(b16LineaF(F, q)));
  if (nv && nv < 2) cand.push(b16Falta(F, g, 'foton'), b16Falta(F, g, 'decay'));
  let n = Math.max(1, ...cand.filter(Boolean).map(s => ls(s).length)); ls.n = n;
  const M = b16DlgMsg(ui, F, nv, ls), L = ls(M.s || ''); B16.dlgN = B16.dlgN || {}; const k = F.id + '|' + nv + '|' + VW + '|' + w;
  n = Math.max(n, L.length, B16.dlgN[k] || 0); B16.dlgN[k] = n;
  return { ls: L, n, col: M.col, R: M.R, h: 2 * KM.pad + kaltoTxt(n, B16_DLG.lh, B16_DLG.tam) }; }
// La caja, la misma de toda la interfaz. Marco de píxel, pad de KM a los cuatro lados, sin raya de color. El texto va centrado en alto en el hueco reservado
function b16DlgPinta(ui, D, x, y, w) { const ctx = UI_CTX, R = D.R;
  kcaja(x, y, w, D.h, { col: 'azul3', c: 6, sombra: false, brillo: false });
  const th = kaltoTxt(D.ls.length, B16_DLG.lh, B16_DLG.tam), ty = y + Math.round((D.h - th) / 2), a = R ? clamp((ui.t - R.t0) / 0.18, 0, 1) : 1;
  ctx.save(); ctx.globalAlpha *= a; D.ls.forEach((l, k) => ktx(l, x + KM.pad, ty + k * B16_DLG.lh, B16_DLG.tam, D.col, 'left', B16_DLG.fu)); ctx.restore(); }

// ----- la columna derecha. Tres fichas, cómo vencerlo y dos frases -----
// Las tres fichas sin unidades de física. MASS dice la comparación (1/1836 of a proton, 97 protons) y LIFETIME la vida en palabras
const B16_UNI = /\b[kMGTP]?eV\b|\bMeV|\bGeV/;
function b16T3(F) { const Fi = b16Ficha(F), hadron = (F.quarks || []).length > 1, nuc = F.A >= 2 || (F.nuc && F.nuc[0] + F.nuc[1] >= 2), carga = b16Carga(F), vida = b16VidaPal(F.vidaS);
  let comp = b16Vale(Fi.masaComp) && !B16_UNI.test(String(Fi.masaComp)) ? String(Fi.masaComp) : ''; if (!comp && F.masaMeV > 0) comp = F.masaMeV <= 1e-6 ? 'almost nothing' : b16MasaComp(F.masaMeV);
  const largo = F.vidaS2 > 0 ? b16VidaPal(F.vidaS2) : '';
  return [
    { l: 'MASS', v: comp || 'No single mass', s: '', chica: !comp },
    { l: 'CHARGE', v: carga === null ? 'Many' : carga, col: carga === null ? K.hielo : b15ColQ(F.carga), quarks: hadron ? F.quarks : null, s: !hadron && nuc && F.A ? Math.abs(F.carga) + 'p ' + (F.A - Math.abs(F.carga)) + 'n' : '' },
    { l: 'LIFETIME', v: vida || 'One event', col: vida === 'Stable' ? K.verde : '#ffffff', s: largo ? 'or ' + largo : '', chica: !vida },      /* el kaón neutro lleva su vida larga debajo si cabe */
  ]; }
// La cifra grande. En Goldman si cabe en una línea, si no en la letra de cuerpo y en las líneas que pida, entera
function b16ValLs(Q, iw) { let tam = Q.chica ? 13 : 18, fu = Q.chica ? 'ChakraB' : 'Goldman'; while (tam > 13 && kancho(Q.v, tam, fu) > iw) tam--; if (kancho(Q.v, tam, fu) <= iw) return { ls: [trK(Q.v)], tam, fu };
  if (kancho(Q.v, 13, 'ChakraB') <= iw) return { ls: [trK(Q.v)], tam: 13, fu: 'ChakraB' }; return { ls: klineas(Q.v, iw, 13, 'ChakraB'), tam: 13, fu: 'ChakraB' }; }
function b16Ficha3(ui, F, nv, x, y, w, h) { const ctx = UI_CTX, gap = 6, tw = Math.floor((w - 2 * gap) / 3), T3 = b16T3(F);
  T3.forEach((Q, i) => { const tx = x + i * (tw + gap); kcaja(tx, y, tw, h, { col: 'azul3', c: 5, sombra: false, brillo: false, arriba: '#121b4c', abajo: '#0b1232' });
    const ix = tx + 8, iw = tw - 15; ktx(Q.l, ix, y + 7, 13, K.gris, 'left', 'Goldman');
    if (!nv) { ktx('???', ix, y + 23, 18, K.tenue, 'left', 'Goldman'); return; }
    const V = b16ValLs(Q, iw); V.ls.forEach((l, k) => ktx(l, ix, y + 23 + (V.tam > 13 ? 0 : 3) + k * 15, V.tam, Q.col || '#ffffff', 'left', V.fu));
    const sy = y + h - 20; if (Q.quarks) { const cs = b15QCols(Q.quarks), r = 6, sep = Math.min(17, Math.floor((iw - 4) / Q.quarks.length)); Q.quarks.forEach((q, k) => b16Quark(q, cs[k], ix + r + 1 + k * sep, sy + 7, r)); }
    else if (Q.s && V.ls.length === 1 && kancho(Q.s, 13, 'ChakraB') <= iw) ktx(Q.s, ix, sy, 13, K.gris, 'left', 'ChakraB'); }); }
// Una vida larga dicha en tiempo de persona. Las cortas no llevan subtítulo, la cifra basta
function b16VidaHumana(v) { if (!(v >= 60) || v === Infinity) return ''; const a = v / 3.156e7; if (a >= 1e9) return +(a / 1e9).toPrecision(2) + ' billion years'; if (a >= 1e6) return Math.round(a / 1e6) + ' million years'; if (a >= 2) return 'about ' + Math.round(a) + ' years';
  if (v >= 7200) return 'about ' + Math.round(v / 3600) + ' hours'; return 'about ' + Math.round(v / 60) + ' minutes'; }
// El alto de las tres fichas. Crece una línea si la comparación de la masa no cabe en una
function b16Alto3(F, w, nv, base) { if (!nv) return base; const iw = Math.floor((w - 12) / 3) - 15; let need = base;
  b16T3(F).forEach(Q => { const n = b16ValLs(Q, iw).ls.length; if (n >= 2) need = Math.max(need, 26 + n * 15 + (Q.quarks ? 20 : 4)); }); return need; }
// Una ficha de quark pequeña. Color de carga y la letra del sabor
function b16Quark(q, c, x, y, r) { const ctx = UI_CTX, anti = b15EsAnti(q), f = String(q).normalize('NFD').replace(/[̀-ͯ]/g, '')[0] || '?';
  ctx.fillStyle = K.borde; ctx.beginPath(); ctx.arc(x, y, r + 1.5, 0, 6.2832); ctx.fill(); if (anti) { ctx.strokeStyle = c; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, r - 1.2, 0, 6.2832); ctx.stroke(); } else { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill(); } }
// La fila de las cuatro fuerzas. Cada botón dice la fuerza y una palabra, del color de lo que hace
function b16Fila(ui, F, nv, x, y, w, h) { const ctx = UI_CTX, gap = 6, bw = Math.floor((w - 3 * gap) / 4), R = ui.bRes && ui.bRes.id === F.id ? ui.bRes : null;
  B16_FZ.forEach(([q, n], i) => { const bx = x + i * (bw + gap), id = 'bf_' + q, ab = nv >= 2, ef = ab ? b16Efecto(F, q) : null, E = ef ? B16_EF[ef] : null, on = R && R.que === q && ui.t - R.t0 < 4, foco = ui.foco === id, pul = ui.pulsado && ui.pulsado.id === id, fc = b16FzCol(q), dy = pul ? 1 : 0;
    kcaja(bx, y + dy, bw, h, { col: on ? fc : foco ? K.azul : ab ? K.azul3 : K.apagado, c: Math.min(8, h / 3), sombra: !pul, brillo: false, arriba: on ? '#1d2a6e' : K.panel, abajo: on ? '#121c52' : K.panel2 });
    const tx = bx + 10, mid = y + dy + h / 2; ktx(n, tx, mid - 15, 13, fc, 'left', 'Goldman');
    if (ab) ktx(E ? E[0] : '?', tx, mid + 1, 13, E ? E[1] : K.tenue, 'left', 'ChakraB'); else kcandado(tx, mid + 2, K.tenue);
    kzona(id, bx, y, bw, h, 'b15:prueba:' + q); }); }
function b16Der(ui, F, nv, G) { const ctx = UI_CTX, x = G.rx, w = G.rw, Fi = b16Ficha(F), T = G.T, R = ui.bRes && ui.bRes.id === F.id ? ui.bRes : null, arma = F.papel === 'arma', lin = 15, eti = 19, alto13 = 13;
  let y = G.top; const th = b16Alto3(F, w, nv, T > 40 ? 62 : 58); b16Ficha3(ui, F, nv, x, y, w, th); y += th;
  if (!nv) { y += 14; kcandado(x, y + 3, K.amarillo); const pista = b17Pista(F) || 'Find it in the hall.'; ktx(pista, x + 18, y, 13, K.amarillo, 'left', 'ChakraB'); return; }
  // MORE va abajo a la derecha, en la fila de los iconos de la izquierda. DID YOU KNOW ocupa el ancho que le deja
  const mw = Math.ceil(kancho('MORE', 13, 'Goldman')) + 52, fin = VH - G.M, que = Fi.que || '', dato = Fi.dato || '', lineas = (s, ww) => klineas(s, ww, 13, 'ChakraB'), ld = dato ? b16Envuelve(dato, w, w - mw - 16, (j) => fin - 13 - j * lin + 13 > G.bot - 4) : [];      /* Solo los renglones a la altura de MORE se estrechan, los de arriba usan todo el ancho */
  kboton('bmas', x + w - mw, G.bot, mw, T, 'MORE', ui, { tam: 14, accion: 'set:bMas:1', fijo: true });
  // la línea de la prueba ya no va aquí. Sus mensajes salen en el cuadro bajo la escena, así WHAT IT IS y DID YOU KNOW tienen más sitio
  // los bloques con su alto. El aire que sobra se reparte igual en los tres huecos y el último renglón acaba donde acaba la fila de iconos
  const bloque = (n) => eti + (n - 1) * lin + alto13, hBeat = arma ? 0 : eti + T, hDato = ld.length ? bloque(ld.length) : 0, nb = (arma ? 0 : 1) + 1 + (ld.length ? 1 : 0);
  const sobra = (q) => fin - y - hBeat - bloque(q.length) - hDato;
  let qv = lineas(que, w); if (sobra(qv) < nb * 8) { const fr = b15Frases(trK(que)); while (fr.length > 1 && sobra(lineas(fr.join(' '), w)) < nb * 8) fr.pop(); qv = lineas(fr.join(' '), w); }
  const gap = Math.max(8, Math.floor(sobra(qv) / nb)); y += gap;
  if (!arma) { ktx('HOW TO BEAT IT', x, y, 13, K.gris, 'left', 'Goldman'); y += eti; b16Fila(ui, F, nv, x, y, w, T); y += T + gap; }
  ktx('WHAT IT IS', x, y, 13, K.gris, 'left', 'Goldman'); y += eti; qv.forEach((l, k) => ktx(l, x, y + k * lin, 13, K.hielo, 'left', 'ChakraB')); y += (qv.length - 1) * lin + alto13 + gap;
  if (ld.length) { const dy = fin - hDato; ktx('DID YOU KNOW', x, dy, 13, K.amarillo, 'left', 'Goldman'); ld.forEach((l, k) => ktx(l, x, dy + eti + k * lin, 13, K.hielo, 'left', 'ChakraB')); } }
// Qué falta para saber más. Con la cuenta que queda
function b16Falta(F, g, que) { const c = g.cuaderno, k = F.clave, m = c.medidos[k] || 0, O = typeof OBSERVA !== 'undefined' && OBSERVA[k], pide = O ? 1 : UMBRAL_MEDIDO, n = Math.max(1, pide - m);
  return 'Measure it ' + (n === 1 ? 'once more' : n + ' more times') + ' to learn ' + (que === 'decay' ? 'how it decays.' : 'how to beat it.'); }

// Un párrafo que acaba abajo. El renglón j contado desde abajo (0 es el último) es estrecho si estrecho(j) lo dice. Se repite hasta que el número de renglones no cambia
function b16Envuelve(s, wAncho, wEstrecho, estrecho) { const pal = String(trK(s)).split(' ').filter(Boolean); let n = klineas(s, wAncho, 13, 'ChakraB').length, out = [];
  for (let vuelta = 0; vuelta < 6; vuelta++) { out = []; let l = ''; const ancho = (i) => estrecho(n - 1 - i) ? wEstrecho : wAncho;
    for (const q of pal) { const c = l ? l + ' ' + q : q; if (l && kancho(c, 13, 'ChakraB') > ancho(out.length)) { out.push(l); l = q; } else l = c; } if (l) out.push(l);
    if (out.length === n) break; n = out.length; }
  if (out.some((l, i) => kancho(l, 13, 'ChakraB') > (estrecho(out.length - 1 - i) ? wEstrecho : wAncho) + 0.5)) return klineas(s, wEstrecho, 13, 'ChakraB');      /* si no se asienta, todo estrecho como antes */
  return typeof trLineas === 'function' ? trLineas(out) : out; }
// ----- la página MORE. Historia, cuaderno y lo que es real, apilados y con desplazamiento -----
function b16Mas(ui, F, nv, G) { const ctx = UI_CTX, g = ui.guarda, x = G.rx, y = G.top, w = G.rw, h = VH - G.M - y, iw = w - 30, T = b16Textos(F, g), Fi = b16Ficha(F), out = [], lin = 16;
  kcaja(x, y, w, h, { col: F.anti ? 'rojo2' : 'azul3', c: 6, brillo: false });
  const tit = (s, col) => { out.push({ h: 26, sec: 1, pinta: (xx, yy) => { ktx(s, xx, yy + 2, 16, col || K.amarillo, 'left', 'Goldman'); } }); };
  const par = (s, o) => { o = o || {}; for (const l of klineas(s, iw - (o.dx || 0), 13, o.fu || 'ChakraB')) out.push({ h: lin, pinta: (xx, yy) => b15tx(l, xx + (o.dx || 0), yy, 13, o.col || K.hielo, 'left', o.fu || 'ChakraB', o.it) }); };
  const hueco = (n) => out.push({ h: n });
  const candado = (s) => { out.push({ h: 20, pinta: (xx, yy) => { kcandado(xx, yy + 2, K.amarillo); } }); out[out.length - 1].h = 0; par(s, { dx: 18, col: K.amarillo }); };
  if (b16Vale(Fi.lema)) { par(Fi.lema, { col: '#ffffff', fu: 'ChakraB', it: true }); hueco(14); }
  // HISTORY. Fecha, quién y dónde en una línea, y un párrafo corto
  tit('HISTORY'); const H = T.history; if (nv < 2) candado(b16Falta(F, g, 'hist').replace('how to beat it.', 'its history.'));
  else { const cab = [H.fecha, H.quien, H.donde].filter(b16Vale).join('  ·  '); if (cab) par(cab, { col: K.azul, fu: 'Goldman' }); hueco(4);
    const ps = H.txt.filter(q => q.nv <= nv && b16Vale(q.p)).map(q => q.p); if (ps.length) ps.slice(0, 2).forEach((p, i) => { if (i) hueco(6); par(p); }); else if (!cab) par('Nothing written yet.', { col: K.tenue }); }
  hueco(18);
  // LOGBOOK. El fragmento del cuaderno, si este ente tiene uno
  tit('SCIENCE CHECK'); const Rg = T.rigour, cw = Math.floor((iw - 16) / 2), real = Rg.real.filter(b16Vale).slice(0, 3).map(s => b15Frases(trK(s)).slice(0, 2).join(' ')), game = Rg.game.filter(b16Vale).slice(0, 3).map(s => b15Frases(trK(s)).slice(0, 2).join(' '));
  if (!real.length && !game.length) par('Nothing written yet.', { col: K.tenue });
  else { out.push({ h: 22, pinta: (xx, yy) => { ktx('REAL', xx, yy, 13, K.verde, 'left', 'Goldman'); ktx('GAME', xx + cw + 16, yy, 13, K.amarillo, 'left', 'Goldman'); } }); hueco(4);      /* REAL y GAME sin raya, el color va en la palabra */
    for (let i = 0; i < Math.max(real.length, game.length); i++) { const a = real[i] ? klineas(real[i], cw, 13, 'ChakraB') : [], b = game[i] ? klineas(game[i], cw, 13, 'ChakraB') : [];
      for (let k = 0; k < Math.max(a.length, b.length); k++) out.push({ h: lin, pinta: (xx, yy) => { if (a[k]) ktx(a[k], xx, yy, 13, K.hielo, 'left', 'ChakraB'); if (b[k]) ktx(b[k], xx + cw + 16, yy, 13, K.hielo, 'left', 'ChakraB'); } }); hueco(8); } }
  const fu=b16Fuentes(F); if (fu.length) { hueco(KM.sep+8);tit("SOURCES");const nw=Math.ceil(kancho(fu.length+".",13,"ChakraB"))+KM.gap;fu.forEach((f,i)=>{if(i)hueco(Math.round(KM.chico/2));klineas(f,iw-nw,13,"ChakraB").forEach((l,k)=>out.push({h:lin,pinta:(xx,yy)=>{if(!k)ktx(i+1+".",xx,yy,13,K.tenue,"left","ChakraB");ktx(l,xx+nw,yy,13,K.gris,"left","ChakraB")}})) }); }
  hueco(8);
  b15Panel(ui, 'mas|' + F.id + '|' + nv, out, x + 14, y + 12, iw, h - 24); }

// Los textos de MORE. Si un ente2 aún lleva texto provisional, se leen los del bestiario viejo de su monstruo
const B16_FUENTE_NO=/\.(md|js|mjs|py|json)\b|\bD\d{3,5}\b|fragment|ola\d|\bTODO\b|^none\b/i;function b16Fuentes(F){return(F.fuentes||[]).filter(b16Vale).map(f=>String(f).trim()).filter(f=>!B16_FUENTE_NO.test(f)).map(f=>/[.]$/.test(f)?f:f+".")}function  b16Textos(F, g) { const T = b15Textos(F, g); if (F.viejo || typeof BESTIARIO === 'undefined' || !BESTIARIO[F.clave]) return b16Ficcion(F, T);
  let V = null; const viejo = () => V || (V = b15Textos(Object.assign({}, F, { viejo: true, id: F.clave }), g));
  if (!T.history.txt.some(q => b16Vale(q.p))) T.history.txt = viejo().history.txt; if (!b16Vale(T.history.fecha) && viejo().history.fecha) T.history.fecha = viejo().history.fecha;
  if (!T.rigour.real.some(b16Vale) && !T.rigour.game.some(b16Vale)) T.rigour = viejo().rigour; return b16Ficcion(F, T); }
// Las frases de ficción del lore para la columna GAME cuando el ente no trae las suyas
const B16_FICCION = { todos: 'GALICERN, Varela and Souto are fictional.', anti: 'Matter and antimatter in a collision really do appear in balanced amounts. Where the antimatter of the universe went is still an open question.',
  gemelo: ['Nobody can make an anti person. The heaviest antinuclei ever seen have four nucleons.', 'CPT symmetry is real and no experiment has ever seen it fail. The twin is a picture of it, not a prediction.'] };
function b16Ficcion(F, T) { const G = T.rigour.game.filter(b16Vale); if (G.length >= 2) return T; const mas = F.clave === 'jefeGemelo' ? B16_FICCION.gemelo.slice() : F.anti ? [B16_FICCION.anti] : [];
  mas.push(B16_FICCION.todos); T.rigour = { real: T.rigour.real, game: G.concat(mas.filter(q => !G.includes(q))).slice(0, 3) }; return T; }
// El fragmento solo cuenta si tiene texto de verdad. La cabecera se lee como Night 1, Hall B, nunca la críptica

function b16Nombre(F) { const Z = typeof FICHA0 !== 'undefined' && (FICHA0[F.id] || FICHA0[F.clave]); let n = (F.ficha && b16Vale(F.ficha.nombre) && F.ficha.nombre) || (Z && Z.nombre) || trK(F.real || F.n || '');
  n = n.replace(/\([^)]*\)/g, '').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ₛʟ₀-₉]/g, '').replace(/\s+/g, ' ').trim(); return n || trK(F.n || ''); }
// ----- la ficha entera -----
function b16Fic(ui) { const g = ui.guarda, L = b15Lista(), F = fichaE(ui.ficha) || L[0]; if (!F) return; ui.ficha = F.id; const nv = bNivelE(F, g), G = b16Geo();
  if (!nv) ui.bMas = 0;
  b16Barra(ui, F, nv, G); b16Izq(ui, F, nv, G); if (ui.bMas) b16Mas(ui, F, nv, G); else b16Der(ui, F, nv, G); }

// ----- la pantalla y las teclas -----
function bCuaderno(ui) { kfondo(ui, 'foco'); try { b15Reset(); if (ui.bVer) b16Fic(ui); else b15Ind(ui); } catch (e) { if (!B15.roto || B15.roto !== e.message) { B15.roto = e.message; try { console.error('[coq] bestiario ' + e.message + '\n' + e.stack); } catch (q) { } } throw e; } }
function bAccion(ui, g, a, accion) { const q = a.split(':');
  if (q[0] === 'prueba') { b16Prueba(ui, q[1]); return; }
  if (q[0] === 'sm') { const i = +q[1]; if (ui.bSm === i && ui.t - (ui.tSm || 0) > 0.25) { const E = b15SmQuien(B15_SM[i], g); if (E.length) accion('ficha:' + E[0].id); } ui.bSm = i; ui.tSm = ui.t; ui.foco = 'bsm_' + i; return; } }
// Teclas de número. En el índice cambian de vista y en la ficha de pestaña.
function bTeclaNum(ui, k) { const n = +k; if (!(n >= 1)) return false; if (ui.bVer) { if (n > 5 || ui.bMas) return false; b16Prueba(ui, ['foton', 'gluon', 'w', 'z', 'decay'][n - 1]); return true; } if (n > B15_VISTAS.length) return false; ui.bVis = n - 1; return true; }
// Las flechas. En la ficha, arriba y abajo abren, leen y cambian de pestaña, y los lados pasan de ficha. En el índice depende de la vista.
function bFoco(ui, d, lado, accion) { const L = b15Lista(), o = L.map(F => F.id);
  if (ui.bVer) { if (!lado) { if (ui.bMas) { if (bTecla(ui, d)) return; if (d < 0) ui.bMas = 0; return; } if (d > 0 && bNivelE(fichaE(ui.ficha), ui.guarda)) ui.bMas = 1; return; }      /* abajo abre MORE y arriba vuelve */
    let j = o.indexOf(ui.ficha); if (j < 0) j = 0; accion('ficha:' + o[(j + d + o.length) % o.length]); return; }
  const v = ui.bVis || 0;
  if (v === 1) { const T = ui.bTlLista || o; let j = T.indexOf(ui.foco && ui.foco.slice(6)); j = j < 0 ? 0 : clamp(j + d, 0, T.length - 1); ui.foco = 'ficha_' + T[j]; ui.ficha = T[j]; ui.bTlTec = 1; return; }
  if (v === 2) { const C = B15_SM[clamp(ui.bSm || 0, 0, B15_SM.length - 1)]; let r = C[0], c = C[1]; if (lado) c = clamp(c + d, 0, 4); else r = clamp(r + d, 0, 3); let i = B15_SM.findIndex(q => q[0] === r && q[1] === c); if (c === 4) i = B15_SM.length - 1; if (i >= 0) { ui.bSm = i; ui.foco = 'bsm_' + i; } return; }
  let fi = clamp(ui.bFam || 0, 0, 7), Q = b15DeFam(fi).map(F => F.id), i = Q.indexOf(ui.ficha); const n = Q.length, cols = n <= 4 ? Math.max(1, n) : Math.ceil(n / 2);
  if (i < 0) i = 0; else if (lado) i = (i + d + n) % n; else { const k = i + d * cols; if (k >= 0 && k < n) i = k; else { for (let s = 0; s < 8; s++) { fi = (fi + d + 8) % 8; if (b15DeFam(fi).length) break; } ui.bFam = fi; Q = b15DeFam(fi).map(F => F.id); i = d > 0 ? 0 : Q.length - 1; } }
  if (Q[i]) { ui.ficha = Q[i]; ui.foco = 'ficha_' + Q[i]; } }
// La rueda. En la ficha cerrada, hacia abajo abre la pestaña entera.
function bRuedaF(ui, dy) { if (ui.bVer && !ui.bMas) return false; return bRueda(ui, dy); }
