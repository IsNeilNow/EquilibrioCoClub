import {
  buildPose,
  type ArmId,
  type KickId,
  type PoseInput,
} from "@/lib/figure/moves";
import type { FigurePose } from "@/lib/figure/solver";
import type { Cuadro } from "./poomsaeForms";
import { nombre, type Nombre, type PalabraId } from "./techniqueWords";

export type MovimientoTermino = {
  nombre: Nombre;
  /** Un guion por cada paso escrito en la ficha. */
  pasos: { cuadros: Cuadro[]; final: FigurePose }[];
  icono: FigurePose;
  vista: number;
  camara?: [number, number, number];
};

type Toma = PoseInput | PoseInput[];

const guardia: PoseInput = { stance: "guardia", front: "L", arms: "guardia", side: "L" };
const firme: PoseInput = { stance: "charyeot", arms: "costados" };
const listo: PoseInput = { stance: "naranhi", arms: "junbi" };
const jinete: PoseInput = { stance: "juchum", arms: "cintura" };
const patea = (kick: KickId, arms: ArmId = "guardia"): PoseInput => ({ kick, arms, side: "R" });
const brazo = (arms: ArmId, stance: PoseInput["stance"] = "apkubi"): PoseInput => ({
  stance,
  front: "L",
  arms,
  side: "L",
});
const carga: PoseInput = brazo("carga");

function animar(tomas: Toma[]): MovimientoTermino["pasos"] {
  return tomas.map((toma) => {
    const lista = Array.isArray(toma) ? toma : [toma];
    const cuadros = lista.map((input) => {
      const golpe = Boolean(input.kick && !["rodilla", "cargaLado", "cargaAtras", "saltoCarga", "naeryeoAlto"].includes(input.kick)) ||
        /^(jireugi|punta|codo|reves|martillo)/.test(input.arms);
      return { pose: buildPose(input), duracion: golpe ? 0.3 : 0.65, golpe };
    });
    return { cuadros, final: cuadros.at(-1)!.pose };
  });
}

const conteo = ["hana", "dul", "set", "net", "daseot", "yeoseot", "ilgop", "yeodeol", "ahop", "yeol"] as const;
const enIngles = ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
const enEspanol = ["Uno", "Dos", "Tres", "Cuatro", "Cinco", "Seis", "Siete", "Ocho", "Nueve", "Diez"];

type Ficha = [PalabraId[], string, string, Toma[], Partial<{ icono: PoseInput; vista: number; camara: [number, number, number] }>?];

const perfil = { vista: -62, camara: [3.4, 1.5, 1.2] as [number, number, number] };

