import {
  buildPose,
  footOffset,
  CHAMBER,
  type ArmId,
  type KickId,
  type PoseInput,
  type Side,
  type StanceId,
} from "@/lib/figure/moves";
import { turnY, type FigurePose, type V3 } from "@/lib/figure/solver";
import { nombre, type Nombre, type PalabraId } from "./techniqueWords";

type Tecnica = { nombre: Nombre; arms: ArmId; kick?: KickId; detalle: string };

const t = (
  arms: ArmId,
  ids: PalabraId[],
  es: string,
  en: string,
  detalle: string,
  kick?: KickId,
): Tecnica => ({ arms, nombre: nombre(ids, es, en), detalle, kick });

const tecnicas = {
  arae: t("arae", ["arae", "makki"], "Defensa baja", "Low block", "Carga el puño en el hombro contrario y barre hacia abajo hasta quedar frente al muslo."),
  an: t("an", ["momtong", "an", "makki"], "Defensa media hacia adentro", "Inward middle block", "Lleva el antebrazo de afuera hacia el centro; el puño termina a la altura del hombro."),
  bakkat: t("bakkat", ["momtong", "bakkat", "makki"], "Defensa media hacia afuera", "Outward middle block", "Cruza el antebrazo frente al cuerpo y ábrelo hasta la línea del hombro."),
  eolgul: t("eolgul", ["eolgul", "makki"], "Defensa alta", "High block", "Sube el antebrazo en diagonal y déjalo a un puño de la frente."),
  eolgulBakkat: t("eolgulBakkat", ["eolgul", "bakkat", "makki"], "Defensa alta hacia afuera", "Outward high block", "Abre el antebrazo hacia afuera con el puño a la altura de la cara."),
  bituro: t("bituro", ["hansonnal", "eolgul", "bakkat", "bituro", "makki"], "Defensa alta con canto de mano, torciendo el cuerpo", "Twisting single hand blade high block", "Gira la cintura y lleva frente a la cara el canto de la mano contraria al pie delantero."),
  sonnal: t("sonnal", ["sonnal", "momtong", "makki"], "Defensa media con canto de mano", "Hand blade middle block", "Las dos manos abiertas se mueven juntas: una defiende y la otra protege el plexo."),
  sonnalArae: t("araeSonnal", ["sonnal", "arae", "makki"], "Defensa baja con canto de mano", "Hand blade low block", "Las dos manos abiertas bajan juntas; la de atrás cubre el plexo."),
  hansonnal: t("hansonnal", ["hansonnal", "momtong", "bakkat", "makki"], "Defensa media con una mano", "Single hand blade middle block", "Una sola mano abierta defiende hacia afuera; el otro puño va a la cintura."),
  hansonnalYeop: t("hansonnalYeop", ["hansonnal", "yeop", "makki"], "Defensa lateral con una mano", "Single hand blade side block", "Extiende el canto de la mano hacia el costado y mira en esa dirección."),
  batangson: t("batangson", ["batangson", "momtong", "an", "makki"], "Defensa media con la palma", "Palm heel inward block", "Golpea hacia el centro con el talón de la palma, muñeca firme."),
  batangsonGoduro: t("batangsonGoduro", ["goduro", "batangson", "momtong", "an", "makki"], "Defensa media con la palma y apoyo", "Assisted palm heel inward block", "La palma defiende al centro y el otro puño apoya debajo del codo."),
  goduro: t("bakkatGoduro", ["goduro", "momtong", "bakkat", "makki"], "Defensa media con apoyo", "Assisted outward middle block", "Un antebrazo defiende hacia afuera y el otro puño lo acompaña junto al codo."),
  goduroArae: t("araeGoduro", ["goduro", "arae", "makki"], "Defensa baja con apoyo", "Assisted low block", "Defiende abajo mientras el otro puño protege el abdomen."),
  hechoArae: t("araeHecho", ["hecho", "arae", "makki"], "Defensa baja doble, abriendo", "Spreading low block", "Cruza los brazos y ábrelos hacia abajo, uno a cada lado."),
  hecho: t("hecho", ["hecho", "momtong", "makki"], "Defensa media doble, abriendo", "Spreading middle block", "Cruza los antebrazos frente al pecho y ábrelos a la línea de los hombros."),
  gawi: t("gawi", ["gawi", "makki"], "Defensa en tijera", "Scissors block", "Un brazo defiende abajo y el otro hacia afuera al mismo tiempo."),
  otgoreo: t("araeOtgoreo", ["otgoreo", "arae", "makki"], "Defensa baja cruzada", "Crossed low block", "Cruza las muñecas y empuja hacia abajo con los dos puños."),
  sanmak: t("sanmak", ["oesanteul", "makki"], "Defensa de media montaña", "Half mountain block", "Un brazo defiende abajo a un lado y el otro arriba al lado opuesto."),
  baro: t("jireugi", ["momtong", "baro", "jireugi"], "Puñetazo medio contrario", "Reverse middle punch", "Golpea al plexo con el brazo contrario al pie delantero."),
  bandae: t("jireugi", ["momtong", "bandae", "jireugi"], "Puñetazo medio del mismo lado", "Same-side middle punch", "Golpea al plexo con el brazo del mismo lado del pie delantero."),
  bandaeAlto: t("jireugiEolgul", ["eolgul", "bandae", "jireugi"], "Puñetazo alto del mismo lado", "Same-side high punch", "Golpea a la altura de la cara con el brazo del pie delantero."),
  dubeon: t("jireugi", ["momtong", "dubeon", "jireugi"], "Doble puñetazo medio", "Double middle punch", "Dos puñetazos seguidos al plexo, uno con cada brazo."),
  yeopJireugi: t("jireugiYeop", ["momtong", "yeop", "jireugi"], "Puñetazo lateral", "Side punch", "Golpea hacia el costado desde la posición del jinete."),
  duJumeok: t("jireugiDu", ["du", "jumeok", "jeocheo", "jireugi"], "Doble puñetazo con las palmas arriba", "Double upset punch", "Los dos puños salen juntos desde la cintura con la palma hacia arriba."),
  teok: t("teok", ["dangyeo", "teok", "jireugi"], "Puñetazo al mentón jalando", "Pulling uppercut", "Una mano jala hacia el hombro mientras la otra sube al mentón, lento y con tensión."),
  punta: t("punta", ["pyonsonkkeut", "seweo", "jjireugi"], "Estocada con la punta de los dedos", "Upright spear hand thrust", "Una mano presiona abajo y la otra entra con los dedos en vertical."),
  jebipoom: t("jebipoom", ["jebipoom", "mok", "chigi"], "Golpe al cuello en forma de golondrina", "Swallow form neck strike", "Una mano defiende arriba mientras el canto de la otra golpea al cuello."),
  sonnalMok: t("sonnalAn", ["sonnal", "mok", "chigi"], "Golpe al cuello con canto de mano", "Hand blade neck strike", "El canto de la mano entra desde afuera hacia el cuello."),
  martillo: t("martillo", ["mejumeok", "naeryeo", "chigi"], "Golpe descendente con puño martillo", "Downward hammer fist strike", "Recoge el pie, dibuja un círculo con el brazo y baja el puño como un martillo."),
  reves: t("reves", ["deungjumeok", "ap", "chigi"], "Golpe frontal con el revés del puño", "Front back fist strike", "Lanza el revés del puño al frente, a la altura de la cara."),
  revesGoduro: t("revesGoduro", ["goduro", "deungjumeok", "ap", "chigi"], "Golpe con el revés del puño y apoyo", "Assisted back fist strike", "El revés del puño va a la cara y el otro puño sostiene debajo del codo."),
  revesBakkat: t("revesBakkat", ["deungjumeok", "bakkat", "chigi"], "Golpe con el revés del puño hacia afuera", "Outward back fist strike", "Abre el brazo y golpea hacia afuera con el revés del puño."),
  codo: t("codo", ["palkup", "dollyeo", "chigi"], "Golpe circular de codo", "Turning elbow strike", "El codo gira hasta el frente con la fuerza de la cintura."),
  codoPyojeok: t("codoPyojeok", ["palkup", "pyojeok", "chigi"], "Golpe de codo al blanco", "Elbow target strike", "La palma abierta es el blanco y el codo la golpea."),
  boJumeok: t("boJumeok", ["bo", "jumeok"], "Puño cubierto", "Covered fist", "Junta los pies y envuelve el puño derecho con la mano izquierda frente al mentón."),
  apChagi: t("guardia", ["ap", "chagi"], "Patada frontal", "Front kick", "Sube la rodilla, extiende con la base de los dedos y recoge.", "ap"),
  yeopChagi: t("guardia", ["yeop", "chagi"], "Patada lateral", "Side kick", "Recoge la rodilla, gira el pie de apoyo y empuja con el canto del pie.", "yeop"),
  dollyoChagi: t("guardia", ["dollyeo", "chagi"], "Patada circular", "Roundhouse kick", "Gira la cadera y golpea con el empeine a la altura de la cara.", "dollyo"),
  pyojeokChagi: t("blanco", ["pyojeok", "chagi"], "Patada al blanco", "Target kick", "La planta del pie golpea la palma de la mano extendida.", "pyojeok"),
  mureupChigi: t("jalar", ["mureup", "chigi"], "Golpe de rodilla", "Knee strike", "Jala hacia abajo con las dos manos y sube la rodilla.", "mureup"),
  dubal: t("guardia", ["dubal", "dangseong", "ap", "chagi"], "Doble patada frontal en salto", "Jumping double front kick", "Salta y patea al frente con un pie y luego con el otro en el mismo vuelo.", "salto"),
  twioAp: t("guardia", ["twio", "ap", "chagi"], "Patada frontal en salto", "Jumping front kick", "Impúlsate con la patada anterior y patea al frente en el aire.", "salto"),
} satisfies Record<string, Tecnica>;

