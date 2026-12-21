export type MusashiMotif =
  | "water"
  | "moon"
  | "blossom"
  | "enso"
  | "flame"
  | "sword"
  | "twoSwords"
  | "oar"
  | "path"
  | "mountain"
  | "bowl"
  | "shrine";

export type MusashiVision = { motif: MusashiMotif; title: string; text: string };

/** Interpretación visual de cada precepto del Dokkōdō, basada en la obra y la vida de Miyamoto Musashi. */
export const musashiVisions: MusashiVision[] = [
  {
    motif: "water",
    title: "Mizu · el agua",
    text: "En el Libro del Agua Musashi pide una mente como el agua: toma la forma del recipiente sin discutir con él. Aceptar no es rendirse; es ver la situación tal como es para responder bien.",
  },
  {
    motif: "blossom",
    title: "Sakura · lo que cae",
    text: "La flor del cerezo es bella porque cae. Perseguir el placer ata al guerrero a un instante que ya se va; el entrenamiento busca lo que permanece.",
  },
  {
    motif: "enso",
    title: "Ensō · la mente completa",
    text: "El círculo zen se traza de un solo gesto. Una mente que se inclina hacia un solo lado deja aberturas; Musashi habla de mirar con amplitud, sin fijarse en un punto.",
  },
  {
    motif: "mountain",
    title: "Kan · la mirada amplia",
    text: "El caminante es pequeño frente a la montaña. Musashi distingue ken (ver de cerca) y kan (percibir el todo): pensar poco en uno mismo abre la mirada al mundo.",
  },
  {
    motif: "flame",
    title: "Hi · la llama quieta",
    text: "El deseo agita la mente como el viento a la vela. Cuando el viento pasa, la llama vuelve a quedarse recta: esa calma es la que busca el practicante.",
  },
  {
    motif: "sword",
    title: "Kiri · el corte decidido",
    text: "Un corte no se deshace. Musashi enseña a cortar con intención total y sin mirar atrás: lamentar lo hecho divide la mente para el siguiente movimiento.",
  },
  {
    motif: "moon",
    title: "Tsuki · la luna en el agua",
    text: "La luna se refleja en todas las aguas por igual y no compite con ningún reflejo. Quien se mide contra otros pierde de vista su propio camino.",
  },
  {
    motif: "blossom",
    title: "Wakare · la despedida",
    text: "Los pétalos se sueltan de la rama sin lamento. Musashi vivió viajando; cada encuentro contiene ya su separación, y aceptarlo libera la mente.",
  },
  {
    motif: "water",
    title: "Nagare · seguir el curso",
    text: "El agua no guarda la forma de la piedra que la golpeó: la rodea y sigue. El resentimiento detiene el flujo; el Camino exige seguir avanzando.",
  },
  {
    motif: "flame",
    title: "Honō · guardar el fuego",
    text: "La llama que se aviva sin control consume la vela. El guerrero dirige su fuego hacia el Camino en lugar de dejar que el deseo lo gobierne.",
  },
  {
    motif: "twoSwords",
    title: "Niten Ichi-ryū · dos espadas",
    text: "La escuela de Musashi entrena ambas manos con dos espadas, ninguna preferida. Sin preferencias, cualquier herramienta y cualquier situación sirven.",
  },
  {
    motif: "path",
    title: "Musha shugyō · el viaje",
    text: "Musashi recorrió Japón durante años sin casa fija. El dojo está donde pisan tus pies: el lugar no hace al practicante.",
  },
  {
    motif: "bowl",
    title: "Meshi · el cuenco sencillo",
    text: "Un cuenco de arroz basta para entrenar. Buscar sabores refinados distrae; la sobriedad mantiene el cuerpo ligero y la mente clara.",
  },
  {
    motif: "bowl",
    title: "Mushotoku · soltar",
    text: "Al final de su vida Musashi repartió sus pertenencias. Lo que ya no sirve pesa: cuanto menos cargas, más libre es tu movimiento.",
  },
  {
    motif: "water",
    title: "Yama-umi · cambiar de forma",
    text: "En el Libro del Fuego Musashi aconseja «montaña y mar»: no repetir dos veces lo que no funcionó. La costumbre ciega; la estrategia se adapta.",
  },
  {
    motif: "oar",
    title: "Bokken · lo útil",
    text: "En Ganryū-jima Musashi venció con un remo tallado como espada. El arma es la mente y el entrenamiento, no la colección de herramientas.",
  },
  {
    motif: "sword",
    title: "Shi · sin miedo",
    text: "El Camino del guerrero acepta la muerte con resolución. Sin miedo a perder, la mano se mueve libre y el juicio es claro.",
  },
  {
    motif: "bowl",
    title: "Ima · el presente",
    text: "Acumular para mañana roba energía al entrenamiento de hoy. Musashi vivió con lo necesario y puso todo en el instante presente.",
  },
  {
    motif: "shrine",
    title: "Ichijō-ji · respeto sin pedir",
    text: "Camino a su duelo en Ichijō-ji, Musashi se detuvo ante un santuario y no rezó pidiendo ayuda: respetó a los dioses, pero confió en su propia preparación.",
  },
  {
    motif: "shrine",
    title: "Meiyo · el honor",
    text: "El cuerpo es pasajero; el honor es lo que queda. El saludo con la espada envainada recuerda que la integridad vale más que la victoria.",
  },
  {
    motif: "path",
    title: "Dō · el Camino",
    text: "La última ley cierra el Dokkōdō: «el camino que se sigue solo». Todo lo anterior sirve a una sola cosa: no apartarse nunca del Camino.",
  },
];

/** Los 21 preceptos del Dokkōdō (traducción libre). */
export const dokkodoLaws = [
  "Acepta todo exactamente tal como es.",
  "No busques el placer por sí mismo.",
  "No dependas de un sentimiento parcial.",
  "Piensa ligeramente de ti y profundamente del mundo.",
  "Mantente libre del deseo durante toda tu vida.",
  "No te arrepientas de lo que has hecho.",
  "Nunca seas celoso.",
  "Nunca te entristezcas por una separación.",
  "El resentimiento y la queja no tienen lugar en el Camino.",
  "No te dejes guiar por el deseo amoroso o la lujuria.",
  "No tengas preferencias en ninguna cosa.",
  "Sé indiferente al lugar donde vives.",
  "No persigas el sabor de la buena comida.",
  "No te aferres a posesiones que ya no necesitas.",
  "No actúes siguiendo creencias habituales.",
  "No colecciones armas ni practiques más allá de lo útil.",
  "No temas a la muerte.",
  "No busques acumular bienes para la vejez.",
  "Respeta a Buda y a los dioses sin contar con su ayuda.",
  "Puedes abandonar tu cuerpo, pero preserva tu honor.",
  "Nunca te apartes del Camino.",
];
