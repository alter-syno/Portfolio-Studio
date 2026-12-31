import { SITE_PROFILE } from "@/Data";

export function SpinningRecord() {
  const { title, artist, url, cover } = SITE_PROFILE.favoriteTrack;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="vinyl-widget group relative z-[3] flex w-[48%] flex-col items-center gap-2.5 text-center min-[561px]:w-[49%] min-[561px]:gap-4"
      aria-label={`Listen to ${title} by ${artist}`}
    >
      <div className="relative aspect-square w-full max-w-[248px] rounded-full shadow-[0_22px_38px_-16px_rgba(22,21,19,0.55)]">
        <div className="vinyl-disc-spin relative h-full w-full rounded-full">
          <svg
            viewBox="0 0 240 240"
            width="100%"
            height="100%"
            aria-hidden="true"
          >
            <circle
              cx="120"
              cy="120"
              r="118"
              fill="#181715"
              stroke="#0d0c0b"
              strokeWidth="2"
            />
            <circle
              cx="120"
              cy="120"
              r="108"
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1"
            />
            <circle
              cx="120"
              cy="120"
              r="98"
              fill="none"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="1"
            />
            <circle
              cx="120"
              cy="120"
              r="88"
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1"
            />
            <circle
              cx="120"
              cy="120"
              r="78"
              fill="none"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="1"
            />
            <circle
              cx="120"
              cy="120"
              r="68"
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1"
            />
            <circle
              cx="120"
              cy="120"
              r="58"
              fill="none"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="1"
            />
            <circle
              cx="120"
              cy="120"
              r="49"
              fill="none"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1"
            />
          </svg>

          <div className="vinyl-label-img absolute top-1/2 left-1/2 h-[35%] w-[35%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full border-2 border-[#161513] bg-maroon">
            <img
              src={cover}
              alt={`${title} by ${artist} album cover — Jhon Ladines favorite vinyl track`}
              loading="lazy"
              decoding="async"
              draggable={false}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="absolute top-1/2 left-1/2 z-[3] h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#161513] bg-paper" />
        </div>
        <div className="vinyl-disc-sheen pointer-events-none absolute inset-0 z-[4] rounded-full" />
      </div>

      <div className="flex flex-col items-center gap-1">
        <span className="font-serif text-[1.15rem] leading-[1.2] italic text-ink transition-colors duration-200 group-hover:text-accent min-[561px]:text-[1.5rem]">
          {title}
        </span>
        <span className="inline-flex items-center gap-1.5 text-[0.68rem] text-ink-muted min-[561px]:gap-2 min-[561px]:text-[0.78rem]">
          <span
            className="eq-bars inline-flex h-3 items-end gap-0.5"
            aria-hidden="true"
          >
            <span className="h-full w-[2.5px] origin-bottom bg-accent" />
            <span className="h-full w-[2.5px] origin-bottom bg-accent" />
            <span className="h-full w-[2.5px] origin-bottom bg-accent" />
          </span>
          <span>{artist} · listen ↗</span>
        </span>
      </div>
    </a>
  );
}
