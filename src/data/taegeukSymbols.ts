/** Símbolo de cada poomsae: trigrama del I Ching (líneas de arriba abajo, true = entera), hanja y pictograma del elemento. */
export type TaegeukSymbol = {
  key: string;
  label: string;
  hanja: string;
  trigram: [boolean, boolean, boolean] | null;
  paths: string[];
};

export const taegeukSymbols: TaegeukSymbol[] = [
  {
    key: "cielo",
    label: "Cielo",
    hanja: "乾",
    trigram: [true, true, true],
    paths: ["M90 66a24 24 0 1 1 0 48a24 24 0 1 1 0-48", "M90 25v28M90 127v28M25 90h28M127 90h28M44 44l19 19M117 117l19 19M136 44l-19 19M63 117l-19 19"],
  },
  {
    key: "lago",
    label: "Lago",
    hanja: "兌",
    trigram: [false, true, true],
    paths: ["M25 84c23-24 45 24 68 0s45 24 67 0", "M20 110c25-24 48 24 72 0s46 24 68 0", "M34 136c20-17 38 17 58 0s37 17 55 0", "M55 59c11-18 58-25 73 1"],
  },
  {
    key: "fuego",
    label: "Fuego",
    hanja: "離",
    trigram: [true, false, true],
    paths: ["M89 156c-39-15-39-52-8-76 4 18 14 21 17 5 4-20-9-33 10-53 2 22 27 31 30 61 4 35-18 56-49 63Z", "M91 142c-19-12-14-30 1-43 0 14 12 16 15 3 13 20 4 35-16 40Z"],
  },
  {
    key: "trueno",
    label: "Trueno",
    hanja: "震",
    trigram: [false, false, true],
    paths: ["M28 49c32-20 95-20 124 4", "M39 67c24-13 77-13 101 2", "m99 60-34 52h28l-13 47 46-65H98l18-34Z"],
  },
  {
    key: "viento",
    label: "Viento",
    hanja: "巽",
    trigram: [true, true, false],
    paths: ["M21 62c39 0 45-25 76-18 17 4 16 24 1 27-12 3-20-6-15-15", "M20 91h119c27 0 26-30 8-33-12-2-19 5-17 14", "M26 120h78c23 0 25 25 8 31-12 4-20-5-16-14"],
  },
  {
    key: "agua",
    label: "Agua",
    hanja: "坎",
    trigram: [false, true, false],
    paths: ["M90 24c22 34 46 58 46 86a46 46 0 0 1-92 0c0-28 24-52 46-86Z", "M62 116c10 16 30 22 48 10"],
  },
  {
    key: "montana",
    label: "Montaña",
    hanja: "艮",
    trigram: [true, false, false],
    paths: ["m18 145 44-71 19 27 29-63 52 107Z", "m94 72 16-34 18 35-17-7Z", "M29 145c36-14 78-15 130 0"],
  },
  {
    key: "tierra",
    label: "Tierra",
    hanja: "坤",
    trigram: [false, false, false],
    paths: ["M25 136c18-38 29-71 65-102 36 31 47 64 65 102", "M35 120h110M45 96h90M58 72h64", "M90 36v103"],
  },
  {
    key: "koryo",
    label: "Koryo",
    hanja: "高麗",
    trigram: null,
    paths: ["M38 66h104", "M90 30v116", "M56 146h68", "M30 30c40 10 80 10 120 0"],
  },
];

export const taegeukSymbolFor = (index: number) => taegeukSymbols[index - 1] ?? taegeukSymbols[0]!;
