"use client";

import { useEffect, useRef } from "react";
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";

type Props = {
  onDetected: (text: string) => void;
};

export function QrScanner({ onDetected }: Props) {
  const elementId = "ecodrop-qr-reader";
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const handled = useRef(false);

  useEffect(() => {
    let active = true;
    const scanner = new Html5Qrcode(elementId, {
      formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
      verbose: false,
    });
    scannerRef.current = scanner;

    scanner
      .start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 240, height: 240 },
          aspectRatio: 1.0,
        },
        (text) => {
          if (handled.current || !active) return;
          handled.current = true;
          onDetected(text);
        },
        () => {
          /* swallow per-frame errors */
        },
      )
      .catch(() => {
        // Câmera não disponível ou usuário negou permissão
      });

    return () => {
      active = false;
      const inst = scannerRef.current;
      if (inst) {
        inst
          .stop()
          .then(() => inst.clear())
          .catch(() => {
            /* ignore */
          });
        scannerRef.current = null;
      }
    };
  }, [onDetected]);

  return (
    <div className="relative w-full">
      <div
        id={elementId}
        className="w-full overflow-hidden"
        style={{ aspectRatio: "1 / 1" }}
      />
      {/* Frame overlay (cantos verdes estilo iOS) */}
      <div className="pointer-events-none absolute inset-6 rounded-2xl">
        <Corner pos="tl" />
        <Corner pos="tr" />
        <Corner pos="bl" />
        <Corner pos="br" />
      </div>
    </div>
  );
}

function Corner({ pos }: { pos: "tl" | "tr" | "bl" | "br" }) {
  const base = "absolute h-8 w-8 border-primary";
  const map = {
    tl: "top-0 left-0 border-l-4 border-t-4 rounded-tl-xl",
    tr: "top-0 right-0 border-r-4 border-t-4 rounded-tr-xl",
    bl: "bottom-0 left-0 border-l-4 border-b-4 rounded-bl-xl",
    br: "bottom-0 right-0 border-r-4 border-b-4 rounded-br-xl",
  };
  return <div className={`${base} ${map[pos]}`} />;
}
