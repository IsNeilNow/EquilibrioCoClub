/** Etapas del árbol, en el mismo orden que `grados` en data/home.ts. */
export const etapasArbol = [
  {
    titulo: "La semilla",
    filosofia:
      "La semilla descansa bajo la tierra: todavía no se ve, pero ya contiene el árbol entero. El blanco es la pureza de quien llega sin conocimientos y con la mente limpia.",
    estudio: "Saludo, etiqueta del dojang, posiciones y primeras defensas.",
  },
  {
    titulo: "El brote",
    filosofia:
      "El sol naciente calienta la tierra y la semilla rompe su cáscara. Aparecen las primeras raíces de la técnica: pequeñas, pero firmes.",
    estudio: "Taegeuk Il Jang y Ee Jang. Patada frontal y control de la distancia.",
  },
  {
    titulo: "El árbol joven",
    filosofia:
      "El tallo se vuelve tronco y salen las ramas. La técnica empieza a crecer en todas las direcciones y necesita constancia para no torcerse.",
    estudio: "Taegeuk Sam Jang y Sa Jang. Canto de mano, posición atrasada y patada lateral.",
  },
  {
    titulo: "La copa busca el cielo",
    filosofia:
      "El árbol mira al cielo. Mientras más alto crece, más profundas deben ser sus raíces: la ambición se sostiene con humildad.",
    estudio: "Taegeuk O Jang y Yuk Jang. Codo, patada circular y fluidez en el desplazamiento.",
  },
  {
    titulo: "El ocaso",
    filosofia:
      "Las hojas se encienden como el sol al caer. El rojo advierte: ya hay fuerza para hacer daño, ahora hace falta control.",
    estudio: "Taegeuk Chil Jang y Pal Jang. Preparación técnica y mental para el examen de cinturón negro.",
  },
  {
    titulo: "La roca",
    filosofia:
      "El árbol maduro se aferra a la roca y resiste cualquier viento. También deja caer semillas nuevas: el cinturón negro vuelve a empezar y ahora ayuda a crecer a otros.",
    estudio: "Poomsae superiores, enseñanza y servicio. El camino continúa con los danes.",
  },
] as const;

export type Dan = {
  dan: number;
  hangul: string;
  romanizacion: string;
  etapa: string;
  significado: string;
  poomsae: string;
  hangulPoomsae: string;
  espera: string;
  edad: number;
};

/** Tiempos y edades mínimas de referencia del Kukkiwon para quien inicia en dan (no en poom). */
export const danes: Dan[] = [
  { dan: 1, hangul: "일단", romanizacion: "Il dan", etapa: "Raíz en la roca", significado: "Terminas lo básico y empiezas de verdad. Dominas el alfabeto; ahora aprendes a escribir.", poomsae: "Koryo", hangulPoomsae: "고려", espera: "Después de 1.er Gup", edad: 15 },
  { dan: 2, hangul: "이단", romanizacion: "I dan", etapa: "Tronco firme", significado: "La técnica se vuelve estable. Ayudas a los grados menores y aprendes al corregir.", poomsae: "Keumgang", hangulPoomsae: "금강", espera: "1 año como 1.er Dan", edad: 16 },
  { dan: 3, hangul: "삼단", romanizacion: "Sam dan", etapa: "Ramas abiertas", significado: "Cada rama encuentra su dirección: desarrollas un estilo propio sin perder la raíz.", poomsae: "Taebaek", hangulPoomsae: "태백", espera: "2 años como 2.º Dan", edad: 18 },
  { dan: 4, hangul: "사단", romanizacion: "Sa dan", etapa: "Sombra que protege", significado: "Comienza la etapa de maestro, Sabeomnim. El árbol ya da sombra: tu práctica cuida a otros.", poomsae: "Pyongwon", hangulPoomsae: "평원", espera: "3 años como 3.er Dan", edad: 21 },
  { dan: 5, hangul: "오단", romanizacion: "O dan", etapa: "Primeros frutos", significado: "Los alumnos formados son el fruto. Se valora la enseñanza tanto como la ejecución.", poomsae: "Sipjin", hangulPoomsae: "십진", espera: "4 años como 4.º Dan", edad: 25 },
  { dan: 6, hangul: "육단", romanizacion: "Yuk dan", etapa: "Semillas al viento", significado: "Tus alumnos enseñan. La escuela crece más allá de ti y tú cuidas el conjunto.", poomsae: "Jitae", hangulPoomsae: "지태", espera: "5 años como 5.º Dan", edad: 30 },
  { dan: 7, hangul: "칠단", romanizacion: "Chil dan", etapa: "Un bosque joven", significado: "Se investiga, se preserva y se transmite. La fuerza física cede su lugar a la comprensión.", poomsae: "Cheonkwon", hangulPoomsae: "천권", espera: "6 años como 6.º Dan", edad: 36 },
  { dan: 8, hangul: "팔단", romanizacion: "Pal dan", etapa: "Árbol centenario", significado: "Una vida entera de servicio al arte. Gran maestro y guía de maestros.", poomsae: "Hansu", hangulPoomsae: "한수", espera: "8 años como 7.º Dan", edad: 44 },
  { dan: 9, hangul: "구단", romanizacion: "Gu dan", etapa: "Uno con la montaña", significado: "El grado más alto que se obtiene en vida. El árbol y la montaña ya no se distinguen.", poomsae: "Ilyeo", hangulPoomsae: "일여", espera: "9 años como 8.º Dan", edad: 53 },
];
