import { SITE_PROFILE } from "@/Data";

export function VintageTV() {
  const { title, artist, youtubeVideoId } = SITE_PROFILE.favoriteTrack;
  const embedUrl = `https://www.youtube-nocookie.com/embed/${youtubeVideoId}?autoplay=1&mute=1&loop=1&playlist=${youtubeVideoId}&controls=0&modestbranding=1&rel=0&playsinline=1`;

  return (
    <div
      className="tv-widget relative z-[3] mt-4 w-[48%] max-w-[256px] min-[561px]:mt-7 min-[561px]:w-[44%]"
      aria-label={`Vintage CRT television playing ${title} by ${artist} (muted)`}
    >
      <svg
        className="tv-claude relative z-[4] -mb-1.5 ml-[22%] block h-[38px] w-[58px] overflow-visible min-[561px]:-mb-1 min-[561px]:ml-[26%] min-[561px]:h-[46px] min-[561px]:w-[82px]"
        viewBox="-2 0 20 11"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <g className="tv-claude-body">
          <rect
            className="claude-arm claude-arm--left"
            x="0"
            y="4"
            width="2.6"
            height="2"
            fill="#d97757"
          />
          <rect
            className="claude-arm claude-arm--right"
            x="13.4"
            y="4"
            width="2.6"
            height="2"
            fill="#d97757"
          />
          <rect
            className="claude-leg claude-leg--1"
            x="3"
            y="7.4"
            width="1"
            height="2.6"
            fill="#d97757"
          />
          <rect
            className="claude-leg claude-leg--2"
            x="5"
            y="7.4"
            width="1"
            height="2.6"
            fill="#d97757"
          />
          <rect
            className="claude-leg claude-leg--3"
            x="10"
            y="7.4"
            width="1"
            height="2.6"
            fill="#d97757"
          />
          <rect
            className="claude-leg claude-leg--4"
            x="12"
            y="7.4"
            width="1"
            height="2.6"
            fill="#d97757"
          />
          <rect x="2" y="0" width="12" height="8" fill="#d97757" />
          <rect
            className="claude-eye"
            x="4"
            y="2"
            width="1"
            height="2"
            fill="#161513"
          />
          <rect
            className="claude-eye"
            x="11"
            y="2"
            width="1"
            height="2"
            fill="#161513"
          />
        </g>
      </svg>

      <div className="relative rounded-xl border-2 border-[#161513] bg-[linear-gradient(145deg,#4b433b_0%,#2c2722_65%,#1d1a17_100%)] p-[9px_9px_12px] shadow-[0_24px_36px_-18px_rgba(22,21,19,0.58),inset_0_2px_0_rgba(255,255,255,0.14)] [perspective:600px] min-[561px]:rounded-2xl min-[561px]:p-[14px_14px_18px]">
        <div className="grid grid-cols-[1fr_22px] items-center gap-1.5 min-[561px]:grid-cols-[1fr_34px] min-[561px]:gap-2.5">
          <div className="tv-screen-bezel relative aspect-[4/3] overflow-hidden rounded-[14px/18px] border-[3px] border-[#161513] bg-[#111] shadow-[inset_0_0_18px_rgba(0,0,0,0.85)]">
            <iframe
              src={embedUrl}
              title={`${title} — ${artist} music video`}
              className="pointer-events-none absolute top-1/2 left-1/2 h-[118%] w-[178%] -translate-x-1/2 -translate-y-1/2 border-0"
              allow="autoplay; encrypted-media; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              loading="lazy"
            />
            <div
              className="tv-scanlines pointer-events-none absolute inset-0 z-[3]"
              aria-hidden="true"
            />
            <div
              className="tv-glare pointer-events-none absolute inset-0 z-[4]"
              aria-hidden="true"
            />
          </div>

          <div
            className="flex flex-col items-center gap-1.5 min-[561px]:gap-2.5"
            aria-hidden="true"
          >
            <div className="tv-dial relative h-[17px] w-[17px] rounded-full border-[1.5px] border-[#161513] bg-[radial-gradient(circle_at_35%_35%,#7d7368,#24201c)] min-[561px]:h-6 min-[561px]:w-6" />
            <div className="tv-dial relative h-[17px] w-[17px] rounded-full border-[1.5px] border-[#161513] bg-[radial-gradient(circle_at_35%_35%,#7d7368,#24201c)] min-[561px]:h-6 min-[561px]:w-6" />
            <div className="mt-1 flex w-[15px] flex-col gap-0.5 min-[561px]:w-[22px] min-[561px]:gap-[3px]">
              <span className="h-0.5 rounded-[1px] bg-[rgba(236,229,218,0.28)]" />
              <span className="h-0.5 rounded-[1px] bg-[rgba(236,229,218,0.28)]" />
              <span className="h-0.5 rounded-[1px] bg-[rgba(236,229,218,0.28)]" />
              <span className="h-0.5 rounded-[1px] bg-[rgba(236,229,218,0.28)]" />
              <span className="h-0.5 rounded-[1px] bg-[rgba(236,229,218,0.28)]" />
            </div>
          </div>
        </div>
      </div>

      <div
        className="flex justify-between px-3.5 min-[561px]:px-[22px]"
        aria-hidden="true"
      >
        <span className="h-1.5 w-3.5 rounded-b bg-[#161513] min-[561px]:h-2 min-[561px]:w-[18px]" />
        <span className="h-1.5 w-3.5 rounded-b bg-[#161513] min-[561px]:h-2 min-[561px]:w-[18px]" />
      </div>
    </div>
  );
}
