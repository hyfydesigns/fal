import { SmartLink } from "./smart-link";

export const FILLS = ["#00a2c8", "#fff301", "#ed1d26", "#ffffff"];
export const TILE_COLORS = ["bg-sky", "bg-sun", "bg-brick"];

type Edges = [top: number, right: number, bottom: number, left: number]; // 1 knob out, -1 notch in, 0 flat

const SIZE = 200;
const R = 34;

function piecePath([top, right, bottom, left]: Edges) {
  const a = SIZE / 2 - R;
  const b = SIZE / 2 + R;
  const arc = (edge: number, x1: number, y1: number, x2: number, y2: number) =>
    edge ? `L${x1} ${y1}A${R} ${R} 0 0 ${edge > 0 ? 1 : 0} ${x2} ${y2}` : "";
  return (
    `M0 0${arc(top, a, 0, b, 0)}L${SIZE} 0${arc(right, SIZE, a, SIZE, b)}L${SIZE} ${SIZE}` +
    `${arc(bottom, b, SIZE, a, SIZE)}L0 ${SIZE}${arc(left, 0, b, 0, a)}Z`
  );
}

const LAYOUT: { edges: Edges; from: string }[] = [
  { edges: [1, 1, -1, 0], from: "-22px -22px" },
  { edges: [-1, 0, 1, -1], from: "22px -22px" },
  { edges: [1, -1, 0, 0], from: "-22px 22px" },
  { edges: [-1, 0, 1, 1], from: "22px 22px" },
];

/** Four interlocking pieces, each a link. */
export function Puzzle({ pieces }: { pieces: { title: string; note: string; href: string }[] }) {
  return (
    <ul className="mx-auto grid w-full max-w-[33rem] grid-cols-2 px-1 py-[9%]">
      {pieces.slice(0, 4).map((piece, i) => (
        <li key={i} className="piece relative aspect-square">
          <div className="snap h-full" style={{ "--from": LAYOUT[i].from } as React.CSSProperties}>
            <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
              <path d={piecePath(LAYOUT[i].edges)} fill={FILLS[i]} stroke="#0b0b0b" strokeWidth="7" strokeLinejoin="miter" />
            </svg>
            <SmartLink
              href={piece.href}
              className="relative flex h-full flex-col items-center justify-center px-[18%] text-center hover:underline hover:decoration-[3px] hover:underline-offset-4"
            >
              <span className="font-slab text-[clamp(1.15rem,4.6vw,1.75rem)] leading-none">{piece.title}</span>
              <span className="mt-1.5 text-base leading-tight sm:text-lg">{piece.note}</span>
            </SmartLink>
          </div>
        </li>
      ))}
    </ul>
  );
}
