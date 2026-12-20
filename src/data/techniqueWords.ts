/** Cada palabra del dojang: [hangul, romanización, español, inglés]. */
const palabras = {
  arae: ["아래", "Arae", "Abajo", "Low"],
  momtong: ["몸통", "Momtong", "Tronco", "Trunk"],
  eolgul: ["얼굴", "Eolgul", "Cara", "Face"],
  makki: ["막기", "Makki", "Defensa", "Block"],
  an: ["안", "An", "Hacia adentro", "Inward"],
  bakkat: ["바깥", "Bakkat", "Hacia afuera", "Outward"],
  sonnal: ["손날", "Sonnal", "Canto de la mano", "Hand blade"],
  hansonnal: ["한손날", "Hansonnal", "Canto de una mano", "Single hand blade"],
  batangson: ["바탕손", "Batangson", "Talón de la palma", "Palm heel"],
  goduro: ["거들어", "Goduro", "Con apoyo", "Assisted"],
  hecho: ["헤쳐", "Hecho", "Abriendo", "Spreading"],
  otgoreo: ["엇걸어", "Otgoreo", "Cruzando", "Crossed"],
  gawi: ["가위", "Gawi", "Tijera", "Scissors"],
  oesanteul: ["외산틀", "Oe santeul", "Media montaña", "Half mountain"],
  jebipoom: ["제비품", "Jebipoom", "Forma de golondrina", "Swallow form"],
  bituro: ["비틀어", "Bituro", "Torciendo", "Twisting"],
  mok: ["목", "Mok", "Cuello", "Neck"],
  baro: ["바로", "Baro", "Lado contrario al pie delantero", "Reverse side"],
  bandae: ["반대", "Bandae", "Mismo lado del pie delantero", "Same side"],
  dubeon: ["두번", "Dubeon", "Dos veces", "Twice"],
  jireugi: ["지르기", "Jireugi", "Puñetazo", "Punch"],
  yeop: ["옆", "Yeop", "Lateral", "Side"],
  pyonsonkkeut: ["편손끝", "Pyonsonkkeut", "Punta de los dedos", "Spear hand"],
  seweo: ["세워", "Seweo", "En vertical", "Upright"],
  jjireugi: ["찌르기", "Jjireugi", "Estocada", "Thrust"],
  deungjumeok: ["등주먹", "Deungjumeok", "Revés del puño", "Back fist"],
  mejumeok: ["메주먹", "Mejumeok", "Puño martillo", "Hammer fist"],
  jumeok: ["주먹", "Jumeok", "Puño", "Fist"],
  du: ["두", "Du", "Dos", "Two"],
  jeocheo: ["젖혀", "Jeocheo", "Palma hacia arriba", "Turned up"],
  dangyeo: ["당겨", "Dangyeo", "Jalando", "Pulling"],
  teok: ["턱", "Teok", "Mentón", "Chin"],
  bo: ["보", "Bo", "Cubierto", "Covered"],
  ap: ["앞", "Ap", "Frontal", "Front"],
  naeryeo: ["내려", "Naeryeo", "Descendente", "Downward"],
  dollyeo: ["돌려", "Dollyeo", "Circular", "Turning"],
  pyojeok: ["표적", "Pyojeok", "Al blanco", "Target"],
  palkup: ["팔굽", "Palkup", "Codo", "Elbow"],
  chigi: ["치기", "Chigi", "Golpe", "Strike"],
  chagi: ["차기", "Chagi", "Patada", "Kick"],
  mureup: ["무릎", "Mureup", "Rodilla", "Knee"],
  dubal: ["두발", "Dubal", "Dos pies", "Two feet"],
  dangseong: ["당성", "Dangseong", "Alternando en el aire", "Alternating in the air"],
  twio: ["뛰어", "Twio", "En salto", "Jumping"],
  seogi: ["서기", "Seogi", "Posición", "Stance"],
  kubi: ["굽이", "Kubi", "Flexión larga", "Long bend"],
  dwit: ["뒷", "Dwit", "Atrás", "Back"],
  beom: ["범", "Beom", "Tigre", "Tiger"],
  juchum: ["주춤", "Juchum", "Jinete", "Horse riding"],
  moa: ["모아", "Moa", "Juntos", "Closed"],
  naranhi: ["나란히", "Naranhi", "Paralelo", "Parallel"],
  koa: ["꼬아", "Koa", "Cruzado", "Crossed"],
  wen: ["왼", "Wen", "Izquierda", "Left"],
  oreun: ["오른", "Oreun", "Derecha", "Right"],
  junbi: ["준비", "Junbi", "Preparado", "Ready"],
  hakdari: ["학다리", "Hakdari", "Pata de grulla", "Crane leg"],
  dwi: ["뒤", "Dwi", "Atrás", "Back"],
  huryeo: ["후려", "Huryeo", "Enganchando", "Hooking"],
  mireo: ["밀어", "Mireo", "Empujando", "Pushing"],
  charyeot: ["차렷", "Charyeot", "Atención", "Attention"],
  kyeongnye: ["경례", "Kyeong-nye", "Saludo", "Bow"],
  sijak: ["시작", "Sijak", "Comenzar", "Begin"],
  geuman: ["그만", "Geuman", "Alto", "Stop"],
  volver: ["바로", "Baro", "Volver", "Return"],
  swieo: ["쉬어", "Swieo", "Descanso", "Rest"],
  dora: ["돌아", "Dora", "Girar", "Turn"],
  kyesok: ["계속", "Kyesok", "Continuar", "Continue"],
  kalyeo: ["갈려", "Kalyeo", "Separarse", "Break"],
  hana: ["하나", "Hana", "Uno", "One"],
  dul: ["둘", "Dul", "Dos", "Two"],
  set: ["셋", "Set", "Tres", "Three"],
  net: ["넷", "Net", "Cuatro", "Four"],
  daseot: ["다섯", "Daseot", "Cinco", "Five"],
  yeoseot: ["여섯", "Yeoseot", "Seis", "Six"],
  ilgop: ["일곱", "Ilgop", "Siete", "Seven"],
  yeodeol: ["여덟", "Yeodeol", "Ocho", "Eight"],
  ahop: ["아홉", "Ahop", "Nueve", "Nine"],
  yeol: ["열", "Yeol", "Diez", "Ten"],
  do: ["도", "Do", "Camino", "Way"],
  jang: ["장", "Jang", "Lugar", "Place"],
  bok: ["복", "Bok", "Ropa", "Clothing"],
  ti: ["띠", "Ti", "Cinturón", "Belt"],
  sabeom: ["사범", "Sabeom", "Maestro", "Master"],
  kwanjang: ["관장", "Kwanjang", "Director", "Director"],
  nim: ["님", "Nim", "Trato de honor", "Honorific"],
  poomsae: ["품새", "Poomsae", "Forma", "Form"],
  kyorugi: ["겨루기", "Kyorugi", "Combate", "Sparring"],
  kyokpa: ["격파", "Kyokpa", "Rotura", "Breaking"],
  kamsa: ["감사", "Kamsa", "Agradecimiento", "Gratitude"],
  hamnida: ["합니다", "Hamnida", "Hago (formal)", "I do (formal)"],
} satisfies Record<string, [string, string, string, string]>;

export type PalabraId = keyof typeof palabras;
export type Palabra = {
  hangul: string;
  romanizacion: string;
  es: string;
  en: string;
};
export type Nombre = Palabra & { palabras: Palabra[] };

export function nombre(ids: PalabraId[], es: string, en: string): Nombre {
  const lista = ids.map((id) => {
    const [hangul, romanizacion, esPalabra, enPalabra] = palabras[id];
    return { hangul, romanizacion, es: esPalabra!, en: enPalabra! } as Palabra;
  });
  return {
    hangul: lista.map((palabra) => palabra.hangul).join(" "),
    romanizacion: lista
      .map((palabra, index) =>
        index ? palabra.romanizacion.toLowerCase() : palabra.romanizacion,
      )
      .join(" "),
    es,
    en,
    palabras: lista,
  };
}
