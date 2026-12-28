export function PremiumHomeIcon({
  className,
  size = 24,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="home-grad-1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="100%" stopColor="#2563eb" />
        </linearGradient>
        <linearGradient id="home-grad-2" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
        <filter id="home-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow
            dx="0"
            dy="4"
            stdDeviation="6"
            floodColor="#2563eb"
            floodOpacity="0.4"
          />
        </filter>
      </defs>
      <g filter="url(#home-glow)">
        <path
          d="M32 12L12 28V52H24V38H40V52H52V28L32 12Z"
          fill="url(#home-grad-1)"
        />
        <path
          d="M32 12L12 28V52H24V38H40V52H52V28L32 12Z"
          stroke="#ffffff"
          strokeOpacity="0.4"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M32 12L12 28"
          stroke="#ffffff"
          strokeOpacity="0.8"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M32 12L52 28"
          stroke="#ffffff"
          strokeOpacity="0.8"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export function PremiumBotIcon({
  className,
  size = 24,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="bot-grad-1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#c084fc" />
          <stop offset="100%" stopColor="#9333ea" />
        </linearGradient>
        <linearGradient id="bot-grad-2" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#7e22ce" />
        </linearGradient>
        <filter id="bot-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow
            dx="0"
            dy="4"
            stdDeviation="6"
            floodColor="#9333ea"
            floodOpacity="0.4"
          />
        </filter>
      </defs>
      <g filter="url(#bot-glow)">
        <rect
          x="16"
          y="24"
          width="32"
          height="28"
          rx="6"
          fill="url(#bot-grad-1)"
        />
        <path
          d="M24 12V24"
          stroke="url(#bot-grad-2)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M40 12V24"
          stroke="url(#bot-grad-2)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="24" cy="12" r="4" fill="url(#bot-grad-2)" />
        <circle cx="40" cy="12" r="4" fill="url(#bot-grad-2)" />
        <circle cx="24" cy="34" r="4" fill="#ffffff" />
        <circle cx="40" cy="34" r="4" fill="#ffffff" />
        <path
          d="M26 44H38"
          stroke="#ffffff"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <rect
          x="16"
          y="24"
          width="32"
          height="28"
          rx="6"
          stroke="#ffffff"
          strokeOpacity="0.4"
          strokeWidth="1.5"
        />
      </g>
    </svg>
  );
}

export function PremiumUserIcon({
  className,
  size = 24,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="user-grad-1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f472b6" />
          <stop offset="100%" stopColor="#db2777" />
        </linearGradient>
        <linearGradient id="user-grad-2" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ec4899" />
          <stop offset="100%" stopColor="#be185d" />
        </linearGradient>
        <filter id="user-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow
            dx="0"
            dy="4"
            stdDeviation="6"
            floodColor="#db2777"
            floodOpacity="0.4"
          />
        </filter>
      </defs>
      <g filter="url(#user-glow)">
        <circle cx="32" cy="22" r="10" fill="url(#user-grad-1)" />
        <path
          d="M14 52C14 42.0589 22.0589 34 32 34C41.9411 34 50 42.0589 50 52"
          stroke="url(#user-grad-2)"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <circle
          cx="32"
          cy="22"
          r="10"
          stroke="#ffffff"
          strokeOpacity="0.4"
          strokeWidth="1.5"
        />
        <path
          d="M14 52C14 42.0589 22.0589 34 32 34C41.9411 34 50 42.0589 50 52"
          stroke="#ffffff"
          strokeOpacity="0.4"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export function PremiumQrCodeIcon({
  className,
  size = 24,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="qr-grad-1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2dd4bf" />
          <stop offset="100%" stopColor="#0d9488" />
        </linearGradient>
        <filter id="qr-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow
            dx="0"
            dy="4"
            stdDeviation="6"
            floodColor="#0d9488"
            floodOpacity="0.4"
          />
        </filter>
      </defs>
      <g filter="url(#qr-glow)">
        <rect
          x="12"
          y="12"
          width="16"
          height="16"
          rx="3"
          stroke="url(#qr-grad-1)"
          strokeWidth="4"
        />
        <rect
          x="16"
          y="16"
          width="8"
          height="8"
          rx="1"
          fill="url(#qr-grad-1)"
        />

        <rect
          x="36"
          y="12"
          width="16"
          height="16"
          rx="3"
          stroke="url(#qr-grad-1)"
          strokeWidth="4"
        />
        <rect
          x="40"
          y="16"
          width="8"
          height="8"
          rx="1"
          fill="url(#qr-grad-1)"
        />

        <rect
          x="12"
          y="36"
          width="16"
          height="16"
          rx="3"
          stroke="url(#qr-grad-1)"
          strokeWidth="4"
        />
        <rect
          x="16"
          y="40"
          width="8"
          height="8"
          rx="1"
          fill="url(#qr-grad-1)"
        />

        <rect
          x="36"
          y="36"
          width="6"
          height="6"
          rx="1"
          fill="url(#qr-grad-1)"
        />
        <rect
          x="46"
          y="36"
          width="6"
          height="6"
          rx="1"
          fill="url(#qr-grad-1)"
        />
        <rect
          x="36"
          y="46"
          width="6"
          height="6"
          rx="1"
          fill="url(#qr-grad-1)"
        />
        <rect
          x="46"
          y="46"
          width="6"
          height="6"
          rx="1"
          fill="url(#qr-grad-1)"
        />

        <rect
          x="12"
          y="12"
          width="16"
          height="16"
          rx="3"
          stroke="#ffffff"
          strokeOpacity="0.4"
          strokeWidth="1"
        />
        <rect
          x="36"
          y="12"
          width="16"
          height="16"
          rx="3"
          stroke="#ffffff"
          strokeOpacity="0.4"
          strokeWidth="1"
        />
        <rect
          x="12"
          y="36"
          width="16"
          height="16"
          rx="3"
          stroke="#ffffff"
          strokeOpacity="0.4"
          strokeWidth="1"
        />
      </g>
    </svg>
  );
}

export function PremiumLockIcon({
  className,
  size = 24,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="lock-grad-1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
        <linearGradient id="lock-grad-2" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <filter id="lock-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow
            dx="0"
            dy="4"
            stdDeviation="6"
            floodColor="#d97706"
            floodOpacity="0.4"
          />
        </filter>
      </defs>
      <g filter="url(#lock-glow)">
        <rect
          x="16"
          y="28"
          width="32"
          height="24"
          rx="4"
          fill="url(#lock-grad-1)"
        />
        <path
          d="M22 28V18C22 12.4772 26.4772 8 32 8C37.5228 8 42 12.4772 42 18V28"
          stroke="url(#lock-grad-2)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <circle cx="32" cy="40" r="4" fill="#ffffff" />
        <path
          d="M32 44V48"
          stroke="#ffffff"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <rect
          x="16"
          y="28"
          width="32"
          height="24"
          rx="4"
          stroke="#ffffff"
          strokeOpacity="0.4"
          strokeWidth="1.5"
        />
      </g>
    </svg>
  );
}

export function PremiumFlaskIcon({
  className,
  size = 24,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="flask-grad-1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="100%" stopColor="#2563eb" />
        </linearGradient>
        <linearGradient id="flask-grad-2" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
        <filter id="flask-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow
            dx="0"
            dy="4"
            stdDeviation="6"
            floodColor="#2563eb"
            floodOpacity="0.4"
          />
        </filter>
      </defs>
      <g filter="url(#flask-glow)">
        <path
          d="M26 10H38V24L50 48C51.3333 50.6667 49.5 54 46.5 54H17.5C14.5 54 12.6667 50.6667 14 48L26 24V10Z"
          fill="url(#flask-grad-1)"
        />
        <path
          d="M22 10H42"
          stroke="url(#flask-grad-2)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M18 42H46"
          stroke="#ffffff"
          strokeOpacity="0.5"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="28" cy="48" r="2" fill="#ffffff" />
        <circle cx="36" cy="46" r="1.5" fill="#ffffff" />
        <circle cx="32" cy="38" r="2.5" fill="#ffffff" />
        <path
          d="M26 10H38V24L50 48C51.3333 50.6667 49.5 54 46.5 54H17.5C14.5 54 12.6667 50.6667 14 48L26 24V10Z"
          stroke="#ffffff"
          strokeOpacity="0.4"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export function PremiumScanLineIcon({
  className,
  size = 24,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="scan-grad-1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2dd4bf" />
          <stop offset="100%" stopColor="#0d9488" />
        </linearGradient>
        <filter id="scan-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow
            dx="0"
            dy="4"
            stdDeviation="6"
            floodColor="#0d9488"
            floodOpacity="0.4"
          />
        </filter>
      </defs>
      <g filter="url(#scan-glow)">
        <path
          d="M16 24V16H24"
          stroke="url(#scan-grad-1)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M40 16H48V24"
          stroke="url(#scan-grad-1)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M16 40V48H24"
          stroke="url(#scan-grad-1)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M40 48H48V40"
          stroke="url(#scan-grad-1)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12 32H52"
          stroke="#ffffff"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M16 24V16H24"
          stroke="#ffffff"
          strokeOpacity="0.4"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M40 16H48V24"
          stroke="#ffffff"
          strokeOpacity="0.4"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M16 40V48H24"
          stroke="#ffffff"
          strokeOpacity="0.4"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M40 48H48V40"
          stroke="#ffffff"
          strokeOpacity="0.4"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export function PremiumPackageIcon({
  className,
  size = 24,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="pkg-grad-1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
        <linearGradient id="pkg-grad-2" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
        <linearGradient id="pkg-grad-3" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#6ee7b7" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
        <filter id="pkg-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow
            dx="0"
            dy="4"
            stdDeviation="6"
            floodColor="#10b981"
            floodOpacity="0.4"
          />
        </filter>
      </defs>
      <g filter="url(#pkg-glow)">
        {/* Top Face */}
        <path d="M32 12L52 22L32 32L12 22L32 12Z" fill="url(#pkg-grad-3)" />
        {/* Left Face */}
        <path d="M12 22L32 32V52L12 42V22Z" fill="url(#pkg-grad-1)" />
        {/* Right Face */}
        <path d="M52 22L32 32V52L52 42V22Z" fill="url(#pkg-grad-2)" />
        {/* Highlights */}
        <path
          d="M32 12L12 22L32 32L52 22L32 12Z"
          stroke="#ffffff"
          strokeOpacity="0.5"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M32 32V52"
          stroke="#ffffff"
          strokeOpacity="0.3"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M12 22V42"
          stroke="#ffffff"
          strokeOpacity="0.2"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M52 22V42"
          stroke="#ffffff"
          strokeOpacity="0.2"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export function PremiumLeafIcon({
  className,
  size = 24,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="leaf-grad-1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fcd34d" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
        <linearGradient id="leaf-grad-2" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <filter id="leaf-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow
            dx="0"
            dy="4"
            stdDeviation="6"
            floodColor="#d97706"
            floodOpacity="0.4"
          />
        </filter>
      </defs>
      <g filter="url(#leaf-glow)">
        <path
          d="M32 12C32 12 52 12 52 32C52 42 42 52 32 52C22 52 12 42 12 32C12 12 32 12 32 12Z"
          fill="url(#leaf-grad-1)"
        />
        <path
          d="M32 12C32 12 52 12 52 32C52 42 42 52 32 52V12Z"
          fill="url(#leaf-grad-2)"
        />
        <path
          d="M32 52C32 52 32 32 42 22"
          stroke="#ffffff"
          strokeOpacity="0.4"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M32 52V12"
          stroke="#ffffff"
          strokeOpacity="0.5"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export function PremiumShieldIcon({
  className,
  size = 24,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="shield-grad-1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="100%" stopColor="#2563eb" />
        </linearGradient>
        <linearGradient id="shield-grad-2" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
        <filter id="shield-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow
            dx="0"
            dy="4"
            stdDeviation="6"
            floodColor="#2563eb"
            floodOpacity="0.4"
          />
        </filter>
      </defs>
      <g filter="url(#shield-glow)">
        <path
          d="M32 10L14 18V32C14 44 21 52 32 56C43 52 50 44 50 32V18L32 10Z"
          fill="url(#shield-grad-1)"
        />
        <path
          d="M32 10L50 18V32C50 44 43 52 32 56V10Z"
          fill="url(#shield-grad-2)"
        />
        <path
          d="M24 34L29 39L40 26"
          stroke="#ffffff"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M32 10L14 18V32C14 44 21 52 32 56C43 52 50 44 50 32V18L32 10Z"
          stroke="#ffffff"
          strokeOpacity="0.3"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export function PremiumChartIcon({
  className,
  size = 24,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="chart-grad-1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#c084fc" />
          <stop offset="100%" stopColor="#9333ea" />
        </linearGradient>
        <linearGradient id="chart-grad-2" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#7e22ce" />
        </linearGradient>
        <filter id="chart-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow
            dx="0"
            dy="4"
            stdDeviation="6"
            floodColor="#9333ea"
            floodOpacity="0.4"
          />
        </filter>
      </defs>
      <g filter="url(#chart-glow)">
        <rect
          x="14"
          y="34"
          width="8"
          height="18"
          rx="2"
          fill="url(#chart-grad-2)"
        />
        <rect
          x="28"
          y="22"
          width="8"
          height="30"
          rx="2"
          fill="url(#chart-grad-1)"
        />
        <rect
          x="42"
          y="12"
          width="8"
          height="40"
          rx="2"
          fill="url(#chart-grad-2)"
        />
        <path
          d="M10 38L28 26L42 16L54 10"
          stroke="#ffffff"
          strokeOpacity="0.8"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="28" cy="26" r="3" fill="#ffffff" />
        <circle cx="42" cy="16" r="3" fill="#ffffff" />
      </g>
    </svg>
  );
}

export function PremiumWeatherIcon({
  className,
  size = 24,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="sun-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
        <linearGradient id="cloud-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#bfdbfe" />
        </linearGradient>
        <filter id="weather-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow
            dx="0"
            dy="4"
            stdDeviation="6"
            floodColor="#3b82f6"
            floodOpacity="0.3"
          />
        </filter>
      </defs>
      <g filter="url(#weather-glow)">
        <circle cx="26" cy="26" r="12" fill="url(#sun-grad)" />
        <path
          d="M46 44H22C16.477 44 12 39.523 12 34C12 28.477 16.477 24 22 24C22.844 24 23.663 24.106 24.446 24.303C26.314 19.535 30.88 16 36 16C42.627 16 48 21.373 48 28C48 28.35 47.985 28.696 47.956 29.038C51.406 29.882 54 33.02 54 36.8C54 40.776 50.418 44 46 44Z"
          fill="url(#cloud-grad)"
        />
        <path
          d="M46 44H22C16.477 44 12 39.523 12 34C12 28.477 16.477 24 22 24C22.844 24 23.663 24.106 24.446 24.303C26.314 19.535 30.88 16 36 16C42.627 16 48 21.373 48 28C48 28.35 47.985 28.696 47.956 29.038C51.406 29.882 54 33.02 54 36.8C54 40.776 50.418 44 46 44Z"
          stroke="#ffffff"
          strokeOpacity="0.6"
          strokeWidth="1.5"
        />
      </g>
    </svg>
  );
}

export function PremiumSproutIcon({
  className,
  size = 24,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="sprout-grad-1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6ee7b7" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
        <linearGradient id="sprout-grad-2" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
        <filter id="sprout-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow
            dx="0"
            dy="4"
            stdDeviation="6"
            floodColor="#059669"
            floodOpacity="0.4"
          />
        </filter>
      </defs>
      <g filter="url(#sprout-glow)">
        <path
          d="M32 52V32C32 32 20 32 20 20C20 20 32 20 32 32"
          fill="url(#sprout-grad-1)"
        />
        <path
          d="M32 52V26C32 26 46 26 46 14C46 14 32 14 32 26"
          fill="url(#sprout-grad-2)"
        />
        <path
          d="M32 52V32C32 32 20 32 20 20C20 20 32 20 32 32Z"
          stroke="#ffffff"
          strokeOpacity="0.4"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M32 52V26C32 26 46 26 46 14C46 14 32 14 32 26Z"
          stroke="#ffffff"
          strokeOpacity="0.5"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M16 52H48"
          stroke="url(#sprout-grad-2)"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
