import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { X, Camera, Upload, RefreshCw, QrCode, CheckCircle2, AlertCircle } from 'lucide-react';

const SUPPORTED_FORMATS = [
  Html5QrcodeSupportedFormats.QR_CODE,
  Html5QrcodeSupportedFormats.CODE_128,
  Html5QrcodeSupportedFormats.CODE_39,
  Html5QrcodeSupportedFormats.EAN_13,
  Html5QrcodeSupportedFormats.EAN_8,
  Html5QrcodeSupportedFormats.UPC_A,
  Html5QrcodeSupportedFormats.UPC_E,
  Html5QrcodeSupportedFormats.ITF,
  Html5QrcodeSupportedFormats.CODABAR
];

/**
 * Reusable Camera & Image QR / Barcode Scanner Modal powered by html5-qrcode.
 * Supports continuous scanning for rapid billing or single-shot scanning for item code/search.
 */
export default function CameraScannerModal({
  isOpen,
  onClose,
  onScan,
  title = 'Scan QR Code / Barcode',
  continuous = false
}) {
  const scannerIdRef = useRef(`qr-reader-${Math.random().toString(36).slice(2, 9)}`);
  const html5QrRef = useRef(null);
  const fileInputRef = useRef(null);
  const lastScanRef = useRef({ code: '', time: 0 });
  const isStoppingRef = useRef(false);

  const [cameras, setCameras] = useState([]);
  const [selectedCameraId, setSelectedCameraId] = useState('');
  const [statusMsg, setStatusMsg] = useState('Starting camera...');
  const [errorMsg, setErrorMsg] = useState('');
  const [lastScanned, setLastScanned] = useState('');
  const [isScanning, setIsScanning] = useState(false);

  const stopScanner = async () => {
    if (isStoppingRef.current || !html5QrRef.current) return;
    isStoppingRef.current = true;
    try {
      const state = html5QrRef.current.getState?.();
      if (state === 2 || state === 3) {
        await html5QrRef.current.stop();
      }
      await html5QrRef.current.clear();
    } catch (e) {
      // Ignore cleanup errors if already stopped
    } finally {
      html5QrRef.current = null;
      isStoppingRef.current = false;
      setIsScanning(false);
    }
  };

  const handleDecoded = (decodedText) => {
    const clean = (decodedText || '').trim();
    if (!clean) return;

    const now = Date.now();
    if (
      lastScanRef.current.code === clean &&
      now - lastScanRef.current.time < 1500
    ) {
      return;
    }
    lastScanRef.current = { code: clean, time: now };
    setLastScanned(clean);
    onScan(clean);

    if (!continuous) {
      stopScanner().then(() => onClose());
    }
  };

  const startScanner = async (cameraIdOrConfig) => {
    await stopScanner();
    setErrorMsg('');
    setStatusMsg('Starting camera...');

    try {
      const instance = new Html5Qrcode(scannerIdRef.current, {
        formatsToSupport: SUPPORTED_FORMATS,
        verbose: false
      });
      html5QrRef.current = instance;

      const config = {
        fps: 10,
        qrbox: { width: 250, height: 180 },
        aspectRatio: 1.333
      };

      const target = cameraIdOrConfig || { facingMode: 'environment' };
      await instance.start(
        target,
        config,
        (decodedText) => handleDecoded(decodedText),
        () => {}
      );
      setIsScanning(true);
      setStatusMsg('Camera active — point at QR Code or Barcode');
    } catch (err) {
      const msg = err?.message || String(err);
      setIsScanning(false);
      setStatusMsg('');
      if (msg.toLowerCase().includes('permission') || msg.toLowerCase().includes('notallowed')) {
        setErrorMsg('Camera permission denied. Browser me camera allow karein ya neeche "Scan from Photo" use karein.');
      } else if (msg.toLowerCase().includes('notfound') || msg.toLowerCase().includes('requested device not found')) {
        setErrorMsg('Koi camera nahi mila. Neeche "Scan from Photo" button se image upload karke scan karein.');
      } else {
        setErrorMsg(`Camera start nahi ho paya (${msg}). Neeche "Scan from Photo" try karein.`);
      }
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;
    (async () => {
      try {
        const devs = await Html5Qrcode.getCameras();
        if (cancelled) return;
        setCameras(devs || []);
        if (devs && devs.length > 0) {
          const backCam = devs.find(d => /back|rear|environment/i.test(d.label));
          const initialId = (backCam || devs[0]).id;
          setSelectedCameraId(initialId);
          await startScanner(initialId);
        } else {
          await startScanner({ facingMode: 'environment' });
        }
      } catch (e) {
        if (!cancelled) {
          await startScanner({ facingMode: 'environment' });
        }
      }
    })();

    return () => {
      cancelled = true;
      stopScanner();
    };
  }, [isOpen]);

  const handleSwitchCamera = async (newCamId) => {
    setSelectedCameraId(newCamId);
    await startScanner(newCamId);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    try {
      await stopScanner();
      const tempInstance = new Html5Qrcode(scannerIdRef.current, {
        formatsToSupport: SUPPORTED_FORMATS,
        verbose: false
      });
      const result = await tempInstance.scanFile(file, false);
      tempInstance.clear();
      handleDecoded(result);
    } catch (err) {
      setErrorMsg('Is photo me koi valid QR Code ya Barcode nahi mila. Saaf photo try karein.');
      if (selectedCameraId) {
        startScanner(selectedCameraId);
      }
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-indigo-600 to-blue-600 text-white flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
              <QrCode className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-bold">{title}</h3>
              <p className="text-[11px] text-blue-100">
                {continuous ? 'Continuous scan ON — ek ke baad ek items scan karein' : 'QR Code ya Barcode camera ke saamne rakhein'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              stopScanner().then(() => onClose());
            }}
            className="p-1.5 text-white/80 hover:text-white hover:bg-white/15 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-3">
          {/* Camera Selector if multiple cameras */}
          {cameras.length > 1 && (
            <div className="flex items-center space-x-2 text-xs">
              <Camera className="w-4 h-4 text-slate-500 shrink-0" />
              <select
                value={selectedCameraId}
                onChange={(e) => handleSwitchCamera(e.target.value)}
                className="flex-1 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs bg-white font-medium"
              >
                {cameras.map((cam, idx) => (
                  <option key={cam.id} value={cam.id}>
                    {cam.label || `Camera ${idx + 1}`}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Scanner Viewport */}
          <div className="relative rounded-xl overflow-hidden bg-slate-950 border border-slate-800 min-h-[260px] flex items-center justify-center">
            <div id={scannerIdRef.current} className="w-full" />
            {!isScanning && !errorMsg && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-300 text-xs space-y-2 p-4 text-center">
                <RefreshCw className="w-6 h-6 animate-spin text-blue-400" />
                <span>{statusMsg || 'Initializing camera...'}</span>
              </div>
            )}
          </div>

          {/* Feedback */}
          {lastScanned && (
            <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="truncate">Scanned: <span className="font-mono font-bold">{lastScanned}</span></span>
            </div>
          )}

          {errorMsg && (
            <div className="p-2.5 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-xs font-medium flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {isScanning && statusMsg && (
            <p className="text-[11px] text-center text-slate-500 font-medium">{statusMsg}</p>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between gap-2 pt-1">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 transition cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Scan from Photo / Gallery</span>
            </button>

            <button
              type="button"
              onClick={() => {
                stopScanner().then(() => onClose());
              }}
              className="py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition cursor-pointer"
            >
              {continuous ? 'Done' : 'Close'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