export type TecnicaId = keyof typeof tecnicas;

const posiciones: Partial<Record<StanceId, Nombre>> = {
  ap: nombre(["ap", "seogi"], "Posición corta adelante", "Walking stance"),
  apkubi: nombre(["ap", "kubi"], "Posición larga adelante", "Long front stance"),
  dwitkubi: nombre(["dwit", "kubi"], "Posición atrasada", "Back stance"),
  beom: nombre(["beom", "seogi"], "Posición del tigre", "Tiger stance"),
  juchum: nombre(["juchum", "seogi"], "Posición del jinete", "Horse riding stance"),
  moa: nombre(["moa", "seogi"], "Pies juntos", "Closed stance"),
  naranhi: nombre(["naranhi", "seogi"], "Pies paralelos", "Parallel stance"),
  koa: nombre(["koa", "seogi"], "Posición cruzada", "Crossed stance"),
};

const laterales: Record<Side, Nombre> = {
  L: nombre(["wen", "seogi"], "Posición hacia la izquierda", "Left stance"),
  R: nombre(["oreun", "seogi"], "Posición hacia la derecha", "Right stance"),
};

type Opciones = { kiap?: true; giro?: number };
/** [número del esquema, frente, pie que se mueve, posición, pie delantero, técnica, lado que ejecuta, opciones] */
type Movimiento = [
  string,
  "F" | "L" | "B" | "R",
  Side | "-",
  StanceId,
  Side,
  TecnicaId | "paso",
  Side,
  Opciones?,
];

