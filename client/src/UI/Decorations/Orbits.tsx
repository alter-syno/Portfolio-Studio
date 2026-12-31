import { SparkleIcon } from "@/UI/Decorations/Icons";

interface OrbitStar {
  x: number;
  y: number;
  size: number;
  kind: "star" | "dot";
}

function OrbitStars({
  stars,
  zClass = "z-0",
}: {
  stars: OrbitStar[];
  zClass?: string;
}) {
  let starIndex = 0;

  return (
    <div
      className={`orbits-layer pointer-events-none absolute inset-0 h-full w-full ${zClass}`}
      aria-hidden="true"
    >
      {stars.map((item, i) => {
        if (item.kind === "dot") {
          return (
            <span
              key={i}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink"
              style={{
                left: `${item.x}%`,
                top: `${item.y}%`,
                width: `${item.size}px`,
                height: `${item.size}px`,
              }}
            />
          );
        }

        const delay = `${-(starIndex * 0.9).toFixed(1)}s`;
        starIndex += 1;

        return (
          <span
            key={i}
            className="absolute -translate-x-1/2 -translate-y-1/2 text-ink"
            style={{
              left: `${item.x}%`,
              top: `${item.y}%`,
              width: `${item.size}px`,
              height: `${item.size}px`,
            }}
          >
            <SparkleIcon
              className="orbit-star-twinkle block h-full w-full"
              style={{ animationDelay: delay }}
            />
          </span>
        );
      })}
    </div>
  );
}

const HERO_STARS: OrbitStar[] = [
  { x: 17, y: 18, size: 22, kind: "star" },
  { x: 88, y: 19, size: 16, kind: "star" },
  { x: 82, y: 84, size: 20, kind: "star" },
  { x: 12, y: 58, size: 15, kind: "star" },
  { x: 58, y: 11, size: 14, kind: "star" },
  { x: 46, y: 92, size: 18, kind: "star" },
  { x: 34, y: 9, size: 6, kind: "dot" },
  { x: 92, y: 51, size: 5, kind: "dot" },
  { x: 22, y: 86, size: 5, kind: "dot" },
];

export function HeroOrbits() {
  return (
    <div
      className="pointer-events-none absolute -top-[6%] -right-[10%] -bottom-[6%] -left-[10%] h-[112%] w-[120%] min-[861px]:-top-[4%] min-[861px]:-right-[6%] min-[861px]:-bottom-[14%] min-[861px]:-left-[10%] min-[861px]:h-[118%] min-[861px]:w-[116%]"
      aria-hidden="true"
    >
      <svg
        className="orbits-layer orbits-lines pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible stroke-ink stroke-[0.9] opacity-[0.42]"
        viewBox="0 0 600 700"
        fill="none"
        preserveAspectRatio="none"
      >
        <ellipse
          cx="300"
          cy="300"
          rx="270"
          ry="96"
          transform="rotate(-22 300 300)"
        />
        <ellipse
          cx="330"
          cy="430"
          rx="300"
          ry="74"
          transform="rotate(16 330 430)"
        />
        <ellipse
          cx="200"
          cy="170"
          rx="130"
          ry="62"
          transform="rotate(-8 200 170)"
        />
        <path d="M520 470 C 600 560, 560 660, 420 700" />
      </svg>
      <OrbitStars stars={HERO_STARS} zClass="z-[5]" />
    </div>
  );
}

const PROPS_STARS: OrbitStar[] = [
  { x: 10, y: 19, size: 20, kind: "star" },
  { x: 88, y: 16, size: 16, kind: "star" },
  { x: 90, y: 79, size: 18, kind: "star" },
  { x: 15, y: 84, size: 14, kind: "star" },
  { x: 52, y: 10, size: 15, kind: "star" },
  { x: 31, y: 9, size: 5, kind: "dot" },
  { x: 68, y: 12, size: 5, kind: "dot" },
  { x: 48, y: 91, size: 6, kind: "dot" },
  { x: 7, y: 52, size: 5, kind: "dot" },
  { x: 94, y: 48, size: 5, kind: "dot" },
];

export function PropsOrbits() {
  return (
    <div
      className="pointer-events-none absolute -inset-x-[8%] -inset-y-[6%] h-[112%] w-[116%]"
      aria-hidden="true"
    >
      <svg
        className="orbits-layer orbits-lines pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible stroke-ink stroke-[0.9] opacity-[0.42]"
        viewBox="0 0 600 700"
        fill="none"
        preserveAspectRatio="none"
      >
        <ellipse
          cx="455"
          cy="300"
          rx="132"
          ry="268"
          transform="rotate(8 455 300)"
        />
        <ellipse
          cx="250"
          cy="300"
          rx="280"
          ry="125"
          transform="rotate(42 250 300)"
        />
      </svg>
      <OrbitStars stars={PROPS_STARS} zClass="z-[4]" />
    </div>
  );
}

const SPEAKING_STARS: OrbitStar[] = [
  { x: 18, y: 22, size: 16, kind: "star" },
  { x: 86, y: 28, size: 20, kind: "star" },
  { x: 54, y: 12, size: 14, kind: "star" },
  { x: 76, y: 80, size: 15, kind: "star" },
  { x: 36, y: 16, size: 5, kind: "dot" },
  { x: 14, y: 68, size: 5, kind: "dot" },
  { x: 92, y: 64, size: 5, kind: "dot" },
];

export function SpeakingOrbits() {
  return (
    <div
      className="pointer-events-none absolute top-0 -left-[6%] h-[max(120%,560px)] w-[112%]"
      aria-hidden="true"
    >
      <svg
        className="orbits-layer orbits-lines pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible stroke-ink stroke-[0.9] opacity-[0.42]"
        viewBox="0 0 600 700"
        fill="none"
        preserveAspectRatio="none"
      >
        <ellipse
          cx="300"
          cy="340"
          rx="280"
          ry="110"
          transform="rotate(8 300 340)"
        />
        <ellipse
          cx="260"
          cy="300"
          rx="150"
          ry="60"
          transform="rotate(-18 260 300)"
        />
      </svg>
      <OrbitStars stars={SPEAKING_STARS} />
    </div>
  );
}

const CONTENT_STARS: OrbitStar[] = [
  { x: 13, y: 14, size: 18, kind: "star" },
  { x: 74, y: 18, size: 16, kind: "star" },
  { x: 28, y: 46, size: 14, kind: "star" },
  { x: 86, y: 74, size: 18, kind: "star" },
  { x: 13, y: 78, size: 14, kind: "star" },
  { x: 52, y: 34, size: 5, kind: "dot" },
  { x: 90, y: 32, size: 5, kind: "dot" },
  { x: 42, y: 86, size: 5, kind: "dot" },
];

export function ContentCurves() {
  return (
    <div
      className="pointer-events-none absolute -top-[10%] -left-[4%] h-[130%] w-[104%]"
      aria-hidden="true"
    >
      <svg
        className="orbits-layer orbits-lines pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible stroke-ink stroke-[0.9] opacity-[0.42]"
        viewBox="0 0 600 700"
        fill="none"
        preserveAspectRatio="none"
      >
        <path d="M0 80 C 220 10, 420 200, 620 120" />
        <path d="M40 620 C 200 520, 360 680, 600 560" />
        <path d="M80 0 L 80 700" strokeDasharray="2 7" />
      </svg>
      <OrbitStars stars={CONTENT_STARS} />
    </div>
  );
}
