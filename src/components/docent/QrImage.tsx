import { useEffect, useState } from "react";
import QRCode from "qrcode";

export function QrImage({ path, size = 200, alt }: { path: string; size?: number; alt: string }) {
  const [src, setSrc] = useState<string>();
  useEffect(() => {
    QRCode.toDataURL(window.location.origin + path, { width: size * 2, margin: 1, color: { dark: "#1E2B28", light: "#FFFFFF" } }).then(setSrc);
  }, [path, size]);
  return src ? <img src={src} width={size} height={size} alt={alt} /> : <div style={{ width: size, height: size }} className="bg-muted" />;
}
