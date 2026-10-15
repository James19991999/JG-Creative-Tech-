import qrcode from "qrcode-generator";

/**
 * Scannable QR code rendered as inline SVG (no image request, crisp at any
 * size, no third-party service ever sees the URL). Generated on the server at
 * render time with a tiny dependency-free encoder.
 *
 * Scanner-friendliness rules followed here: dark modules on a pure white tile,
 * a 4-module quiet zone, error-correction level M, and never recoloured to a
 * low-contrast brand tint - phones need hard contrast more than they need style.
 */
const QUIET_ZONE = 4;

type Props = {
  url: string;
  label: string;
  className?: string;
};

export function FooterQrCode({ url, label, className = "" }: Props) {
  const qr = qrcode(0, "M"); // type 0 = pick the smallest version that fits
  qr.addData(url);
  qr.make();

  const count = qr.getModuleCount();
  const size = count + QUIET_ZONE * 2;

  // One <path> with a rect per dark module keeps the DOM tiny.
  let d = "";
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (qr.isDark(row, col)) {
        d += `M${col + QUIET_ZONE} ${row + QUIET_ZONE}h1v1h-1z`;
      }
    }
  }

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${size} ${size}`}
      shapeRendering="crispEdges"
      className={className}
    >
      <rect width={size} height={size} fill="#ffffff" />
      <path d={d} fill="#0b1b4d" />
    </svg>
  );
}
