import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

interface QrScannerModalProps {
  onClose: () => void;
  onScan: (decodedText: string) => void;
}

export const QrScannerModal: React.FC<QrScannerModalProps> = ({ onClose, onScan }) => {
  const [cameraError, setCameraError] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const handledRef = useRef(false);

  useEffect(() => {
    const elementId = 'admin-qr-reader';
    const html5Qr = new Html5Qrcode(elementId);
    scannerRef.current = html5Qr;

    html5Qr
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          if (handledRef.current) return;
          handledRef.current = true;
          html5Qr
            .stop()
            .catch(() => {})
            .finally(() => {
              onScan(decodedText.trim());
            });
        },
        () => {
          // ignore per-frame decode misses
        }
      )
      .catch((err) => {
        setCameraError(
          typeof err === 'string'
            ? err
            : 'Camera access unavailable. Allow camera permissions or type the order code manually.'
        );
      });

    return () => {
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, [onScan]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-scanner-title"
      className="fixed inset-0 z-50 bg-charcoal/65 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-sm rounded-xl bg-light-surface-container-lowest text-light-on-surface p-gutter-lg shadow-xl border border-light-outline-variant/40 flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 id="qr-scanner-title" className="font-headline text-headline-md text-light-on-surface">
            Scan Customer Order QR
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close scanner"
            className="w-9 h-9 rounded-full bg-light-surface-container flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-title-md">close</span>
          </button>
        </div>

        <p className="font-body text-body-sm text-light-on-surface-variant">
          Point the camera at the customer&apos;s order QR code (e.g. AB123Z) to verify &amp; confirm.
        </p>

        <div
          id="admin-qr-reader"
          className="w-full min-h-[240px] rounded-lg overflow-hidden bg-charcoal/10"
        />

        {cameraError && (
          <div className="rounded-lg bg-light-error-container text-light-on-error-container p-3 text-body-sm">
            {cameraError}
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-full border border-light-outline-variant font-body text-label-lg"
        >
          Close
        </button>
      </div>
    </div>
  );
};