const fichas: Record<string, Ficha> = {
  charyeot: [["charyeot"], "Atención / firmes", "Attention", [firme, firme, firme, firme], { vista: 12 }],
  "kyeong-nye": [["kyeongnye"], "Saludo (reverencia)", "Bow", [firme, { ...firme, lean: [38, 0] }, { ...firme, lean: [42, 0] }, firme], { ...perfil, icono: { ...firme, lean: [42, 0] } }],
  junbi: [["junbi"], "Preparados", "Ready", [{ stance: "naranhi", arms: "costados" }, [{ stance: "naranhi", arms: "guardia" }, listo], listo, listo], { icono: listo, vista: 16 }],
  sijak: [["sijak"], "Comenzar", "Begin", [listo, guardia, [brazo("carga"), brazo("jireugi")]], { icono: brazo("jireugi", "guardia"), vista: -50 }],
  geuman: [["geuman"], "Alto / terminar", "Stop", [[brazo("jireugi"), { ...listo, arms: "alto", side: "R" }], { stance: "naranhi", arms: "costados" }, listo], { icono: { stance: "naranhi", arms: "alto", side: "R" }, vista: -48 }],
  baro: [["volver"], "Volver a la posición inicial", "Return", [[brazo("jireugi"), { stance: "naranhi", arms: "guardia" }], listo, listo], { icono: listo, vista: -30 }],
  swieo: [["swieo"], "Descanso", "Rest", [{ stance: "naranhi", arms: "costados" }, { stance: "naranhi", arms: "espalda" }, { stance: "naranhi", arms: "espalda" }], { icono: { stance: "naranhi", arms: "espalda" }, vista: 160 }],
  dora: [["dora"], "Girar", "Turn", [guardia, { ...guardia, facing: 95 }, { ...guardia, facing: 180 }], { icono: guardia, vista: 120 }],
  kyesok: [["kyesok"], "Continuar", "Continue", [guardia, [patea("rodilla"), patea("ap"), patea("rodilla"), guardia]], { icono: guardia, vista: -46 }],
  kalyeo: [["kalyeo"], "Separarse (combate)", "Break", [[guardia, { ...guardia, at: [0, -0.45] }], { stance: "naranhi", arms: "costados", at: [0, -0.45] }, { stance: "naranhi", arms: "costados", at: [0, -0.45] }], { icono: { stance: "naranhi", arms: "cruz" }, vista: 8 }],

  "juchum-seogi": [["juchum", "seogi"], "Posición del jinete", "Horse riding stance", [{ stance: "juchum", arms: "costados" }, jinete, jinete, [jinete, { ...jinete, arms: "jireugi" }]], { icono: jinete, vista: 14 }],
  "ap-seogi": [["ap", "seogi"], "Posición corta adelante", "Walking stance", [brazo("cintura", "ap"), brazo("cintura", "ap"), brazo("cintura", "ap")], { vista: -58 }],
  "ap-kubi": [["ap", "kubi"], "Posición larga adelante", "Long front stance", [brazo("cintura", "ap"), brazo("cintura"), brazo("cintura"), brazo("cintura")], { ...perfil, icono: brazo("cintura") }],
  "dwit-kubi": [["dwit", "kubi"], "Posición atrasada", "Back stance", [brazo("cintura", "ap"), brazo("cintura", "dwitkubi"), brazo("cintura", "dwitkubi"), brazo("sonnal", "dwitkubi")], { ...perfil, icono: brazo("sonnal", "dwitkubi") }],
  "moa-seogi": [["moa", "seogi"], "Pies juntos", "Closed stance", [{ stance: "moa", arms: "costados" }, { stance: "moa", arms: "costados" }, { stance: "moa", arms: "boJumeok" }], { icono: { stance: "moa", arms: "cintura" }, vista: 14 }],
  "beom-seogi": [["beom", "seogi"], "Posición del tigre", "Tiger stance", [brazo("cintura", "beom"), brazo("cintura", "beom"), brazo("batangson", "beom")], { ...perfil, icono: brazo("guardia", "beom") }],
  "hakdari-seogi": [["hakdari", "seogi"], "Posición de la grulla", "Crane stance", [{ stance: "naranhi", arms: "cintura" }, { stance: "hakdari", front: "L", arms: "sanmak", side: "L" }, { stance: "hakdari", front: "L", arms: "sanmak", side: "L" }], { icono: { stance: "hakdari", front: "L", arms: "sanmak", side: "L" }, vista: 10 }],

  "ap-chagi": [["ap", "chagi"], "Patada frontal", "Front kick", [[guardia, patea("rodilla")], patea("ap"), patea("rodilla"), guardia], { ...perfil, icono: patea("ap") }],
  "dollyo-chagi": [["dollyeo", "chagi"], "Patada circular", "Roundhouse kick", [[guardia, patea("rodilla")], patea("cargaLado"), patea("dollyo"), [patea("dollyo"), patea("cargaLado"), guardia]], { ...perfil, icono: patea("dollyo") }],
  "yeop-chagi": [["yeop", "chagi"], "Patada lateral", "Side kick", [[guardia, patea("rodilla")], patea("cargaLado"), patea("yeop"), [patea("yeop"), patea("cargaLado"), guardia]], { ...perfil, icono: patea("yeop") }],
  "dwit-chagi": [["dwi", "chagi"], "Patada hacia atrás", "Back kick", [guardia, patea("cargaAtras"), patea("dwit"), [patea("cargaAtras"), guardia]], { ...perfil, icono: patea("dwit") }],
  "naeryeo-chagi": [["naeryeo", "chagi"], "Patada descendente (hacha)", "Axe kick", [[guardia, patea("rodilla"), patea("naeryeoAlto")], patea("naeryeo"), [patea("naeryeo"), guardia]], { ...perfil, icono: patea("naeryeoAlto") }],
  "huryeo-chagi": [["huryeo", "chagi"], "Patada de gancho", "Hook kick", [[guardia, patea("cargaLado")], patea("huryeoFuera"), patea("huryeo"), [patea("cargaLado"), guardia]], { ...perfil, icono: patea("huryeo") }],
  "twio-chagi": [["twio", "chagi"], "Patada en salto", "Jumping kick", [[guardia, patea("saltoCarga")], patea("salto"), guardia], { ...perfil, icono: patea("salto") }],
  "mireo-chagi": [["mireo", "chagi"], "Patada de empuje", "Push kick", [[guardia, patea("rodilla")], patea("mireo"), [patea("rodilla"), guardia]], { ...perfil, icono: patea("mireo") }],

  "arae-makki": [["arae", "makki"], "Defensa baja", "Low block", [carga, [carga, brazo("arae")], brazo("arae"), [carga, brazo("arae")]], { icono: brazo("arae"), vista: -42 }],
  "momtong-makki": [["momtong", "makki"], "Defensa media", "Middle block", [carga, brazo("an"), brazo("an"), [carga, brazo("bakkat")]], { icono: brazo("an"), vista: -42 }],
  "eolgul-makki": [["eolgul", "makki"], "Defensa alta", "High block", [carga, brazo("eolgul"), brazo("eolgul"), [carga, brazo("eolgul")]], { icono: brazo("eolgul"), vista: -42 }],
  "hansonnal-makki": [["hansonnal", "makki"], "Defensa con canto de mano", "Single hand blade block", [brazo("carga", "dwitkubi"), brazo("hansonnal", "dwitkubi"), brazo("hansonnal", "dwitkubi"), brazo("sonnal", "dwitkubi")], { icono: brazo("hansonnal", "dwitkubi"), vista: -48 }],
  jireugi: [["jireugi"], "Puñetazo directo", "Punch", [jinete, [jinete, { ...jinete, arms: "jireugi", side: "R" }], { ...jinete, arms: "jireugi", side: "R" }, [jinete, { ...jinete, arms: "jireugi", side: "L" }]], { icono: brazo("jireugi"), vista: -56 }],
  chigi: [["chigi"], "Golpe de percusión", "Strike", [carga, [carga, brazo("codo")], [carga, brazo("martillo")]], { icono: brazo("codo"), vista: -40 }],
  chireugi: [["jjireugi"], "Golpe punzante con dedos", "Thrust", [brazo("sonnal"), [brazo("cintura"), brazo("punta")], brazo("punta")], { icono: brazo("punta"), vista: -58 }],

  dojang: [["do", "jang"], "Sala de entrenamiento", "Training hall", [[firme, { ...firme, lean: [36, 0] }, firme], firme, firme]],
  dobok: [["do", "bok"], "Uniforme", "Uniform", [{ stance: "naranhi", arms: "cruz" }, { stance: "naranhi", arms: "cinturon" }, firme]],
  ti: [["ti"], "Cinturón", "Belt", [{ stance: "naranhi", arms: "espalda" }, { stance: "naranhi", arms: "cinturon" }, { stance: "charyeot", arms: "cinturon" }]],
  sabeomnim: [["sabeom", "nim"], "Maestro (4º Dan o más)", "Master instructor", [[firme, { ...firme, lean: [36, 0] }, firme], listo, { stance: "naranhi", arms: "espalda" }]],
  kwanjangnim: [["kwanjang", "nim"], "Director de la escuela", "Head of the school", [[firme, { ...firme, lean: [40, 0] }, firme], { stance: "naranhi", arms: "espalda" }]],
  poomsae: [["poomsae"], "Formas", "Forms", [listo, [carga, brazo("arae"), { ...brazo("jireugi"), side: "R" }], listo]],
  kyorugi: [["kyorugi"], "Combate", "Sparring", [guardia, [{ ...guardia, at: [0, 0.25] }, { ...guardia, at: [0, -0.15] }, guardia], [patea("cargaLado"), patea("dollyo"), patea("cargaLado"), guardia]]],
  kyokpa: [["kyokpa"], "Rotura de tablas", "Breaking", [guardia, patea("cargaLado"), patea("yeop")]],
  kamsahamnida: [["kamsa", "hamnida"], "Gracias", "Thank you", [{ ...firme, arms: "gracias", lean: [32, 0] }, { ...firme, arms: "gracias" }, { ...firme, arms: "gracias", lean: [32, 0] }], { vista: -40 }],

  taekwondo: [["tae", "kwon", "do"], "El camino del pie y el puño", "The way of foot and fist", [guardia, [patea("rodilla"), patea("yeop")], [guardia, brazo("jireugi")]], { ...perfil, icono: patea("yeop") }],
  gup: [["gup"], "Grado de cinturón de color", "Color belt grade", [{ stance: "naranhi", arms: "espalda" }, { stance: "naranhi", arms: "cinturon" }, { stance: "charyeot", arms: "cinturon" }]],
  dan: [["dan"], "Grado de cinturón negro", "Black belt grade", [{ stance: "naranhi", arms: "cinturon" }, [firme, { ...firme, lean: [36, 0] }, firme], listo]],
  poom: [["poomGrado"], "Grado negro de menores", "Junior black belt grade", [{ stance: "naranhi", arms: "cinturon" }, { stance: "charyeot", arms: "cinturon" }, listo]],
  simsa: [["simsa"], "Examen de grado", "Grading exam", [[firme, { ...firme, lean: [38, 0] }, firme], listo, [carga, brazo("arae"), { ...brazo("jireugi"), side: "R" }]], { icono: brazo("arae"), vista: -42 }],
  kukkiwon: [["kukki", "won"], "Sede mundial del Taekwondo", "World Taekwondo headquarters", [[firme, { ...firme, lean: [40, 0] }, firme], listo], { ...perfil, icono: { ...firme, lean: [40, 0] } }],
  kyosa: [["kyosa"], "Instructor", "Instructor", [listo, [carga, brazo("an")], { stance: "naranhi", arms: "espalda" }]],
  seonbae: [["seonbae"], "Compañero de mayor antigüedad", "Senior student", [listo, [firme, { ...firme, lean: [20, 0] }, firme], { stance: "naranhi", arms: "espalda" }]],
  hubae: [["hubae"], "Compañero de menor antigüedad", "Junior student", [[firme, { ...firme, lean: [42, 0] }, firme], listo], { ...perfil, icono: { ...firme, lean: [42, 0] } }],
  jeja: [["jeja"], "Discípulo", "Disciple", [[firme, { ...firme, lean: [36, 0] }], { ...firme, lean: [36, 0] }, listo], { ...perfil, icono: { ...firme, lean: [36, 0] } }],

  kihap: [["kihap"], "Grito de energía", "Spirit yell", [jinete, [jinete, { ...jinete, arms: "jireugi", side: "R" }], { ...jinete, arms: "jireugi", side: "R" }], { icono: { ...jinete, arms: "jireugi", side: "R" }, vista: -40 }],
  ki: [["ki"], "Energía vital", "Vital energy", [{ stance: "naranhi", arms: "costados" }, listo, { stance: "naranhi", arms: "guardia" }, listo], { icono: listo, vista: 16 }],
  mudo: [["mu", "do"], "Camino marcial", "Martial way", [guardia, brazo("eolgul"), [carga, brazo("jireugi")]], { icono: brazo("eolgul"), vista: -42 }],
  yeui: [["yeui"], "Cortesía", "Courtesy", [firme, { ...firme, lean: [40, 0] }, firme], { ...perfil, icono: { ...firme, lean: [40, 0] } }],
  yeomchi: [["yeomchi"], "Integridad", "Integrity", [firme, { stance: "moa", arms: "boJumeok" }, firme], { icono: { stance: "moa", arms: "boJumeok" }, vista: 12 }],
  innae: [["innae"], "Perseverancia", "Perseverance", [jinete, jinete, { ...jinete, arms: "jireugi", side: "L" }, jinete], { icono: jinete, vista: 14 }],
  geukgi: [["geukgi"], "Autocontrol", "Self-control", [guardia, [patea("rodilla"), guardia], listo], { icono: listo, vista: 16 }],
  "baekjeol-bulgul": [["baekjeol", "bulgul"], "Espíritu indomable", "Indomitable spirit", [guardia, [patea("saltoCarga"), patea("salto")], guardia], { ...perfil, icono: patea("salto") }],
  jeongsin: [["jeongsin"], "Espíritu, mente", "Spirit, mind", [listo, { stance: "moa", arms: "boJumeok" }, listo], { icono: { stance: "moa", arms: "boJumeok" }, vista: 12 }],
  taegeuk: [["taegeuk"], "Gran origen (yin-yang)", "Supreme ultimate", [listo, [carga, brazo("arae")], [carga, { ...brazo("jireugi"), side: "R" }], listo], { icono: brazo("arae"), vista: -42 }],
  eumyang: [["eumyang"], "Yin y yang", "Yin and yang", [carga, brazo("an"), [carga, brazo("bakkat")]], { icono: brazo("an"), vista: -42 }],
  hwarang: [["hwarang"], "Jóvenes guerreros de Silla", "Flower knights of Silla", [guardia, [patea("cargaLado"), patea("yeop")], guardia], { ...perfil, icono: patea("yeop") }],

  jumeok: [["jumeok"], "Puño", "Fist", [jinete, [jinete, { ...jinete, arms: "jireugi", side: "R" }]], { icono: brazo("jireugi"), vista: -56 }],
  sonnal: [["sonnal"], "Canto de la mano", "Hand blade", [brazo("carga", "dwitkubi"), brazo("sonnal", "dwitkubi")], { icono: brazo("sonnal", "dwitkubi"), vista: -48 }],
  sonkkeut: [["sonkkeut"], "Punta de los dedos", "Fingertips", [brazo("sonnal"), [brazo("cintura"), brazo("punta")]], { icono: brazo("punta"), vista: -58 }],
  batangson: [["batangson"], "Talón de la palma", "Palm heel", [brazo("cintura", "beom"), brazo("batangson", "beom")], { ...perfil, icono: brazo("batangson", "beom") }],
  palkup: [["palkup"], "Codo", "Elbow", [carga, [carga, brazo("codo")]], { icono: brazo("codo"), vista: -40 }],
  mureup: [["mureup"], "Rodilla", "Knee", [guardia, [guardia, patea("rodilla")], guardia], { ...perfil, icono: patea("rodilla") }],
  balnal: [["balnal"], "Canto del pie", "Foot blade", [[guardia, patea("cargaLado")], patea("yeop"), guardia], { ...perfil, icono: patea("yeop") }],
  apchuk: [["apchuk"], "Bola del pie", "Ball of the foot", [[guardia, patea("rodilla")], patea("ap"), guardia], { ...perfil, icono: patea("ap") }],
  dwichuk: [["dwichuk"], "Talón", "Heel", [guardia, patea("cargaAtras"), patea("dwit"), guardia], { ...perfil, icono: patea("dwit") }],
  baldeung: [["baldeung"], "Empeine", "Instep", [[guardia, patea("rodilla")], patea("dollyo"), guardia], { ...perfil, icono: patea("dollyo") }],

  hong: [["hong"], "Rojo (competidor)", "Red competitor", [listo, guardia, [patea("cargaLado"), patea("dollyo"), guardia]], { ...perfil, icono: guardia }],
  cheong: [["cheong"], "Azul (competidor)", "Blue competitor", [listo, guardia, [brazo("carga"), brazo("jireugi"), guardia]], { icono: guardia, vista: 60 }],
  gyeonggo: [["gyeonggo"], "Advertencia", "Warning", [{ stance: "naranhi", arms: "costados" }, { stance: "naranhi", arms: "alto", side: "R" }], { icono: { stance: "naranhi", arms: "alto", side: "R" }, vista: -30 }],
  gamjeom: [["gamjeom"], "Penalización", "Deduction", [{ stance: "naranhi", arms: "costados" }, { stance: "naranhi", arms: "cruz" }], { icono: { stance: "naranhi", arms: "cruz" }, vista: 8 }],
  sigan: [["sigan"], "Tiempo", "Time", [guardia, { stance: "naranhi", arms: "alto", side: "R" }, { stance: "naranhi", arms: "cruz" }], { icono: { stance: "naranhi", arms: "cruz" }, vista: 8 }],
  hoejeon: [["hoejeon"], "Asalto (round)", "Round", [listo, guardia, [patea("cargaLado"), patea("dollyo"), guardia]], { ...perfil, icono: patea("dollyo") }],
  seung: [["seung"], "Ganador", "Winner", [listo, { stance: "naranhi", arms: "alto", side: "R" }], { icono: { stance: "naranhi", arms: "alto", side: "R" }, vista: -20 }],
};

const conteoSino = ["il", "i", "sam", "sa", "o", "yuk", "chil", "pal", "gu", "sip"] as const;

[conteo, conteoSino].forEach((lista) => lista.forEach((id, indice) => {
  const golpes = Array.from({ length: indice + 1 }, (_, n): PoseInput => ({
    ...jinete,
    arms: "jireugi",
    side: n % 2 ? "L" : "R",
  }));
  fichas[id] = [[id], enEspanol[indice]!, enIngles[indice]!, [jinete, golpes, jinete], { vista: 14 }];
}));

const cache = new Map<string, MovimientoTermino>();

export function movimientoDe(slug: string): MovimientoTermino | null {
  const ficha = fichas[slug];
  if (!ficha) return null;
  let movimiento = cache.get(slug);
  if (!movimiento) {
    const [palabras, es, en, tomas, extra = {}] = ficha;
    const pasos = animar(tomas);
    movimiento = {
      nombre: nombre(palabras, es, en),
      pasos,
      icono: extra.icono ? buildPose(extra.icono) : pasos.at(-1)!.final,
      vista: extra.vista ?? 20,
      camara: extra.camara,
    };
    cache.set(slug, movimiento);
  }
  return movimiento;
}
