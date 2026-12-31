export function RustLogo({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 106 106"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Rust logo"
    >
      <circle cx="53" cy="53" r="41" stroke="currentColor" strokeWidth="7.5" />
      <g fill="currentColor">
        {Array.from({ length: 24 }).map((_, i) => (
          <rect
            key={i}
            x="50"
            y="4"
            width="6"
            height="9"
            rx="1.5"
            transform={`rotate(${i * 15} 53 53)`}
          />
        ))}
      </g>
      <g fill="var(--paper)">
        <circle cx="53" cy="14" r="2.6" />
        <circle cx="90" cy="41" r="2.6" />
        <circle cx="76" cy="84" r="2.6" />
        <circle cx="30" cy="84" r="2.6" />
        <circle cx="16" cy="41" r="2.6" />
      </g>
      <path
        d="M27 31 H59 C70 31 77 36.5 77 45.5 C77 52.5 72.5 57.5 65 59.2 L74 71 H82 V79 H66 L54.5 61 H42 V71 H49 V79 H27 V71 H33 V39 H27 V31 Z M42 39 V53 H57 C63 53 66.5 50 66.5 46 C66.5 41.8 63 39 57 39 H42 Z"
        fill="currentColor"
        fillRule="evenodd"
      />
    </svg>
  );
}

export function GoLogo({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 206 78"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Go language logo"
    >
      <g fill="#00ADD8">
        <rect x="6" y="21" width="24" height="5.5" rx="2.75" />
        <rect x="0" y="34" width="32" height="5.5" rx="2.75" />
        <rect x="10" y="47" width="20" height="5.5" rx="2.75" />
      </g>
      <g transform="skewX(-12) translate(16 0)">
        <path
          d="M78 14 C57 14 43 26.5 43 44 C43 61.5 56 73 75 73 C91 73 102 64.5 104 49 L105 40 H73 V51 H89 C87.5 57.5 82.5 61 75.5 61 C64.5 61 57.5 54 57.5 43.5 C57.5 33 65 25.5 76.5 25.5 C83.5 25.5 88.5 28.5 91.5 33 L103 26 C97.5 18 89 14 78 14 Z"
          fill="#00ADD8"
        />
        <path
          d="M148 14 C127.5 14 113 26.5 113 43.5 C113 60.5 127.5 73 148 73 C168.5 73 183 60.5 183 43.5 C183 26.5 168.5 14 148 14 Z M148 26 C160 26 168 33.5 168 43.5 C168 53.5 160 61 148 61 C136 61 128 53.5 128 43.5 C128 33.5 136 26 148 26 Z"
          fill="#00ADD8"
          fillRule="evenodd"
        />
      </g>
    </svg>
  );
}
