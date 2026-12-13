/**
 * The outline of the limestone hills around the Lamphayaklang valley.
 * Used as the bottom edge of the hero photo and the top edge of the footer:
 * the site's one recurring visual device.
 */
const RIDGE =
  "M0 100 L0 64 C60 60 110 52 160 54 C200 56 215 30 240 22 C262 15 280 20 292 40 C305 60 340 62 390 58 C440 54 470 44 520 46 C560 48 585 24 612 12 C636 2 660 6 676 26 C692 46 720 58 770 60 C830 62 880 50 930 52 C975 54 1000 36 1030 30 C1060 24 1080 34 1100 48 C1120 62 1170 66 1230 62 C1290 58 1320 40 1350 38 C1380 36 1405 50 1440 56 L1440 100 Z";

export function Ridge({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1440 100"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
      className={`block w-full fill-current ${className}`}
    >
      <path d={RIDGE} />
    </svg>
  );
}
