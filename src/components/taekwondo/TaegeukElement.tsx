import { cn } from "@/lib/utils";
import { taegeukSymbolFor } from "@/data/taegeukSymbols";

const trigramRows = [30, 44, 58];

function Trigram({ lines }: { lines: [boolean, boolean, boolean] }) {
  return (
    <g className="taegeuk-trigram">
      {lines.map((whole, row) =>
        whole ? (
          <path key={row} d={`M62 ${trigramRows[row]}h56`} />
        ) : (
          <path key={row} d={`M62 ${trigramRows[row]}h22M96 ${trigramRows[row]}h22`} />
        ),
      )}
    </g>
  );
}

export function TaegeukElement({ index, compact = false }: { index: number; compact?: boolean }) {
  const symbol = taegeukSymbolFor(index);
  const hasTrigram = symbol.trigram !== null;
  return (
    <div
      className={cn("taegeuk-element", `taegeuk-element--${symbol.key}`, compact && "taegeuk-element--compact")}
      role="img"
      aria-label={`Símbolo ${symbol.hanja}: ${symbol.label}`}
    >
      <svg className="taegeuk-symbol" viewBox="0 0 180 180" aria-hidden="true">
        <rect className="taegeuk-frame" x="10" y="10" width="160" height="160" rx="6" />
        <path className="taegeuk-corners" d="M10 34V10h24M146 10h24v24M170 146v24h-24M34 170H10v-24" />
        {symbol.trigram && <Trigram lines={symbol.trigram} />}
        <g transform={hasTrigram ? "translate(48 68) scale(0.47)" : "translate(36 28) scale(0.6)"}>
          <g className="taegeuk-ink">
          {symbol.paths.map((path) => (
            <path key={path} d={path} />
          ))}
          </g>
        </g>
        {!compact && (
          <text className="taegeuk-hanja" x="90" y="160">
            {symbol.hanja}
          </text>
        )}
      </svg>
      {!compact && <span className="taegeuk-caption">{symbol.label}</span>}
    </div>
  );
}