const K: Opciones = { kiap: true };
const frentes = { F: 0, L: 90, B: 180, R: 270 };

const formas: Record<number, Movimiento[]> = {
  1: [
    ["1", "L", "L", "ap", "L", "arae", "L"],
    ["2", "L", "R", "ap", "R", "bandae", "R"],
    ["3", "R", "R", "ap", "R", "arae", "R"],
    ["4", "R", "L", "ap", "L", "bandae", "L"],
    ["5", "F", "L", "apkubi", "L", "arae", "L"],
    ["5’", "F", "-", "apkubi", "L", "baro", "R"],
    ["6", "R", "R", "ap", "R", "an", "L"],
    ["7", "R", "L", "ap", "L", "baro", "R"],
    ["8", "L", "L", "ap", "L", "an", "R"],
    ["9", "L", "R", "ap", "R", "baro", "L"],
    ["10", "F", "R", "apkubi", "R", "arae", "R"],
    ["10’", "F", "-", "apkubi", "R", "baro", "L"],
    ["11", "L", "L", "ap", "L", "eolgul", "L"],
    ["12", "L", "R", "ap", "R", "apChagi", "R"],
    ["12’", "L", "R", "ap", "R", "bandae", "R"],
    ["13", "R", "R", "ap", "R", "eolgul", "R"],
    ["14", "R", "L", "ap", "L", "apChagi", "L"],
    ["14’", "R", "L", "ap", "L", "bandae", "L"],
    ["15", "B", "L", "apkubi", "L", "arae", "L"],
    ["16", "B", "R", "apkubi", "R", "bandae", "R", K],
  ],
  2: [
    ["1", "L", "L", "ap", "L", "arae", "L"],
    ["2", "L", "R", "apkubi", "R", "bandae", "R"],
    ["3", "R", "R", "ap", "R", "arae", "R"],
    ["4", "R", "L", "apkubi", "L", "bandae", "L"],
    ["5", "F", "L", "ap", "L", "an", "R"],
    ["6", "F", "R", "ap", "R", "an", "L"],
    ["7", "L", "L", "ap", "L", "arae", "L"],
    ["8", "L", "R", "ap", "R", "apChagi", "R"],
    ["8’", "L", "R", "apkubi", "R", "bandaeAlto", "R"],
    ["9", "R", "R", "ap", "R", "arae", "R"],
    ["10", "R", "L", "ap", "L", "apChagi", "L"],
    ["10’", "R", "L", "apkubi", "L", "bandaeAlto", "L"],
    ["11", "F", "L", "ap", "L", "eolgul", "L"],
    ["12", "F", "R", "ap", "R", "eolgul", "R"],
    ["13", "R", "L", "ap", "L", "an", "R", { giro: 270 }],
    ["14", "L", "R", "ap", "R", "an", "L"],
    ["15", "B", "L", "ap", "L", "arae", "L"],
    ["16", "B", "R", "ap", "R", "apChagi", "R"],
    ["16’", "B", "R", "ap", "R", "bandae", "R"],
    ["17", "B", "L", "ap", "L", "apChagi", "L"],
    ["17’", "B", "L", "ap", "L", "bandae", "L"],
    ["18", "B", "R", "ap", "R", "apChagi", "R"],
    ["18’", "B", "R", "ap", "R", "bandae", "R", K],
  ],
  3: [
    ["1", "L", "L", "ap", "L", "arae", "L"],
    ["2", "L", "R", "ap", "R", "apChagi", "R"],
    ["2’", "L", "R", "apkubi", "R", "dubeon", "R"],
    ["2’’", "L", "-", "apkubi", "R", "dubeon", "L"],
    ["3", "R", "R", "ap", "R", "arae", "R"],
    ["4", "R", "L", "ap", "L", "apChagi", "L"],
    ["4’", "R", "L", "apkubi", "L", "dubeon", "L"],
    ["4’’", "R", "-", "apkubi", "L", "dubeon", "R"],
    ["5", "F", "L", "ap", "L", "sonnalMok", "R"],
    ["6", "F", "R", "ap", "R", "sonnalMok", "L"],
    ["7", "L", "L", "dwitkubi", "L", "hansonnal", "L"],
    ["7’", "L", "L", "apkubi", "L", "baro", "R"],
    ["8", "R", "R", "dwitkubi", "R", "hansonnal", "R"],
    ["8’", "R", "R", "apkubi", "R", "baro", "L"],
    ["9", "F", "L", "ap", "L", "an", "R"],
    ["10", "F", "R", "ap", "R", "an", "L"],
    ["11", "R", "L", "ap", "L", "arae", "L", { giro: 270 }],
    ["12", "R", "R", "ap", "R", "apChagi", "R"],
    ["12’", "R", "R", "apkubi", "R", "dubeon", "R"],
    ["12’’", "R", "-", "apkubi", "R", "dubeon", "L"],
    ["13", "L", "R", "ap", "R", "arae", "R"],
    ["14", "L", "L", "ap", "L", "apChagi", "L"],
    ["14’", "L", "L", "apkubi", "L", "dubeon", "L"],
    ["14’’", "L", "-", "apkubi", "L", "dubeon", "R"],
    ["15", "B", "L", "ap", "L", "arae", "L"],
    ["15’", "B", "-", "ap", "L", "baro", "R"],
    ["16", "B", "R", "ap", "R", "arae", "R"],
    ["16’", "B", "-", "ap", "R", "baro", "L"],
    ["17", "B", "L", "ap", "L", "apChagi", "L"],
    ["18", "B", "L", "ap", "L", "arae", "L"],
    ["18’", "B", "-", "ap", "L", "baro", "R"],
    ["19", "B", "R", "ap", "R", "apChagi", "R"],
    ["20", "B", "R", "ap", "R", "arae", "R"],
    ["20’", "B", "-", "ap", "R", "baro", "L", K],
  ],
  4: [
    ["1", "L", "L", "dwitkubi", "L", "sonnal", "L"],
    ["2", "L", "R", "apkubi", "R", "punta", "R"],
    ["3", "R", "R", "dwitkubi", "R", "sonnal", "R"],
    ["4", "R", "L", "apkubi", "L", "punta", "L"],
    ["5", "F", "L", "apkubi", "L", "jebipoom", "R"],
    ["6", "F", "R", "ap", "R", "apChagi", "R"],
    ["6’", "F", "R", "apkubi", "R", "baro", "L"],
    ["7", "F", "L", "ap", "L", "yeopChagi", "L"],
    ["8", "F", "R", "ap", "R", "yeopChagi", "R"],
    ["8’", "F", "R", "dwitkubi", "R", "sonnal", "R"],
    ["9", "R", "L", "dwitkubi", "L", "bakkat", "L", { giro: 270 }],
    ["10", "R", "R", "ap", "R", "apChagi", "R"],
    ["10’", "R", "R", "dwitkubi", "L", "an", "R"],
    ["11", "L", "R", "dwitkubi", "R", "bakkat", "R"],
    ["12", "L", "L", "ap", "L", "apChagi", "L"],
    ["12’", "L", "L", "dwitkubi", "R", "an", "L"],
    ["13", "B", "L", "apkubi", "L", "jebipoom", "R"],
    ["14", "B", "R", "ap", "R", "apChagi", "R"],
    ["14’", "B", "R", "apkubi", "R", "reves", "R"],
    ["15", "R", "L", "ap", "L", "an", "L"],
    ["15’", "R", "-", "ap", "L", "baro", "R"],
    ["16", "L", "R", "ap", "R", "an", "R"],
    ["16’", "L", "-", "ap", "R", "baro", "L"],
    ["17", "B", "L", "apkubi", "L", "an", "L"],
    ["18", "B", "-", "apkubi", "L", "dubeon", "R"],
    ["18’", "B", "-", "apkubi", "L", "dubeon", "L"],
    ["19", "B", "R", "apkubi", "R", "an", "R"],
    ["20", "B", "-", "apkubi", "R", "dubeon", "L"],
    ["20’", "B", "-", "apkubi", "R", "dubeon", "R", K],
  ],
  5: [
    ["1", "L", "L", "apkubi", "L", "arae", "L"],
    ["2", "F", "L", "lado", "L", "martillo", "L"],
    ["3", "R", "R", "apkubi", "R", "arae", "R"],
    ["4", "F", "R", "lado", "R", "martillo", "R"],
    ["5", "F", "L", "apkubi", "L", "an", "L"],
    ["5’", "F", "-", "apkubi", "L", "an", "R"],
    ["6", "F", "R", "ap", "R", "apChagi", "R"],
    ["6’", "F", "R", "apkubi", "R", "reves", "R"],
    ["6’’", "F", "-", "apkubi", "R", "an", "L"],
    ["7", "F", "L", "ap", "L", "apChagi", "L"],
    ["7’", "F", "L", "apkubi", "L", "reves", "L"],
    ["7’’", "F", "-", "apkubi", "L", "an", "R"],
    ["8", "F", "R", "apkubi", "R", "reves", "R"],
    ["9", "R", "L", "dwitkubi", "L", "hansonnal", "L", { giro: 270 }],
    ["10", "R", "R", "apkubi", "R", "codo", "R"],
    ["11", "L", "R", "dwitkubi", "R", "hansonnal", "R"],
    ["12", "L", "L", "apkubi", "L", "codo", "L"],
    ["13", "B", "L", "apkubi", "L", "arae", "L"],
    ["13’", "B", "-", "apkubi", "L", "an", "R"],
    ["14", "B", "R", "ap", "R", "apChagi", "R"],
    ["14’", "B", "R", "apkubi", "R", "arae", "R"],
    ["14’’", "B", "-", "apkubi", "R", "an", "L"],
    ["15", "R", "L", "apkubi", "L", "eolgul", "L"],
    ["16", "R", "R", "ap", "R", "yeopChagi", "R"],
    ["16’", "R", "R", "apkubi", "R", "codoPyojeok", "L"],
    ["17", "L", "R", "apkubi", "R", "eolgul", "R"],
    ["18", "L", "L", "ap", "L", "yeopChagi", "L"],
    ["18’", "L", "L", "apkubi", "L", "codoPyojeok", "R"],
    ["19", "B", "L", "apkubi", "L", "arae", "L"],
    ["19’", "B", "-", "apkubi", "L", "an", "R"],
    ["20", "B", "R", "ap", "R", "apChagi", "R"],
    ["20’", "B", "R", "koa", "R", "reves", "R", K],
  ],
  6: [
    ["1", "L", "L", "apkubi", "L", "arae", "L"],
    ["2", "L", "R", "ap", "R", "apChagi", "R"],
    ["2’", "L", "R", "dwitkubi", "L", "bakkat", "L"],
    ["3", "R", "R", "apkubi", "R", "arae", "R"],
    ["4", "R", "L", "ap", "L", "apChagi", "L"],
    ["4’", "R", "L", "dwitkubi", "R", "bakkat", "R"],
    ["5", "F", "L", "apkubi", "L", "bituro", "R"],
    ["6", "F", "R", "ap", "R", "dollyoChagi", "R"],
    ["7", "L", "L", "apkubi", "L", "eolgulBakkat", "L"],
    ["7’", "L", "-", "apkubi", "L", "baro", "R"],
    ["8", "L", "R", "ap", "R", "apChagi", "R"],
    ["8’", "L", "R", "apkubi", "R", "baro", "L"],
    ["9", "R", "R", "apkubi", "R", "eolgulBakkat", "R"],
    ["9’", "R", "-", "apkubi", "R", "baro", "L"],
    ["10", "R", "L", "ap", "L", "apChagi", "L"],
    ["10’", "R", "L", "apkubi", "L", "baro", "R"],
    ["11", "F", "L", "naranhi", "L", "hechoArae", "L"],
    ["12", "F", "R", "apkubi", "R", "bituro", "L"],
    ["13", "F", "L", "ap", "L", "dollyoChagi", "L", K],
    ["14", "L", "R", "apkubi", "R", "arae", "R", { giro: -270 }],
    ["15", "L", "L", "ap", "L", "apChagi", "L"],
    ["15’", "L", "L", "dwitkubi", "R", "bakkat", "R"],
    ["16", "R", "L", "apkubi", "L", "arae", "L"],
    ["17", "R", "R", "ap", "R", "apChagi", "R"],
    ["17’", "R", "R", "dwitkubi", "L", "bakkat", "L"],
    ["18", "F", "R", "dwitkubi", "L", "sonnal", "L"],
    ["19", "F", "L", "dwitkubi", "R", "sonnal", "R"],
    ["20", "F", "R", "apkubi", "L", "batangson", "L"],
    ["21", "F", "-", "apkubi", "L", "baro", "R"],
    ["22", "F", "L", "apkubi", "R", "batangson", "R"],
    ["23", "F", "-", "apkubi", "R", "baro", "L"],
  ],
  7: [
    ["1", "L", "L", "beom", "L", "batangson", "R"],
    ["2", "L", "R", "ap", "R", "apChagi", "R"],
    ["2’", "L", "R", "beom", "L", "an", "L"],
    ["3", "R", "R", "beom", "R", "batangson", "L"],
    ["4", "R", "L", "ap", "L", "apChagi", "L"],
    ["4’", "R", "L", "beom", "R", "an", "R"],
    ["5", "F", "L", "dwitkubi", "L", "sonnalArae", "L"],
    ["6", "F", "R", "dwitkubi", "R", "sonnalArae", "R"],
    ["7", "L", "L", "beom", "L", "batangsonGoduro", "R"],
    ["8", "L", "-", "beom", "L", "revesGoduro", "R"],
    ["9", "R", "R", "beom", "R", "batangsonGoduro", "L"],
    ["10", "R", "-", "beom", "R", "revesGoduro", "L"],
    ["11", "F", "L", "moa", "L", "boJumeok", "R"],
    ["12", "F", "L", "apkubi", "L", "gawi", "L"],
    ["12’", "F", "-", "apkubi", "L", "gawi", "R"],
    ["13", "F", "R", "apkubi", "R", "gawi", "R"],
    ["13’", "F", "-", "apkubi", "R", "gawi", "L"],
    ["14", "R", "L", "apkubi", "L", "hecho", "L", { giro: 270 }],
    ["15", "R", "R", "ap", "R", "mureupChigi", "R"],
    ["15’", "R", "R", "koa", "R", "duJumeok", "R"],
    ["16", "R", "L", "apkubi", "R", "otgoreo", "R"],
    ["17", "L", "R", "apkubi", "R", "hecho", "R"],
    ["18", "L", "L", "ap", "L", "mureupChigi", "L"],
    ["18’", "L", "L", "koa", "L", "duJumeok", "L"],
    ["19", "L", "R", "apkubi", "L", "otgoreo", "L"],
    ["20", "B", "L", "ap", "L", "revesBakkat", "L"],
    ["21", "B", "R", "ap", "R", "pyojeokChagi", "R"],
    ["21’", "R", "R", "juchum", "R", "codoPyojeok", "R"],
    ["22", "B", "L", "ap", "R", "revesBakkat", "R"],
    ["23", "B", "L", "ap", "L", "pyojeokChagi", "L"],
    ["23’", "L", "L", "juchum", "L", "codoPyojeok", "L"],
    ["24", "L", "-", "juchum", "L", "hansonnalYeop", "L"],
    ["25", "R", "R", "juchum", "R", "yeopJireugi", "R", { kiap: true, giro: 180 }],
  ],
  8: [
    ["1", "F", "L", "dwitkubi", "L", "goduro", "L"],
    ["1’", "F", "L", "apkubi", "L", "baro", "R"],
    ["2", "F", "-", "ap", "L", "dubal", "L", K],
    ["2’", "F", "-", "apkubi", "L", "an", "L"],
    ["2’’", "F", "-", "apkubi", "L", "dubeon", "R"],
    ["2’’’", "F", "-", "apkubi", "L", "dubeon", "L"],
    ["3", "F", "R", "apkubi", "R", "bandae", "R"],
    ["4", "B", "L", "sanmak", "L", "sanmak", "L", { giro: 180 }],
    ["5", "R", "L", "apkubi", "L", "teok", "R"],
    ["6", "B", "L", "koa", "L", "paso", "L"],
    ["6’", "B", "R", "sanmak", "R", "sanmak", "R"],
    ["7", "L", "R", "apkubi", "R", "teok", "L"],
    ["8", "F", "R", "dwitkubi", "L", "sonnal", "L"],
    ["9", "F", "L", "apkubi", "L", "baro", "R"],
    ["10", "F", "R", "ap", "R", "apChagi", "R"],
    ["", "F", "R", "dwitkubi", "L", "paso", "R"],
    ["10’", "F", "L", "beom", "R", "batangson", "R"],
    ["11", "L", "L", "beom", "L", "sonnal", "L"],
    ["12", "L", "L", "ap", "L", "apChagi", "L"],
    ["12’", "L", "L", "apkubi", "L", "baro", "R"],
    ["13", "L", "L", "beom", "L", "batangson", "L"],
    ["14", "R", "R", "beom", "R", "sonnal", "R"],
    ["15", "R", "R", "ap", "R", "apChagi", "R"],
    ["15’", "R", "R", "apkubi", "R", "baro", "L"],
    ["16", "R", "R", "beom", "R", "batangson", "R"],
    ["17", "B", "R", "dwitkubi", "R", "goduroArae", "R"],
    ["18", "B", "L", "ap", "L", "apChagi", "L"],
    ["18’", "B", "R", "ap", "R", "twioAp", "R", K],
    ["18’’", "B", "-", "apkubi", "R", "an", "R"],
    ["18’’’", "B", "-", "apkubi", "R", "dubeon", "L"],
    ["18’’’’", "B", "-", "apkubi", "R", "dubeon", "R"],
    ["19", "L", "L", "dwitkubi", "L", "hansonnal", "L", { giro: 270 }],
    ["20", "L", "L", "apkubi", "L", "codo", "R"],
    ["21", "L", "-", "apkubi", "L", "reves", "R"],
    ["21’", "L", "-", "apkubi", "L", "bandae", "L"],
    ["22", "R", "R", "dwitkubi", "R", "hansonnal", "R"],
    ["23", "R", "R", "apkubi", "R", "codo", "L"],
    ["24", "R", "-", "apkubi", "R", "reves", "L"],
    ["24’", "R", "-", "apkubi", "R", "bandae", "R"],
  ],
};

