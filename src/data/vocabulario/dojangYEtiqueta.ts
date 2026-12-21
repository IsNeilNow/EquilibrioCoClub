import type { ITermino } from "@/interfaces/ITermino";

export const dojangYEtiqueta: ITermino[] = [
  {
    slug: "dojang",
    hangul: "도장",
    hanja: "道場",
    romanizacion: "Dojang",
    significado: "Sala de entrenamiento",
    categoria: "Dojang y etiqueta",
    descripcion:
      "Literalmente “el lugar del camino”. No es un gimnasio: es un espacio con reglas, jerarquía y respeto donde se entrena cuerpo y carácter.",
    pasos: [
      "Se saluda al entrar y al salir.",
      "Se entra descalzo y con el dobok limpio.",
      "No se come, no se grita ni se usa el celular en el tapiz.",
    ],
  },
  {
    slug: "dobok",
    hangul: "도복",
    hanja: "道服",
    romanizacion: "Dobok",
    significado: "Uniforme",
    categoria: "Dojang y etiqueta",
    descripcion:
      "Uniforme de práctica. El blanco simboliza pureza; el cuello negro identifica al cinturón negro y el rojo/negro a los poom (menores de 15 años).",
    pasos: [
      "Chaqueta cruzada izquierda sobre derecha.",
      "Debe estar limpio y sin arrugas.",
      "Solo se usan los parches autorizados por la escuela.",
    ],
  },
  {
    slug: "ti",
    hangul: "띠",
    romanizacion: "Ti",
    significado: "Cinturón",
    categoria: "Dojang y etiqueta",
    descripcion:
      "Marca el grado y el compromiso del practicante. Nunca toca el suelo, no se lava y no se presta.",
    pasos: [
      "Se coloca dando dos vueltas a la cintura.",
      "El nudo queda plano y con las dos puntas iguales.",
      "Se anuda estando en Charyeot, en silencio.",
    ],
  },
  {
    slug: "sabeomnim",
    hangul: "사범님",
    hanja: "師範님",
    romanizacion: "Sabeomnim",
    significado: "Maestro (4º Dan o más)",
    categoria: "Dojang y etiqueta",
    descripcion:
      "Tratamiento respetuoso para el maestro. El sufijo -nim añade honor; omitirlo se considera descortés.",
    pasos: [
      "Se le saluda al llegar y al retirarse.",
      "Se le responde “Ne, Sabeomnim” (sí, maestro).",
      "Nunca se le da la espalda deliberadamente.",
    ],
  },
  {
    slug: "kwanjangnim",
    hangul: "관장님",
    hanja: "館長님",
    romanizacion: "Kwanjangnim",
    significado: "Director de la escuela",
    categoria: "Dojang y etiqueta",
    descripcion:
      "Máxima autoridad del dojang o del kwan (escuela). Responsable del currículo, de los exámenes y del linaje técnico.",
    pasos: [
      "Se le saluda primero en cualquier ceremonia.",
      "Preside exámenes y entregas de grado.",
    ],
  },
  {
    slug: "poomsae",
    hangul: "품새",
    hanja: "品勢",
    romanizacion: "Poomsae",
    significado: "Formas",
    categoria: "Dojang y etiqueta",
    descripcion:
      "Secuencia codificada de técnicas contra adversarios imaginarios. Es el examen técnico por excelencia y la memoria viva del arte.",
    pasos: [
      "Cada forma sigue un diagrama fijo.",
      "Se ejecuta con ritmo: acelerar y fijar.",
      "Se comienza y se termina en el mismo punto del tapiz.",
    ],
    idVideo: "rw_rt8oHnAs",
  },
  {
    slug: "kyorugi",
    hangul: "겨루기",
    romanizacion: "Kyorugi",
    significado: "Combate",
    categoria: "Dojang y etiqueta",
    descripcion:
      "Combate deportivo con protecciones y peto electrónico. Se puntúa por contacto válido según zona y técnica.",
    pasos: [
      "Guardia lateral, manos altas.",
      "Distancia y ritmo antes que fuerza.",
      "Protecciones obligatorias: peto, casco, guantes, espinilleras, coquilla y bucal.",
    ],
  },
  {
    slug: "kyokpa",
    hangul: "격파",
    hanja: "擊破",
    romanizacion: "Kyokpa",
    significado: "Rotura de tablas",
    categoria: "Dojang y etiqueta",
    descripcion:
      "Prueba de precisión, velocidad y concentración. No se rompe con fuerza bruta sino con foco y técnica correcta.",
    pasos: [
      "Medir la distancia antes de golpear.",
      "Apuntar detrás de la tabla, no a la superficie.",
      "Golpear con la zona dura correcta y exhalar con kihap.",
    ],
  },
  {
    slug: "kamsahamnida",
    hangul: "감사합니다",
    hanja: "感謝합니다",
    romanizacion: "Kamsahamnida",
    significado: "Gracias",
    categoria: "Dojang y etiqueta",
    descripcion:
      "Fórmula formal de agradecimiento. Cierra la clase junto al saludo y se dice al maestro y a los compañeros de práctica.",
    pasos: [
      "Se dice acompañada de una reverencia.",
      "Se pronuncia “kam-sa-ham-ni-da”.",
      "Al compañero tras un ejercicio en pareja es obligatorio.",
    ],
  },
];
