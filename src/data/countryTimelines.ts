import type { PlaceId } from "./worldPlaces";

export type TimelineKind = "origin" | "school" | "arrival" | "federation" | "sport" | "medal" | "world";

export type TimelineEvent = {
  year: string;
  title: string;
  text: string;
  kind: TimelineKind;
  places?: PlaceId[];
  routes?: [PlaceId, PlaceId][];
};

export type HistoryTimeline = {
  id: string;
  title: string;
  hangul: string;
  summary: string;
  events: TimelineEvent[];
};

export const generalHistory: HistoryTimeline = {
  id: "general",
  title: "Historia general",
  hangul: "태권도의 역사",
  summary:
    "Del combate a mano vacía de los antiguos reinos coreanos al deporte olímpico practicado en más de 200 países: así se formó el Taekwondo.",
  events: [
    {
      year: "37 a. C.–668",
      title: "Los Tres Reinos",
      text: "En Goguryeo, Baekje y Silla se practican técnicas de combate sin armas. Los murales de las tumbas de Goguryeo muestran figuras en posturas de lucha.",
      kind: "origin",
      places: ["pyongyang", "gyeongju", "seoul"],
    },
    {
      year: "Siglo VI",
      title: "Los Hwarang de Silla",
      text: "Jóvenes nobles se forman en artes marciales, estudio y un código ético de lealtad y valor. Su espíritu inspira la filosofía del Taekwondo.",
      kind: "origin",
      places: ["gyeongju"],
    },
    {
      year: "918–1392",
      title: "Goryeo y el subak",
      text: "El subak, combate con manos y pies, se practica en el ejército y como exhibición. El nombre del poomsae Koryo honra esta época.",
      kind: "origin",
      places: ["kaesong"],
    },
    {
      year: "1790",
      title: "Joseon y el taekkyeon",
      text: "El taekkyeon se juega en los pueblos como arte de piernas. Ese año se publica el Muyedobotongji, manual ilustrado de artes marciales.",
      kind: "origin",
      places: ["seoul"],
    },
    {
      year: "1910–1945",
      title: "Ocupación japonesa",
      text: "Se restringen las prácticas culturales coreanas. Muchos practicantes entrenan en secreto o conocen el karate durante sus estudios en Japón.",
      kind: "origin",
      routes: [["seoul", "tokyo"]],
    },
    {
      year: "1944–1946",
      title: "Nacen los kwan",
      text: "Tras la liberación se abren escuelas como Chung Do Kwan, Song Moo Kwan, Moo Duk Kwan y Ji Do Kwan, cada una con su estilo.",
      kind: "school",
      places: ["seoul"],
    },
    {
      year: "1955",
      title: "Un nombre común",
      text: "Se adopta el nombre Taekwondo (跆拳道): el camino del pie y el puño, para unificar a las escuelas.",
      kind: "federation",
      places: ["seoul"],
    },
    {
      year: "1959",
      title: "Asociación Coreana",
      text: "Se funda la asociación nacional que organiza grados, exámenes y competencias entre los kwan.",
      kind: "federation",
      places: ["seoul"],
    },
    {
      year: "1971",
      title: "Deporte nacional",
      text: "Corea declara el Taekwondo su deporte nacional y lo integra a escuelas y al servicio militar.",
      kind: "sport",
      places: ["seoul"],
    },
    {
      year: "1972",
      title: "Kukkiwon",
      text: "Se inaugura en Seúl la sede mundial que certifica los dan y conserva los poomsae oficiales.",
      kind: "school",
      places: ["seoul"],
    },
    {
      year: "1973",
      title: "Federación Mundial",
      text: "Nace la World Taekwondo Federation y se celebra en Seúl el primer Campeonato Mundial.",
      kind: "world",
      routes: [["seoul", "mexicoCity"], ["seoul", "washington"], ["seoul", "germany"], ["seoul", "bogota"], ["seoul", "sydney"], ["seoul", "paris"]],
    },
    {
      year: "1988",
      title: "Exhibición olímpica",
      text: "El Taekwondo se presenta como deporte de exhibición en los Juegos Olímpicos de Seúl.",
      kind: "sport",
      places: ["seoul"],
    },
    {
      year: "1994",
      title: "Aceptación del COI",
      text: "El Comité Olímpico Internacional aprueba el Taekwondo como deporte oficial del programa olímpico.",
      kind: "federation",
      routes: [["seoul", "paris"]],
    },
    {
      year: "2000",
      title: "Debut en Sídney",
      text: "Primera competencia olímpica oficial, con ocho categorías de peso para hombres y mujeres.",
      kind: "medal",
      routes: [["seoul", "sydney"]],
    },
    {
      year: "2012",
      title: "Petos electrónicos",
      text: "En Londres se usan petos con sensores para puntuar los golpes de forma más justa.",
      kind: "sport",
      routes: [["seoul", "london"]],
    },
    {
      year: "2017",
      title: "World Taekwondo",
      text: "La federación internacional cambia su nombre a World Taekwondo.",
      kind: "world",
      routes: [["seoul", "mexicoCity"], ["seoul", "washington"], ["seoul", "germany"], ["seoul", "bogota"], ["seoul", "sydney"], ["seoul", "paris"]],
    },
    {
      year: "2021",
      title: "Debut paralímpico",
      text: "El para-taekwondo entra por primera vez en los Juegos Paralímpicos de Tokio 2020.",
      kind: "medal",
      routes: [["seoul", "tokyo"]],
    },
  ],
};

