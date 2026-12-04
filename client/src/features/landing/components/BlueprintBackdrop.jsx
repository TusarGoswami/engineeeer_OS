/**
 * Dual-theme architectural SVG grid, connected nodes, subtle particles, and slow
 * traveling signal paths across every landing scene.
 */
export const BlueprintBackdrop = ({ variant = 'hero' }) => {
  const glowClass =
    variant === 'closing'
      ? 'eos-ambient-glow-center'
      : variant === 'shift'
        ? 'eos-ambient-glow-shift'
        : 'eos-ambient-glow-top';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Subtle Blueprint Grid + Ambient Atmospheric Wash */}
      <div className="eos-blueprint-grid absolute inset-0" />
      <div className={`eos-ambient-glow absolute inset-0 ${glowClass}`} />

      {/* Precision SVG Architectural Signal Paths, Crosshairs & Nodes */}
      <svg
        className="eos-blueprint-svg absolute inset-0 w-full h-full"
        viewBox="0 0 1440 720"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        {/* Static architectural drafting rails */}
        <path
          d="M0 164H520L572 216H1440"
          stroke="var(--eos-rail-stroke)"
          strokeWidth="1.1"
        />
        <path
          d="M0 540H960L1012 488H1440"
          stroke="var(--eos-rail-stroke)"
          strokeWidth="1.1"
        />
        <path
          d="M210 0V720M1230 0V720"
          stroke="var(--eos-rail-dash)"
          strokeWidth="1"
          strokeDasharray="4 8"
        />

        {/* Animated brand-orange light trails */}
        <path
          d="M0 164H520L572 216H1440"
          className="eos-signal-path"
          stroke="var(--eos-signal-stroke)"
          strokeWidth="1.45"
          strokeLinecap="round"
        />
        <path
          d="M1440 488H1012L960 540H0"
          className="eos-signal-path eos-signal-path-alt"
          stroke="var(--eos-signal-stroke-alt)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />

        {/* Light-theme architectural drafting crosshairs (+) */}
        <g stroke="var(--eos-crosshair-stroke)" strokeWidth="1.1">
          <path d="M210 154V174M200 164H220" />
          <path d="M572 206V226M562 216H582" />
          <path d="M1230 206V226M1220 216H1240" />
          <path d="M960 530V550M950 540H970" />
        </g>

        {/* Connected intersection nodes + crisp light-mode perimeter halos */}
        <g>
          <circle cx="210" cy="164" r="6" fill="var(--eos-node-halo)" />
          <circle cx="210" cy="164" r="2.8" fill="var(--eos-node-fill)" />

          <circle cx="572" cy="216" r="6.5" fill="var(--eos-node-halo)" />
          <circle cx="572" cy="216" r="3.1" fill="var(--eos-node-fill)" />

          <circle cx="1230" cy="216" r="5.5" fill="var(--eos-node-halo)" />
          <circle cx="1230" cy="216" r="2.8" fill="var(--eos-node-fill)" />

          <circle cx="960" cy="540" r="6.5" fill="var(--eos-node-halo)" />
          <circle cx="960" cy="540" r="3" fill="var(--eos-node-fill)" />

          <circle cx="1012" cy="488" r="2.6" fill="var(--eos-node-fill)" />
        </g>

        {/* Subtle geometric coordinate particles (illuminated blueprint accents) */}
        <g>
          <circle
            cx="384"
            cy="112"
            r="2"
            className="eos-particle-node"
            fill="var(--eos-particle-fill)"
          />
          <circle
            cx="816"
            cy="272"
            r="1.8"
            className="eos-particle-node-delayed"
            fill="var(--eos-particle-soft)"
          />
          <circle
            cx="1140"
            cy="134"
            r="2.1"
            className="eos-particle-node"
            fill="var(--eos-particle-fill)"
          />
          <circle
            cx="492"
            cy="462"
            r="1.9"
            className="eos-particle-node-delayed"
            fill="var(--eos-particle-soft)"
          />
          <circle
            cx="1320"
            cy="584"
            r="2"
            className="eos-particle-node"
            fill="var(--eos-particle-fill)"
          />
        </g>
      </svg>
    </div>
  );
};
