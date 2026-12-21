import type { ITermino } from "@/interfaces/ITermino";

const pasos = [
  "Es el conteo de origen chino (sino-coreano), escrito también con hanja.",
  "En el Taekwondo nombra grados, formas y fechas: Il dan, Taegeuk Sam jang, Sip gup.",
  "Para contar repeticiones en clase se usa el conteo nativo (hana, dul, set...).",
];

const numeros = [
  ["il", "일", "一", "Il", "Uno", "Taegeuk Il jang, Il dan"],
  ["i", "이", "二", "I", "Dos", "Taegeuk I jang, I dan"],
  ["sam", "삼", "三", "Sam", "Tres", "Taegeuk Sam jang, Sam dan"],
  ["sa", "사", "四", "Sa", "Cuatro", "Taegeuk Sa jang, Sa dan (maestro)"],
  ["o", "오", "五", "O", "Cinco", "Taegeuk O jang, O dan"],
  ["yuk", "육", "六", "Yuk", "Seis", "Taegeuk Yuk jang, Yuk dan"],
  ["chil", "칠", "七", "Chil", "Siete", "Taegeuk Chil jang, Chil dan"],
  ["pal", "팔", "八", "Pal", "Ocho", "Taegeuk Pal jang, Pal dan"],
  ["gu", "구", "九", "Gu", "Nueve", "Gu dan, el grado más alto"],
  ["sip", "십", "十", "Sip", "Diez", "Sip gup, el primer grado del principiante"],
] as const;

export const conteoSino: ITermino[] = numeros.map(([slug, hangul, hanja, romanizacion, significado, uso]) => ({
  slug,
  hangul,
  hanja,
  romanizacion,
  significado,
  categoria: "Conteo sino-coreano",
  descripcion: `${romanizacion} (${hanja}) es "${significado.toLowerCase()}" en el conteo sino-coreano. En el dojang aparece en nombres oficiales: ${uso}.`,
  pasos,
}));
