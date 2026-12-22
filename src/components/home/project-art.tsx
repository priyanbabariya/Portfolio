/** Small looping diagrams, one per project, each showing what the project does. */

const i = (n: number) => ({ "--i": n }) as React.CSSProperties;

/** Staked coins growing into taller stacks. */
function Yield() {
  return (
    <>
      {[2, 4, 7].map((count, stack) =>
        Array.from({ length: count }, (_, n) => (
          <g key={`${stack}-${n}`} className="a-drop" style={i(stack * 2 + n)}>
            <path
              d={`M${40 + stack * 112} ${238 - n * 25}v16a48 17 0 0 0 96 0v-16`}
              className="f-b"
            />
            <ellipse cx={88 + stack * 112} cy={238 - n * 25} rx="48" ry="17" className="f-a" />
          </g>
        ))
      )}
    </>
  );
}

/** A wall of tokens flipping over as they trade. */
function Market() {
  return (
    <>
      {Array.from({ length: 12 }, (_, n) => {
        const x = 32 + (n % 4) * 86;
        const y = 24 + Math.floor(n / 4) * 86;
        return (
          <g key={n} className="a-flip" style={i((n * 5) % 12)}>
            <rect x={x} y={y} width="76" height="76" rx="10" className={n % 3 ? "f-a" : "f-b"} />
            {n % 3 === 0 && <circle cx={x + 38} cy={y + 38} r="21" className="f-a" />}
            {n % 3 === 1 && <path d={`M${x + 38} ${y + 14}l24 46h-48z`} className="f-b" />}
            {n % 3 === 2 && (
              <path d={`M${x + 14} ${y + 38}a24 24 0 0 1 48 0a24 24 0 0 1 -48 0M${x + 38} ${y + 14}v48`} className="f-c" />
            )}
          </g>
        );
      })}
    </>
  );
}

/** One factory contract stamping out light proxies. */
function Factory() {
  const spots = [[56, 50], [200, 34], [344, 50], [56, 250], [200, 266], [344, 250]];
  return (
    <>
      {spots.map(([x, y], n) => (
        <path key={n} d={`M200 150L${x} ${y}`} className="line" strokeDasharray="5 8" />
      ))}
      {spots.map(([x, y], n) => (
        <g
          key={n}
          className="a-spawn"
          style={{ ...i(n), "--dx": `${200 - x}px`, "--dy": `${150 - y}px` } as React.CSSProperties}
        >
          <rect x={x - 27} y={y - 27} width="54" height="54" rx="8" className="f-c" />
          <path d={`M${x - 11} ${y}h22`} />
        </g>
      ))}
      <g className="a-stamp">
        <rect x="146" y="96" width="108" height="108" rx="14" className="f-a" />
        <rect x="172" y="122" width="56" height="56" rx="8" className="f-b" />
      </g>
    </>
  );
}

/** Blocks streaming past a listener that picks up each event. */
function Listener() {
  return (
    <>
      {[0, 1, 2].map((n) => (
        <circle key={n} cx="200" cy="104" r="78" className="line a-ping" style={i(n)} />
      ))}
      <circle cx="200" cy="104" r="26" className="f-b" />
      <circle cx="200" cy="104" r="9" className="f-ink" />
      <path d="M200 130v64" className="line" strokeDasharray="5 8" />
      <g className="a-stream">
        {Array.from({ length: 8 }, (_, n) => (
          <g key={n}>
            <path d={`M${n * 90 - 32} 236h32`} />
            <rect x={n * 90} y="207" width="58" height="58" rx="8" className={n % 2 ? "f-b" : "f-a"} />
          </g>
        ))}
      </g>
    </>
  );
}

/** Contract A calling back into B before its balance updates. */
function Reentrancy() {
  return (
    <>
      <path d="M112 92C150 6 250 6 288 92" className="line a-march" strokeDasharray="10 9" />
      <path d="M288 208C250 294 150 294 112 208" className="line a-march" strokeDasharray="10 9" />
      <path d="M276 76l13 18l10 -20M124 224l-13 -18l-10 20" />
      <rect x="54" y="96" width="112" height="108" rx="12" className="f-a" />
      <rect x="234" y="96" width="112" height="108" rx="12" className="f-c" />
      <rect x="240" y="102" width="100" height="96" rx="7" className="f-b flat a-drain" />
      {[0, 1, 2].map((n) => (
        <circle key={n} r="11" className="f-b a-steal" style={i(n)} />
      ))}
      <text x="110" y="165">A</text>
      <text x="290" y="165">B</text>
    </>
  );
}

/** Burn on one chain, mint on the other. */
function Bridge() {
  return (
    <>
      <path d="M76 196C76 40 324 40 324 196" className="line" strokeDasharray="5 8" />
      {[76, 324].map((x, side) =>
        [0, 1].map((n) => (
          <g key={`${side}-${n}`}>
            <rect
              x={x - 44 + (n ? (side ? -74 : 74) : 0)}
              y="200"
              width="62"
              height="62"
              rx="9"
              className={side ? "f-b" : "f-a"}
            />
          </g>
        ))
      )}
      <circle r="17" className="f-c a-cross" />
      <circle cx="63" cy="196" r="22" className="line a-burn" />
      <circle cx="311" cy="196" r="22" className="line a-mint" />
    </>
  );
}

const ART: Record<string, () => React.ReactNode> = {
  Abrafi: Yield,
  Solviz: Market,
  "Tricomia-Gold": Factory,
  "Tricomia-event-listener-service": Listener,
  "reentrancy-attack-for-fun": Reentrancy,
  "Cross-Chain-Bridge": Bridge,
};

export function ProjectArt({ title }: { title: string }) {
  const Art = ART[title] ?? Factory;
  return (
    <svg viewBox="0 0 400 300" className="art" aria-hidden>
      <Art />
    </svg>
  );
}
