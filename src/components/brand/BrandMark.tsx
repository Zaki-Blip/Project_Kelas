type BrandMarkProps = {
  size?: number;
  className?: string;
  /** Set when the surrounding link already describes the brand. */
  decorative?: boolean;
  title?: string;
};

/**
 * Single source of truth for the class badge. The "K" mark was replaced by the
 * class name: "XII" on top, "RPL 1" underneath, in the Soft Neobrutalism style.
 * Colors come from the theme CSS variables; raster icons are generated from the
 * standalone SVG in `src/app/icon.svg`.
 */
export function BrandMark({
  size = 40,
  className,
  decorative = false,
  title = "XII RPL 1",
}: BrandMarkProps) {
  const showShadow = size >= 40;
  const ink = "var(--color-ink, #111111)";
  const border = "var(--color-border, #111111)";
  const yellow = "var(--color-yellow, #ffd83d)";
  const headingFont = "var(--font-heading, 'Segoe UI', Arial, sans-serif)";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      role={decorative ? undefined : "img"}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : title}
      focusable="false"
    >
      {showShadow ? (
        <rect
          x="6"
          y="6"
          width="56"
          height="56"
          rx="12"
          style={{ fill: border }}
        />
      ) : null}
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="12"
        style={{ fill: yellow, stroke: border }}
        strokeWidth="4"
      />
      <text
        x="32"
        y="32"
        textAnchor="middle"
        fontSize="21"
        fontWeight="900"
        letterSpacing="-0.5"
        style={{ fill: ink, fontFamily: headingFont }}
      >
        XII
      </text>
      <text
        x="32"
        y="49"
        textAnchor="middle"
        fontSize="12"
        fontWeight="900"
        letterSpacing="0.2"
        style={{ fill: ink, fontFamily: headingFont }}
      >
        RPL 1
      </text>
    </svg>
  );
}
