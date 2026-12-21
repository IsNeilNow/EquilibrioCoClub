export type RailWords = { left: string; leftSeal: string; right: string; rightSeal: string };

const word = (left: string, leftSeal: string, right: string, rightSeal: string): RailWords => ({ left, leftSeal, right, rightSeal });

export const railWordsByRoute: Record<string, RailWords[]> = {
  fundacion: [
    word("창립", "뿌리", "태권도", "수련"),
    word("정신", "예의", "무도", "인내"),
    word("태극", "조화", "음양", "균형"),
    word("사범", "전통", "제자", "계승"),
  ],
  vocabulario: [
    word("한글", "소리", "구령", "준비"),
    word("발차기", "기술", "막기", "방어"),
    word("하나", "숫자", "일이삼", "셈"),
    word("도장", "예절", "도복", "띠"),
  ],
  poomsae: [
    word("품새", "형", "태극", "팔괘"),
    word("하늘", "건", "땅", "곤"),
    word("불", "이", "물", "감"),
    word("고려", "선비", "수련", "반복"),
  ],
  logros: [
    word("성취", "영광", "승단", "띠"),
    word("대회", "메달", "극기", "인내"),
    word("노력", "땀", "꿈", "도전"),
  ],
};

export function railWordsFor(pathname: string): RailWords[] {
  const segment = pathname.split("/").find((part) => part in railWordsByRoute);
  return railWordsByRoute[segment ?? "fundacion"]!;
}
