import { QRCodeSVG } from "qrcode.react";

/** Plain address, no URI scheme: every wallet's scanner reads a bare address. White ground and a quiet margin because scanners fail on dark backgrounds. Level H (30% recoverable) is what lets the logo cover the centre. */
export function AddressQr({ value, label }: { value: string; label: string }) {
  return (
    <div className="w-fit rounded-2xl bg-white p-3" data-testid="deposit-qr">
      <QRCodeSVG value={value} size={176} level="H" marginSize={0} imageSettings={{ src: "/brand/icon.svg", width: 40, height: 40, excavate: true }} role="img" aria-label={label} />
    </div>
  );
}
