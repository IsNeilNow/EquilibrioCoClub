export type EmblemKind = "cobra" | "rosa" | "taegeuk";

const ink = "#17130f";
const ivory = "#f4ead3";
const red = "#b9302a";
const deep = "#7d1f1c";
const gold = "#d8a441";

function Cobra() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <g className="symbol-emblem__body" fill="none">
        <path d="M17 76c-4 10 9 14 33 14s37-5 34-14c-3-8-24-9-36-8-13 1-21-3-18-10 3-6 12-6 18-10 4-3 5-8 4-14" stroke={ink} strokeWidth="15" />
        <path d="M17 76c-4 10 9 14 33 14s37-5 34-14c-3-8-24-9-36-8-13 1-21-3-18-10 3-6 12-6 18-10 4-3 5-8 4-14" stroke={red} strokeWidth="10.5" />
        <path d="M21 81c7 5 18 5 30 5s23-1 29-6M49 64c-8 0-15-2-14-5" stroke={gold} strokeWidth="2.4" strokeDasharray="1.4 5" />
      </g>
      <g className="symbol-emblem__head">
        <path d="M50 8c-9 0-13 5-19 12-8 9-9 19-2 25 6 5 13 5 21 11 8-6 15-6 21-11 7-6 6-16-2-25C63 13 59 8 50 8Z" fill={red} stroke={ink} strokeWidth="2.6" />
        <path d="M30 25c-5 7-4 14 1 17 3-7 4-12 5-20ZM70 25c5 7 4 14-1 17-3-7-4-12-5-20Z" fill={deep} />
        <path d="M50 27c-5 0-9 3-9 10 0 6 5 11 9 15 4-4 9-9 9-15 0-7-4-10-9-10Z" fill={ivory} />
        <path d="M42 38h16M43 43h14M46 47.500h8" stroke={gold} strokeWidth="1.8" />
        <path d="M50 10c-7 0-11 4-11 10 0 7 6 12 11 14 5-2 11-7 11-14 0-6-4-10-11-10Z" fill={red} stroke={ink} strokeWidth="2" />
        <path d="m41.500 18 6.500 3.600c-2.600 2-5.800.8-6.500-3.600ZM58.500 18 52 21.600c2.600 2 5.800.8 6.500-3.600Z" fill={gold} stroke={ink} strokeWidth="1" />
        <path d="M48.300 28h.1M51.700 28h.1" stroke={ink} strokeWidth="1.600" />
        <path className="symbol-emblem__tongue" d="M50 33v7m0 0-3 4m3-4 3 4" stroke={ink} strokeWidth="1.600" fill="none" />
      </g>
    </g>
  );
}

function Rosa() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round" stroke={ink} strokeWidth="2">
      <path d="M50 60c2 12 0 22-4 34" fill="none" stroke={ink} strokeWidth="6" />
      <path d="M50 60c2 12 0 22-4 34" fill="none" stroke="#3f6b4a" strokeWidth="3" />
      <path d="M50 74c9-9 19-9 25-5-5 9-15 12-25 5ZM48 85c-9-8-18-7-24-3 5 8 15 10 24 3Z" fill="#3f6b4a" />
      <path d="m50 69-6-2 5-2.500M49 81l6-1.500-5-2.500" fill="#8a5a34" strokeWidth="1.300" />
      <g className="symbol-emblem__bloom">
        <path d="M50 65C32 68 19 57 21 43c1-6 5-9 9-10C29 20 41 9 52 12c12-2 22 8 20 20 6 3 9 9 7 16-2 12-14 18-29 17Z" fill={deep} />
        <path d="M50 64C37 66 25 58 24 46c9-3 18 2 26 18ZM50 64c13 2 26-6 27-18-10-4-20 2-27 18Z" fill={red} />
        <path d="M30 33c-1-11 9-20 20-19-8 5-9 14-6 24-5 3-11 1-14-5ZM71 33c1-11-8-20-19-19 8 5 8 14 4 24 5 4 12 1 15-5Z" fill="#cf3f37" />
        <path d="M33 45c0-13 8-21 18-21s17 8 16 21c-2 9-9 14-17 14s-16-5-17-14Z" fill={red} />
        <path d="M39 42c0-8 5-13 12-12 6 0 10 5 9 12-1 6-5 9-10 9s-10-3-11-9Z" fill="#d8453c" />
        <path d="M45 41c0-4 3-6 6-6 4 0 6 3 5 7-1 3-3 4-6 4-2 0-5-1-5-5Z" fill={deep} />
        <path d="M50 38c2 0 3 2 2 4M36 50c5 5 9 6 14 6M64 49c-3 4-6 6-9 7" fill="none" stroke={ivory} strokeWidth="1.200" opacity=".7" />
      </g>
    </g>
  );
}

function Taegeuk() {
  return (
    <g>
      <g className="symbol-emblem__blades" fill="none" strokeLinecap="round">
        <path d="M11 62C2 32 24 7 54 9" stroke={ink} strokeWidth="5" />
        <path d="M89 38c9 30-13 55-43 53" stroke={red} strokeWidth="5" />
        <path d="M22 81c8 8 18 12 27 13M78 19C70 11 60 7 51 6" stroke={red} strokeWidth="1.800" />
        <path d="M6 48c0-9 3-18 8-25M94 52c0 9-3 18-8 25" stroke={ink} strokeWidth="1.800" />
      </g>
      <g className="symbol-emblem__disc">
        <circle cx="50" cy="50" r="31" fill={ivory} stroke={ink} strokeWidth="2.400" />
        <path d="M50 19a31 31 0 0 1 0 62 15.500 15.500 0 0 1 0-31 15.500 15.500 0 0 0 0-31Z" fill={ink} />
        <circle cx="50" cy="34.500" r="4.600" fill={ink} />
        <circle cx="50" cy="65.500" r="4.600" fill={ivory} />
        <path d="M27 42c2-7 7-13 14-15M73 58c-2 7-7 13-14 15" fill="none" stroke={red} strokeWidth="1.400" strokeLinecap="round" />
      </g>
    </g>
  );
}

export function SymbolEmblem({ kind }: { kind: EmblemKind }) {
  return (
    <svg className={`symbol-emblem symbol-emblem--${kind}`} viewBox="0 0 100 100" aria-hidden="true">
      {kind === "cobra" && <Cobra />}
      {kind === "rosa" && <Rosa />}
      {kind === "taegeuk" && <Taegeuk />}
    </svg>
  );
}