export type Cuadro = { pose: FigurePose; duracion: number; golpe?: boolean };
export type PasoFigura = {
  numero: string;
  nombre: Nombre;
  posicion?: Nombre;
  detalle: string;
  lado?: Side;
  kiap: boolean;
  cuadros: Cuadro[];
  final: FigurePose;
};

const poseJunbi = buildPose({ stance: "naranhi", arms: "junbi" });
const preparado: PasoFigura = {
  numero: "준비",
  nombre: nombre(["junbi"], "Preparados", "Ready"),
  posicion: posiciones.naranhi,
  detalle:
    "Abre el pie izquierdo al ancho de los hombros y sube los puños frente al abdomen mientras respiras.",
  kiap: false,
  cuadros: [
    { pose: buildPose({ stance: "moa", arms: "costados" }), duracion: 0.4 },
    { pose: poseJunbi, duracion: 0.9 },
  ],
  final: poseJunbi,
};

const opuesto = (side: Side): Side => (side === "L" ? "R" : "L");
const plano = (foot: V3): [number, number] => [foot[0], foot[2]];

/** Encadena los movimientos dejando fijo el pie de apoyo, para que la marioneta recorra el esquema real. */
function construir(lista: Movimiento[]): PasoFigura[] {
  const pasos: PasoFigura[] = [preparado];
  let facing = 0;
  let pies = { L: plano(poseJunbi.footL), R: plano(poseJunbi.footR) };
  let patada: { side: Side; vuelo: boolean } | null = null;
  let pendientes: Cuadro[] = [];
  let centro: [number, number] = [0, 0];

  const ubicar = (input: PoseInput, apoyo: Side): PoseInput => {
    const local = turnY(footOffset(input, apoyo), input.facing ?? 0);
    const fijo = pies[apoyo];
    return { ...input, at: [fijo[0] - local[0], fijo[1] - local[2]] };
  };
  const anotar = (input: PoseInput, pose: FigurePose) => {
    pies = { L: plano(pose.footL), R: plano(pose.footR) };
    centro = input.at ?? centro;
  };

  for (const [numero, frente, mueve, stance, front, id, side, opciones = {}] of lista) {
    let delta = ((((frentes[frente] - facing) % 360) + 540) % 360) - 180;
    if (opciones.giro !== undefined) delta = opciones.giro;
    else if (Math.abs(delta) === 180) delta = mueve === "R" ? -180 : 180;
    const anterior = facing;
    facing += delta;
    const tecnica: Tecnica | null = id === "paso" ? null : tecnicas[id];
    const vuelo = tecnica?.kick === "salto";
    const cuadros: Cuadro[] = [...pendientes];
    pendientes = [];

    if (patada && !patada.vuelo && !vuelo && patada.side !== mueve) {
      const caida = ubicar(
        { stance: "ap", front: patada.side, arms: "guardia", side: patada.side, facing: anterior },
        opuesto(patada.side),
      );
      const pose = buildPose(caida);
      cuadros.push({ pose, duracion: 0.35 });
      anotar(caida, pose);
    }

    let final: FigurePose;
    if (tecnica?.kick) {
      const base: PoseInput = { arms: tecnica.arms, side, facing };
      if (vuelo) {
        const avance = turnY([0, 0, 0.35], facing);
        const medio: [number, number] = [centro[0] + avance[0], centro[1] + avance[2]];
        cuadros.push({
          pose: buildPose(
            id === "dubal"
              ? { ...base, side: opuesto(side), kick: "salto", at: medio }
              : { ...base, kick: "saltoCarga", at: medio },
          ),
          duracion: 0.36,
          golpe: id === "dubal",
        });
        const input: PoseInput = {
          ...base,
          kick: "salto",
          at: [medio[0] + avance[0], medio[1] + avance[2]],
        };
        final = buildPose(input);
        anotar(input, final);
      } else {
        const apoyo = opuesto(side);
        const carga = CHAMBER[tecnica.kick];
        if (carga) {
          const pose = buildPose(ubicar({ ...base, kick: carga }, apoyo));
          cuadros.push({ pose, duracion: 0.38 });
          pendientes = [{ pose, duracion: 0.28 }];
        }
        const input = ubicar({ ...base, kick: tecnica.kick }, apoyo);
        final = buildPose(input);
        const fijo = pies[apoyo];
        anotar(input, final);
        pies[apoyo] = fijo;
      }
      cuadros.push({ pose: final, duracion: 0.24, golpe: true });
      patada = { side, vuelo };
    } else {
      const base: PoseInput = {
        stance,
        front,
        arms: tecnica?.arms ?? "cintura",
        side,
        facing,
      };
      const input = patada?.vuelo
        ? { ...base, at: centro }
        : ubicar(base, mueve === "-" ? front : opuesto(mueve));
      final = buildPose(input);
      if (tecnica)
        cuadros.push({
          pose: buildPose({ ...input, arms: "carga" }),
          duracion: mueve === "-" ? 0.24 : 0.48,
        });
      cuadros.push({ pose: final, duracion: tecnica ? 0.24 : 0.5, golpe: Boolean(tecnica) });
      anotar(input, final);
      patada = null;
    }

    if (!numero) {
      pendientes = cuadros;
      continue;
    }
    pasos.push({
      numero,
      nombre: tecnica?.nombre ?? posiciones.koa!,
      posicion:
        stance === "lado"
          ? laterales[front]
          : tecnica?.kick
            ? undefined
            : posiciones[stance === "sanmak" ? "apkubi" : stance],
      detalle:
        tecnica?.detalle ??
        "Cruza un pie por delante del otro con los puños en la cintura para preparar el cambio de lado.",
      lado: side,
      kiap: Boolean(opciones.kiap),
      cuadros,
      final,
    });
  }

  const final = { ...poseJunbi, facing: Math.round(facing / 360) * 360 };
  pasos.push({
    numero: "바로",
    nombre: nombre(["volver"], "Volver a la posición inicial", "Return"),
    posicion: posiciones.naranhi,
    detalle: "Gira al frente, vuelve a Junbi y recupera la respiración antes del saludo.",
    kiap: false,
    cuadros: [...pendientes, { pose: final, duracion: 0.9 }],
    final,
  });
  return pasos;
}

const cache = new Map<number, PasoFigura[]>();

export function pasosDeForma(index: number): PasoFigura[] | null {
  const lista = formas[index];
  if (!lista) return null;
  let pasos = cache.get(index);
  if (!pasos) {
    pasos = construir(lista);
    cache.set(index, pasos);
  }
  return pasos;
}
