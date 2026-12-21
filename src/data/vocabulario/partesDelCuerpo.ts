import type { ITermino } from "@/interfaces/ITermino";

const categoria = "Partes del cuerpo";

const partes = [
  ["jumeok", "주먹", "Jumeok", "Puño", "Los dos primeros nudillos golpean; el pulgar cierra por fuera.", ["Enrollar los dedos con firmeza.", "Cerrar el pulgar sobre índice y medio.", "Golpear con los dos primeros nudillos."]],
  ["sonnal", "손날", "Sonnal", "Canto de la mano", "Borde externo de la mano abierta, usado para defender y golpear.", ["Dedos juntos y tensos.", "Pulgar doblado.", "Contacto con el borde del meñique a la muñeca."]],
  ["sonkkeut", "손끝", "Sonkkeut", "Punta de los dedos", "Las yemas de los dedos rectos, para golpes punzantes (jjireugi).", ["Dedos juntos.", "El dedo medio ligeramente recogido.", "Muñeca alineada con el antebrazo."]],
  ["batangson", "바탕손", "Batangson", "Talón de la palma", "Base de la palma, firme y protegida, para empujar o desviar.", ["Muñeca flexionada hacia atrás.", "Dedos recogidos.", "Contacto con la base de la palma."]],
  ["palkup", "팔굽", "Palkup", "Codo", "Arma de corta distancia muy potente en los poomsae avanzados.", ["Brazo plegado.", "Golpe con la punta del codo.", "La cadera acompaña el giro."]],
  ["mureup", "무릎", "Mureup", "Rodilla", "Golpe ascendente a corta distancia, a menudo jalando al rival.", ["Tomar el control con las manos.", "Subir la rodilla con la cadera.", "Pie de apoyo firme."]],
  ["balnal", "발날", "Balnal", "Canto del pie", "Borde externo del pie, superficie de la yeop chagi.", ["Tobillo flexionado.", "Dedos hacia abajo.", "Contacto con el borde externo y el talón."]],
  ["apchuk", "앞축", "Apchuk", "Bola del pie", "Parte delantera de la planta, superficie de la ap chagi.", ["Dedos levantados hacia atrás.", "Tobillo firme.", "Contacto con la base de los dedos."]],
  ["dwichuk", "뒤축", "Dwichuk", "Talón", "Parte posterior del pie, usada en dwit chagi y naeryeo chagi.", ["Tobillo flexionado.", "Talón dirigido al blanco.", "Pierna completamente extendida al impactar."]],
  ["baldeung", "발등", "Baldeung", "Empeine", "Parte superior del pie, superficie de la dollyo chagi en competencia.", ["Tobillo extendido.", "Dedos estirados.", "Contacto con el empeine."]],
] as const;

export const partesDelCuerpo: ITermino[] = partes.map(([slug, hangul, romanizacion, significado, descripcion, pasos]) => ({
  slug,
  hangul,
  romanizacion,
  significado,
  categoria,
  descripcion,
  pasos: [...pasos],
}));
