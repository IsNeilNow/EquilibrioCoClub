import { competencia } from "./vocabulario/competencia";
import { conteo } from "./vocabulario/conteo";
import { conteoSino } from "./vocabulario/conteoSino";
import { defensasYGolpes } from "./vocabulario/defensasYGolpes";
import { dojangYEtiqueta } from "./vocabulario/dojangYEtiqueta";
import { espiritu } from "./vocabulario/espiritu";
import { gradosYTitulos } from "./vocabulario/gradosYTitulos";
import { ordenes } from "./vocabulario/ordenes";
import { partesDelCuerpo } from "./vocabulario/partesDelCuerpo";
import { patadas } from "./vocabulario/patadas";
import { posiciones } from "./vocabulario/posiciones";
import type { ITermino } from "@/interfaces/ITermino";

export const categorias = [
  "Todos",
  "Órdenes",
  "Posiciones",
  "Patadas",
  "Defensas y golpes",
  "Partes del cuerpo",
  "Conteo coreano",
  "Conteo sino-coreano",
  "Dojang y etiqueta",
  "Grados y títulos",
  "Espíritu y filosofía",
  "Competencia",
];

export const terminos: ITermino[] = [
  ...ordenes,
  ...posiciones,
  ...patadas,
  ...defensasYGolpes,
  ...partesDelCuerpo,
  ...conteo,
  ...conteoSino,
  ...dojangYEtiqueta,
  ...gradosYTitulos,
  ...espiritu,
  ...competencia,
];

export function getTermino(slug: string): ITermino | undefined {
  return terminos.find((termino) => termino.slug === slug);
}
