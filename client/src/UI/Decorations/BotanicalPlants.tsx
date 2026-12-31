interface PlantProps {
  className?: string;
}

export function HeroBotanicalBranch({ className = "" }: PlantProps) {
  return (
    <svg
      className={`plant-deco pointer-events-none absolute top-[260px] -left-5 z-[1] h-auto w-[110px] origin-bottom select-none text-forest opacity-[0.09] min-[861px]:top-auto min-[861px]:bottom-2.5 min-[861px]:-left-[34px] min-[861px]:w-[clamp(130px,14vw,195px)] min-[861px]:opacity-[0.14] ${className}`.trim()}
      viewBox="0 0 180 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M28 278 C 44 218, 66 154, 118 32"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M66 176 C 48 148, 34 118, 26 78"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M84 132 C 110 120, 136 106, 158 84"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M118 32 C 114 14, 128 4, 140 12 C 142 26, 130 36, 118 32 Z"
        fill="currentColor"
      />
      <path
        d="M106 60 C 86 48, 82 28, 96 24 C 108 32, 112 48, 106 60 Z"
        fill="currentColor"
      />
      <path
        d="M100 76 C 122 66, 142 74, 138 88 C 126 94, 110 88, 100 76 Z"
        fill="currentColor"
      />
      <path
        d="M88 106 C 64 96, 56 76, 70 70 C 84 76, 92 92, 88 106 Z"
        fill="currentColor"
      />
      <path
        d="M72 154 C 98 146, 122 156, 118 172 C 104 178, 84 170, 72 154 Z"
        fill="currentColor"
      />
      <path
        d="M54 202 C 26 192, 16 172, 30 164 C 46 170, 58 186, 54 202 Z"
        fill="currentColor"
      />
      <path
        d="M46 226 C 74 220, 96 232, 90 248 C 74 252, 56 242, 46 226 Z"
        fill="currentColor"
      />
      <path
        d="M26 78 C 14 62, 22 44, 34 48 C 42 58, 36 72, 26 78 Z"
        fill="currentColor"
      />
      <path
        d="M40 120 C 18 118, 10 102, 22 94 C 36 98, 44 108, 40 120 Z"
        fill="currentColor"
      />
      <path
        d="M48 136 C 62 122, 74 126, 72 140 C 64 146, 54 144, 48 136 Z"
        fill="currentColor"
      />
      <path
        d="M158 84 C 166 68, 178 68, 176 82 C 172 92, 164 92, 158 84 Z"
        fill="currentColor"
      />
      <path
        d="M124 114 C 134 94, 152 90, 154 104 C 146 116, 134 118, 124 114 Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function CornerSprig({ className = "" }: PlantProps) {
  return (
    <svg
      className={`plant-deco pointer-events-none absolute -top-1 -right-3 z-[1] h-auto w-[115px] origin-bottom-right select-none text-forest opacity-[0.09] [animation-delay:-2.4s] min-[861px]:top-2 min-[861px]:-right-[18px] min-[861px]:w-[clamp(135px,15vw,210px)] min-[861px]:opacity-[0.13] ${className}`.trim()}
      viewBox="0 0 220 190"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M216 178 C 168 134, 114 82, 26 36"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M154 122 C 140 94, 132 68, 136 40"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M26 36 C 8 30, 6 16, 20 14 C 32 18, 34 28, 26 36 Z"
        fill="currentColor"
      />
      <path
        d="M56 52 C 42 32, 48 16, 62 20 C 70 30, 66 44, 56 52 Z"
        fill="currentColor"
      />
      <path
        d="M66 60 C 48 74, 34 72, 34 58 C 44 50, 56 52, 66 60 Z"
        fill="currentColor"
      />
      <path
        d="M96 76 C 84 54, 92 38, 106 44 C 114 54, 108 68, 96 76 Z"
        fill="currentColor"
      />
      <path
        d="M108 86 C 88 102, 74 100, 76 84 C 86 76, 98 78, 108 86 Z"
        fill="currentColor"
      />
      <path
        d="M136 40 C 128 22, 138 10, 150 18 C 154 30, 146 38, 136 40 Z"
        fill="currentColor"
      />
      <path
        d="M140 76 C 158 64, 174 70, 170 84 C 158 90, 146 86, 140 76 Z"
        fill="currentColor"
      />
      <path
        d="M166 134 C 144 150, 130 146, 134 130 C 144 122, 158 126, 166 134 Z"
        fill="currentColor"
      />
      <path
        d="M182 146 C 198 128, 214 132, 210 148 C 200 156, 188 154, 182 146 Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function PottedBotanical({ className = "" }: PlantProps) {
  return (
    <svg
      className={`plant-deco pointer-events-none absolute -right-2 -bottom-1.5 z-[1] h-auto w-[92px] origin-bottom select-none text-forest opacity-[0.09] [animation-delay:-1.5s] [animation-duration:11s] min-[861px]:-right-3.5 min-[861px]:-bottom-2.5 min-[861px]:w-[clamp(110px,12vw,165px)] min-[861px]:opacity-[0.16] ${className}`.trim()}
      viewBox="0 0 160 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M80 148 C 78 112, 76 74, 82 28"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M76 148 C 60 116, 40 94, 24 64"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M84 148 C 102 118, 122 96, 138 68"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M72 148 C 52 134, 34 124, 18 114"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M88 148 C 108 134, 126 124, 144 114"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M82 28 C 66 14, 72 2, 86 6 C 98 14, 94 26, 82 28 Z"
        fill="currentColor"
      />
      <path
        d="M78 68 C 52 58, 48 36, 66 34 C 80 42, 84 56, 78 68 Z"
        fill="currentColor"
      />
      <path
        d="M82 82 C 108 70, 118 84, 108 98 C 94 102, 84 94, 82 82 Z"
        fill="currentColor"
      />
      <path
        d="M24 64 C 6 56, 6 38, 22 38 C 34 44, 34 56, 24 64 Z"
        fill="currentColor"
      />
      <path
        d="M44 96 C 24 96, 16 82, 28 74 C 42 76, 48 86, 44 96 Z"
        fill="currentColor"
      />
      <path
        d="M138 68 C 154 58, 154 40, 138 42 C 126 48, 126 60, 138 68 Z"
        fill="currentColor"
      />
      <path
        d="M116 98 C 136 98, 146 84, 132 76 C 118 78, 112 88, 116 98 Z"
        fill="currentColor"
      />
      <path
        d="M18 114 C 4 114, 2 100, 14 96 C 24 98, 24 108, 18 114 Z"
        fill="currentColor"
      />
      <path
        d="M144 114 C 158 114, 158 100, 146 96 C 136 98, 136 108, 144 114 Z"
        fill="currentColor"
      />
      <rect x="44" y="148" width="72" height="10" rx="3" fill="currentColor" />
      <path
        d="M50 158 H110 L101 212 C 100 216, 97 218, 93 218 H67 C 63 218, 60 216, 59 212 L50 158 Z"
        fill="currentColor"
      />
    </svg>
  );
}