export const countryTimelines: Record<string, TimelineEvent[]> = {
  kr: [
    { year: "1945", title: "Liberación", text: "Con el fin de la ocupación se abren los kwan en Seúl y otras ciudades.", kind: "school", places: ["seoul"] },
    { year: "1955", title: "Nombre oficial", text: "Los maestros adoptan el nombre Taekwondo para el arte marcial coreano.", kind: "federation", places: ["seoul"] },
    { year: "1959", title: "Asociación nacional", text: "Se funda la asociación que reúne a las escuelas y organiza exámenes.", kind: "federation", places: ["seoul"] },
    { year: "1971", title: "Deporte nacional", text: "El gobierno lo declara deporte nacional y llega a escuelas y cuarteles.", kind: "sport", places: ["seoul"] },
    { year: "1972", title: "Kukkiwon", text: "Abre en Seúl la sede central de formación y certificación de grados.", kind: "school", places: ["seoul"] },
    { year: "1973", title: "Primer Mundial", text: "Seúl recibe el primer Campeonato Mundial y nace la federación mundial.", kind: "world", routes: [["seoul", "mexicoCity"], ["seoul", "washington"], ["seoul", "germany"], ["seoul", "bogota"], ["seoul", "sydney"], ["seoul", "paris"]] },
    { year: "1988", title: "Juegos de Seúl", text: "El Taekwondo se muestra al mundo como deporte de exhibición olímpica.", kind: "sport", places: ["seoul"] },
    { year: "2000", title: "Oro olímpico", text: "En el debut olímpico de Sídney, Corea gana tres medallas de oro.", kind: "medal", routes: [["seoul", "sydney"]] },
    { year: "2011", title: "Patrimonio UNESCO", text: "El taekkyeon, raíz tradicional de las patadas, es reconocido como patrimonio inmaterial.", kind: "origin", places: ["seoul"] },
    { year: "2018", title: "Ley del deporte nacional", text: "Una ley designa oficialmente al Taekwondo como deporte nacional de Corea.", kind: "federation", places: ["seoul"] },
  ],
  co: [
    { year: "1970s", title: "Llegan los maestros", text: "Maestros coreanos y colombianos formados en el exterior abren los primeros dojangs.", kind: "arrival", routes: [["seoul", "bogota"]] },
    { year: "1970s", title: "Bogotá, Medellín y Cali", text: "Las tres ciudades se convierten en los primeros centros de práctica del país.", kind: "school", places: ["bogota", "medellin", "cali"] },
    { year: "1975", title: "Primeras ligas", text: "Se organizan ligas departamentales que reúnen a clubes y practicantes.", kind: "federation", places: ["bogota", "medellin", "cali"] },
    { year: "1980s", title: "Federación Colombiana", text: "Se ordenan cinturones, exámenes y un calendario de competencia nacional.", kind: "federation", places: ["bogota"] },
    { year: "1990s", title: "Selecciones nacionales", text: "Colombia compite en Juegos Bolivarianos, Centroamericanos y Panamericanos.", kind: "sport", routes: [["bogota", "lima"], ["bogota", "mexicoCity"]] },
    { year: "2000s", title: "Podios internacionales", text: "Llegan medallas panamericanas y mundiales en kyorugi y poomsae.", kind: "medal", routes: [["bogota", "mexicoCity"], ["bogota", "rio"], ["bogota", "seoul"]] },
    { year: "Hoy", title: "Nuevas generaciones", text: "Clubes de todo el país, como Equilibrio, forman deportistas y personas con valores.", kind: "school", places: ["bogota", "medellin", "cali"] },
  ],
  mx: [
    { year: "1969", title: "Llega Dai Won Moon", text: "El maestro coreano empieza a enseñar en Ciudad de México.", kind: "arrival", routes: [["seoul", "mexicoCity"]] },
    { year: "1970s", title: "Federación Mexicana", text: "Se formaliza la federación y el arte se extiende por los estados.", kind: "federation", places: ["mexicoCity", "guadalajara", "monterrey"] },
    { year: "1988", title: "Exhibición en Seúl", text: "México compite en el Taekwondo de exhibición de los Juegos de Seúl.", kind: "sport", routes: [["mexicoCity", "seoul"]] },
    { year: "2000", title: "Primera medalla", text: "Víctor Estrada gana bronce en el debut olímpico de Sídney.", kind: "medal", routes: [["mexicoCity", "sydney"]] },
    { year: "2004", title: "Plata y bronce", text: "Óscar e Iridia Salazar suben al podio en Atenas.", kind: "medal", routes: [["mexicoCity", "athens"]] },
    { year: "2008", title: "Doble oro", text: "Guillermo Pérez y María del Rosario Espinoza ganan oro en Pekín.", kind: "medal", routes: [["mexicoCity", "beijing"]] },
    { year: "2016", title: "Tradición olímpica", text: "María Espinoza gana plata en Río y suma tres medallas olímpicas.", kind: "medal", routes: [["mexicoCity", "rio"]] },
  ],
  us: [
    { year: "1956", title: "Jhoon Rhee en Texas", text: "El maestro Jhoon Rhee enseña en una universidad de Texas.", kind: "arrival", routes: [["seoul", "texas"]] },
    { year: "1962", title: "Escuela en Washington", text: "Rhee abre su escuela en la capital y el arte gana visibilidad.", kind: "school", routes: [["texas", "washington"]] },
    { year: "1974", title: "US Taekwondo Union", text: "Se organiza la unión nacional que conecta clubes y torneos.", kind: "federation", places: ["washington"] },
    { year: "1970s–80s", title: "Cine y televisión", text: "Las artes marciales se popularizan y las escuelas se multiplican.", kind: "world", places: ["losAngeles", "newYork"] },
    { year: "1988", title: "Exhibición olímpica", text: "Estados Unidos compite en el Taekwondo de exhibición de Seúl.", kind: "sport", places: ["seoul"] },
    { year: "2000", title: "Oro en Sídney", text: "Steven López gana el oro olímpico.", kind: "medal", routes: [["texas", "sydney"]] },
    { year: "2004", title: "Bicampeón", text: "Steven López repite el oro olímpico en Atenas.", kind: "medal", routes: [["texas", "athens"]] },
  ],
  de: [
    { year: "1960s", title: "Demostraciones coreanas", text: "Equipos de demostración recorren Europa central y despiertan el interés.", kind: "arrival", routes: [["seoul", "germany"]] },
    { year: "1965", title: "Primeras escuelas", text: "Abren los primeros clubes alemanes de Taekwondo.", kind: "school", places: ["germany"] },
    { year: "1981", title: "Deutsche Taekwondo Union", text: "Se funda la unión nacional integrada a la estructura europea.", kind: "federation", places: ["germany"] },
    { year: "1990s", title: "Escuela técnica", text: "Un modelo de clubes y formación de entrenadores muy estructurado.", kind: "school", places: ["germany"] },
    { year: "2000", title: "Plata olímpica", text: "Faissal Ebnoutalib gana plata en el debut olímpico de Sídney.", kind: "medal", routes: [["germany", "sydney"]] },
  ],
};
