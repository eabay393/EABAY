import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  QrCode, Camera, Upload, CheckCircle2, AlertCircle, RefreshCw, 
  Package, Sparkles, X, Plus, Search, Check, Zap, ArrowRight,
  Maximize2, Eye, ShieldCheck, Flame, Tag, Layers, ExternalLink
} from 'lucide-react';
import jsQR from 'jsqr';
import { useAppStore } from '../../store/useAppStore';
import { db } from '../../lib/firebase';
import { doc, setDoc, updateDoc } from '../../lib/firebase';
import { MenuItem, Product } from '../../types';

export interface ScannedInventoryData {
  rawCode: string;
  sku: string;
  name?: string;
  category?: string;
  price?: number;
  stockQuantity?: number;
  batchNumber?: string;
  scannedAt: number;
}

interface InventoryQRScannerProps {
  onItemLinked?: (item: MenuItem | Partial<Product>) => void;
  onClose?: () => void;
  className?: string;
}

export const InventoryQRScanner: React.FC<InventoryQRScannerProps> = ({
  onItemLinked,
  onClose,
  className = '',
}) => {
  const { user, restaurants, menuItems, addMenuItem, updateMenuItem } = useAppStore();

  // Find partner's restaurant or fallback to primary
  const currentRestaurant = restaurants.find(r => r.ownerId === user?.uid) || restaurants[0];
  const restaurantId = currentRestaurant?.id || 'rest-1';
  const currencySymbol = currentRestaurant?.countryCode === 'ET' ? 'ETB ' : 'R ';

  // State
  const [activeTab, setActiveTab] = useState<'camera' | 'upload' | 'manual' | 'presets'>('camera');
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string>('');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [torchOn, setTorchOn] = useState<boolean>(false);

  // Scan & Link state
  const [scannedData, setScannedData] = useState<ScannedInventoryData | null>(null);
  const [selectedExistingId, setSelectedExistingId] = useState<string>('');
  const [linkingMode, setLinkingMode] = useState<'link_existing' | 'create_new'>('create_new');
  const [isLinking, setIsLinking] = useState<boolean>(false);
  const [successNotice, setSuccessNotice] = useState<string>('');
  const [manualCodeInput, setManualCodeInput] = useState<string>('');

  // New Item State for Create Mode
  const [newItemName, setNewItemName] = useState<string>('');
  const [newItemPrice, setNewItemPrice] = useState<number>(120);
  const [newItemCategory, setNewItemCategory] = useState<string>('Inventory Stock');
  const [newItemStock, setNewItemStock] = useState<number>(50);
  const [newItemDesc, setNewItemDesc] = useState<string>('');

  // Refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Demo Presets for 1-Tap Instant Testing
  const samplePresets: ScannedInventoryData[] = [
    {
      rawCode: 'EABAY-INV:{"sku":"ETH-YIRG-500","name":"Yirgacheffe Organic Coffee 500g","price":240,"stock":65,"category":"Buna & Coffee"}',
      sku: 'ETH-YIRG-500',
      name: 'Yirgacheffe Organic Whole Bean Coffee (500g)',
      category: 'Buna & Coffee',
      price: 240,
      stockQuantity: 65,
      batchNumber: 'ET-2026-B08',
      scannedAt: Date.now()
    },
    {
      rawCode: 'EABAY-INV:{"sku":"ETH-SPICE-1KG","name":"Addis Berbere Heritage Blend 1kg","price":180,"stock":90,"category":"Spices & Seasoning"}',
      sku: 'ETH-SPICE-1KG',
      name: 'Addis Berbere Heritage Blend (1kg)',
      category: 'Spices & Seasoning',
      price: 180,
      stockQuantity: 90,
      batchNumber: 'ET-BERB-44',
      scannedAt: Date.now()
    },
    {
      rawCode: 'EABAY-INV:{"sku":"ZA-BRAAI-750","name":"Mzansi Hickory Smoke Basting 750ml","price":85,"stock":40,"category":"Sauces & Braai"}',
      sku: 'ZA-BRAAI-750',
      name: 'Mzansi Hickory Smoke Basting Sauce (750ml)',
      category: 'Sauces & Braai',
      price: 85,
      stockQuantity: 40,
      batchNumber: 'ZA-SAUCE-19',
      scannedAt: Date.now()
    },
    {
      rawCode: 'EABAY-INV:{"sku":"ZA-ROOI-80","name":"Cederberg Organic Rooibos 80 Bags","price":65,"stock":115,"category":"Beverages & Teas"}',
      sku: 'ZA-ROOI-80',
      name: 'Cederberg Organic Rooibos (80 Bags)',
      category: 'Beverages & Teas',
      price: 65,
      stockQuantity: 115,
      batchNumber: 'ZA-TEA-07',
      scannedAt: Date.now()
    }
  ];

  // Sound feedback on successful barcode scan
  const playBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, audioCtx.currentTime); // A5 note
      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.15);
    } catch {
      // Audio not permitted or supported
    }
  };

  // Parse raw barcode / QR content
  const parseCodePayload = (content: string): ScannedInventoryData => {
    let cleanCode = content.trim();
    let sku = cleanCode;
    let name = '';
    let category = 'Inventory Stock';
    let price: number | undefined;
    let stockQuantity: number | undefined;
    let batchNumber = '';

    // Check if JSON payload (e.g. EABAY-INV:{...})
    if (cleanCode.includes('{') && cleanCode.includes('}')) {
      try {
        const jsonStr = cleanCode.substring(cleanCode.indexOf('{'), cleanCode.lastIndexOf('}') + 1);
        const parsed = JSON.parse(jsonStr);
        if (parsed.sku) sku = parsed.sku;
        if (parsed.name) name = parsed.name;
        if (parsed.category) category = parsed.category;
        if (parsed.price) price = Number(parsed.price);
        if (parsed.stock) stockQuantity = Number(parsed.stock);
        if (parsed.batch) batchNumber = parsed.batch;
      } catch (err) {
        console.warn('Could not parse JSON inside QR code:', err);
      }
    } else if (cleanCode.startsWith('http')) {
      // URL format (e.g. https://eabay.com/p/ETH-1029)
      const parts = cleanCode.split('/');
      sku = parts[parts.length - 1] || cleanCode;
      name = `Scanned Item (${sku})`;
    } else {
      // Standard Barcode / SKU string
      name = `Inventory Product (${sku})`;
    }

    return {
      rawCode: cleanCode,
      sku,
      name,
      category,
      price,
      stockQuantity,
      batchNumber,
      scannedAt: Date.now()
    };
  };

  const handleDetectedCode = (code: string) => {
    playBeep();
    const data = parseCodePayload(code);
    setScannedData(data);
    setNewItemName(data.name || `Inventory Item ${data.sku}`);
    if (data.price) setNewItemPrice(data.price);
    if (data.category) setNewItemCategory(data.category);
    if (data.stockQuantity) setNewItemStock(data.stockQuantity);
    setNewItemDesc(`Linked via physical QR / Barcode: ${data.sku}. Auto-tracked in EABAY merchant inventory.`);
    stopCamera();
  };

  // Camera video frame scan loop
  const tick = useCallback(() => {
    if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
      const canvas = canvasRef.current;
      if (canvas) {
        const video = videoRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          
          // Run jsQR
          const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'dontInvert',
          });

          if (code && code.data) {
            handleDetectedCode(code.data);
            return; // stop scanning loop on hit
          }
        }
      }
    }
    animFrameRef.current = requestAnimationFrame(tick);
  }, []);

  // Start Camera
  const startCamera = async () => {
    setCameraError('');
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true');
        await videoRef.current.play();
        setCameraActive(true);
        animFrameRef.current = requestAnimationFrame(tick);
      }
    } catch (err: any) {
      console.warn('Camera access error:', err);
      setCameraError(
        'Unable to access camera. Please allow camera permissions in your browser or use the file upload / preset options below.'
      );
      setCameraActive(false);
    }
  };

  // Stop Camera
  const stopCamera = () => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setTorchOn(false);
  };

  // Toggle Torch/Flashlight if available
  const toggleTorch = async () => {
    if (!streamRef.current) return;
    const track = streamRef.current.getVideoTracks()[0];
    if (track && (track.getCapabilities as any)?.()?.torch) {
      try {
        await (track as any).applyConstraints({
          advanced: [{ torch: !torchOn }]
        });
        setTorchOn(!torchOn);
      } catch (err) {
        console.warn('Torch not supported', err);
      }
    }
  };

  // Flip Camera
  const flipCamera = () => {
    setFacingMode(prev => prev === 'environment' ? 'user' : 'environment');
  };

  useEffect(() => {
    if (activeTab === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [activeTab, facingMode]);

  // Handle Image File Upload for QR Code Scanning
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imgData.data, imgData.width, imgData.height);
          if (code && code.data) {
            handleDetectedCode(code.data);
          } else {
            alert('No clear QR code or barcode detected in the uploaded image. Please try a clearer picture.');
          }
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Confirm Linking to Storefront
  const handleConfirmLink = async () => {
    if (!scannedData) return;
    setIsLinking(true);

    try {
      if (linkingMode === 'link_existing' && selectedExistingId) {
        // Link to existing item
        const existing = menuItems.find(m => m.id === selectedExistingId);
        if (existing) {
          const updatedItem: Partial<MenuItem> = {
            sku: scannedData.sku,
            qrCode: scannedData.rawCode,
            barcode: scannedData.sku,
            isInventoryLinked: true,
            stockQuantity: Number(newItemStock) || (existing.stockQuantity ?? 50),
            lastScannedAt: Date.now()
          };

          updateMenuItem(existing.id, updatedItem);

          // Update Firestore
          try {
            await setDoc(doc(db, 'menuItems', existing.id), updatedItem, { merge: true });
          } catch (dbErr) {
            console.warn('Firestore menu item sync:', dbErr);
          }

          setSuccessNotice(`Successfully linked SKU "${scannedData.sku}" to existing item "${existing.name}".`);
          onItemLinked?.({ ...existing, ...updatedItem });
        }
      } else {
        // Create new item with physical inventory binding
        const newItemId = `item-qr-${Date.now()}`;
        const newLinkedItem: MenuItem = {
          id: newItemId,
          restaurantId,
          name: newItemName.trim() || `Inventory Item (${scannedData.sku})`,
          price: Number(newItemPrice) || 120,
          description: newItemDesc || `Physical inventory item linked via barcode ${scannedData.sku}.`,
          category: newItemCategory || 'Inventory Stock',
          isAvailable: true,
          sku: scannedData.sku,
          qrCode: scannedData.rawCode,
          barcode: scannedData.sku,
          isInventoryLinked: true,
          stockQuantity: Number(newItemStock) || 50,
          lastScannedAt: Date.now(),
          imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
          prepTimeMinutes: 15
        };

        addMenuItem(newLinkedItem);

        // Save to Firestore
        try {
          await setDoc(doc(db, 'menuItems', newItemId), newLinkedItem, { merge: true });
        } catch (dbErr) {
          console.warn('Firestore new item sync:', dbErr);
        }

        setSuccessNotice(`Successfully created and published "${newLinkedItem.name}" to storefront inventory!`);
        onItemLinked?.(newLinkedItem);
      }

      // Reset after brief delay
      setTimeout(() => {
        setScannedData(null);
        setSuccessNotice('');
      }, 3500);

    } catch (err: any) {
      console.error('Error linking inventory:', err);
      alert('Failed to link item: ' + (err.message || 'Unknown error'));
    } finally {
      setIsLinking(false);
    }
  };

  const currentStoreItems = menuItems.filter(m => m.restaurantId === restaurantId);

  return (
    <div className={`bg-white rounded-3xl border border-slate-200 shadow-md overflow-hidden ${className}`}>
      
      {/* Top Header Bar */}
      <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
            <QrCode className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-black text-base tracking-tight">Merchant Inventory QR Scanner</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500 text-slate-950">
                Live Linking
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              Scan physical barcodes or QR labels to link warehouse stock to your EABAY storefront
            </p>
          </div>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Mode Navigation Tabs */}
      <div className="bg-slate-100 p-1.5 flex items-center gap-1 border-b border-slate-200 text-xs font-bold">
        <button
          onClick={() => {
            setScannedData(null);
            setActiveTab('camera');
          }}
          className={`flex-1 py-2 px-3 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'camera' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Camera className="w-4 h-4 text-emerald-600" />
          <span>Live Camera</span>
        </button>

        <button
          onClick={() => {
            setScannedData(null);
            setActiveTab('upload');
          }}
          className={`flex-1 py-2 px-3 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'upload' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Upload className="w-4 h-4 text-blue-600" />
          <span>Upload Image</span>
        </button>

        <button
          onClick={() => {
            setScannedData(null);
            setActiveTab('manual');
          }}
          className={`flex-1 py-2 px-3 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'manual' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Search className="w-4 h-4 text-purple-600" />
          <span>Type SKU</span>
        </button>

        <button
          onClick={() => {
            setScannedData(null);
            setActiveTab('presets');
          }}
          className={`flex-1 py-2 px-3 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'presets' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
          <span>1-Tap Demo Samples</span>
        </button>
      </div>

      <div className="p-5 space-y-6">

        {/* Success Notice */}
        {successNotice && (
          <div className="p-4 bg-emerald-50 text-emerald-900 border border-emerald-200 rounded-2xl flex items-center gap-3 animate-in fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div className="text-xs font-bold flex-1">{successNotice}</div>
          </div>
        )}

        {/* --- TAB 1: LIVE WEBCAM SCANNER --- */}
        {activeTab === 'camera' && !scannedData && (
          <div className="space-y-4">
            <div className="relative w-full aspect-video sm:aspect-[16/9] max-h-[380px] bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-inner flex items-center justify-center">
              
              <video 
                ref={videoRef} 
                className="w-full h-full object-cover" 
                muted 
                playsInline 
              />
              <canvas ref={canvasRef} className="hidden" />

              {/* Viewfinder Overlay with Animated Scanline */}
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <div className="relative w-64 h-64 border-2 border-emerald-400/80 rounded-2xl shadow-[0_0_20px_rgba(16,185,129,0.3)] flex items-center justify-center overflow-hidden">
                  {/* Laser Sweeper Line */}
                  <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_8px_#34d399] animate-[bounce_2s_infinite]" />

                  {/* Corner Markers */}
                  <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-white" />
                  <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-white" />
                  <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-white" />
                  <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-white" />
                </div>
              </div>

              {/* Viewfinder Controls Bar */}
              <div className="absolute bottom-3 inset-x-3 flex items-center justify-between gap-2 z-10 pointer-events-auto">
                <div className="px-3 py-1 bg-black/70 backdrop-blur-md rounded-full text-[11px] text-white font-bold flex items-center gap-1.5 border border-white/10">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span>Align barcode inside frame</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={flipCamera}
                    className="p-2 bg-black/70 hover:bg-black/90 text-white rounded-full transition-colors border border-white/20 cursor-pointer"
                    title="Flip Camera"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={toggleTorch}
                    className="p-2 bg-black/70 hover:bg-black/90 text-white rounded-full transition-colors border border-white/20 cursor-pointer"
                    title="Toggle Flash"
                  >
                    <Zap className={`w-4 h-4 ${torchOn ? 'text-amber-400' : 'text-white'}`} />
                  </button>
                </div>
              </div>

              {/* Camera Error Message */}
              {cameraError && (
                <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center text-white z-20">
                  <AlertCircle className="w-10 h-10 text-amber-400 mb-2" />
                  <p className="text-xs font-bold text-slate-200 max-w-sm mb-4 leading-relaxed">{cameraError}</p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('presets')}
                    className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl shadow-xs transition-transform active:scale-95"
                  >
                    Use 1-Tap Sample Presets Instead
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* --- TAB 2: UPLOAD IMAGE SCANNER --- */}
        {activeTab === 'upload' && !scannedData && (
          <div className="space-y-4">
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-300 hover:border-emerald-500 bg-slate-50 hover:bg-emerald-50/20 rounded-3xl p-10 flex flex-col items-center justify-center text-center cursor-pointer transition-all group"
            >
              <input 
                ref={fileInputRef}
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handleFileUpload} 
              />
              <div className="w-16 h-16 rounded-2xl bg-white text-emerald-600 flex items-center justify-center shadow-xs border border-slate-200 group-hover:scale-105 transition-transform mb-3">
                <Upload className="w-8 h-8" />
              </div>
              <h4 className="text-sm font-black text-slate-900 mb-1">Click or Drop QR / Barcode Image</h4>
              <p className="text-xs text-slate-500 font-medium max-w-sm">
                Upload a snapshot of a product label, warehouse box sticker, or supplier QR code
              </p>
            </div>
          </div>
        )}

        {/* --- TAB 3: MANUAL SKU ENTRY --- */}
        {activeTab === 'manual' && !scannedData && (
          <div className="space-y-4 max-w-md mx-auto">
            <div className="text-center">
              <h4 className="text-sm font-black text-slate-900 mb-1">Manual SKU / Barcode Lookup</h4>
              <p className="text-xs text-slate-500 font-medium">Type the numeric barcode or SKU string printed on the item</p>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. ETH-COF-001 or 7350053850019"
                value={manualCodeInput}
                onChange={(e) => setManualCodeInput(e.target.value)}
                className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-sm outline-none focus:bg-white focus:border-slate-900"
              />
              <button
                type="button"
                onClick={() => {
                  if (manualCodeInput.trim()) {
                    handleDetectedCode(manualCodeInput.trim());
                  }
                }}
                className="px-5 py-3 bg-slate-900 hover:bg-slate-800 text-white font-black text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Decode
              </button>
            </div>
          </div>
        )}

        {/* --- TAB 4: 1-TAP DEMO PRESETS --- */}
        {activeTab === 'presets' && !scannedData && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-black text-slate-900">Sample Physical Inventory Barcodes</h4>
                <p className="text-xs text-slate-500 font-medium">Click any sample to test the inventory linking workflow instantly</p>
              </div>
              <span className="text-[11px] font-black text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                Instant Mock Scan
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {samplePresets.map((preset) => (
                <div
                  key={preset.sku}
                  onClick={() => handleDetectedCode(preset.rawCode)}
                  className="p-4 rounded-2xl border border-slate-200 hover:border-emerald-400 bg-slate-50/50 hover:bg-white hover:shadow-sm transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[10px] font-mono font-black text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md">
                        {preset.sku}
                      </span>
                      <span className="text-xs font-black text-slate-900">
                        {currencySymbol}{preset.price?.toFixed(2)}
                      </span>
                    </div>

                    <h5 className="text-xs font-black text-slate-900 group-hover:text-emerald-700 transition-colors">
                      {preset.name}
                    </h5>
                    <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                      Category: {preset.category} • Batch: {preset.batchNumber}
                    </p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px] font-bold text-emerald-600">
                    <span>Physical Stock: {preset.stockQuantity} units</span>
                    <span className="flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                      Scan Code <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* --- SCANNED DATA LINKING PANEL --- */}
        {scannedData && (
          <div className="space-y-6 animate-in slide-in-from-bottom-3 duration-300">
            {/* Scanned Badge Card */}
            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-mono text-xs font-black shrink-0">
                  QR
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-emerald-950">Barcode Detected:</span>
                    <code className="text-xs font-mono font-black text-emerald-700 bg-white px-2 py-0.5 rounded-md border border-emerald-200">
                      {scannedData.sku}
                    </code>
                  </div>
                  <p className="text-[11px] text-emerald-800 font-medium mt-0.5">
                    Ready to map physical inventory to your online storefront catalog
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setScannedData(null);
                  if (activeTab === 'camera') startCamera();
                }}
                className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold border border-slate-200 transition-colors cursor-pointer"
              >
                Scan Another Code
              </button>
            </div>

            {/* Linking Mode Selector */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setLinkingMode('create_new')}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  linkingMode === 'create_new'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Plus className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-black">Publish as New Store Product</span>
                </div>
                <p className="text-[11px] opacity-80 font-medium">Create a new item in your online menu/shop</p>
              </button>

              <button
                type="button"
                onClick={() => setLinkingMode('link_existing')}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  linkingMode === 'link_existing'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Layers className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-black">Link to Existing Item</span>
                </div>
                <p className="text-[11px] opacity-80 font-medium">Bind this physical SKU to an item already listed</p>
              </button>
            </div>

            {/* MODE A: LINK TO EXISTING */}
            {linkingMode === 'link_existing' && (
              <div className="space-y-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <label className="block text-xs font-black text-slate-700">
                  Select Existing Item from Storefront Catalog:
                </label>
                
                {currentStoreItems.length === 0 ? (
                  <p className="text-xs text-slate-500 font-medium">No items currently found in your menu. Choose "Publish as New Store Product" instead.</p>
                ) : (
                  <select
                    value={selectedExistingId}
                    onChange={(e) => setSelectedExistingId(e.target.value)}
                    className="w-full p-3 bg-white border border-slate-200 rounded-xl font-bold text-xs text-slate-900 outline-none"
                  >
                    <option value="">-- Choose an item to link --</option>
                    {currentStoreItems.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} ({currencySymbol}{item.price}) {item.isInventoryLinked ? '• [Already Linked]' : ''}
                      </option>
                    ))}
                  </select>
                )}

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    Update Physical Stock Quantity:
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newItemStock}
                    onChange={(e) => setNewItemStock(Number(e.target.value))}
                    className="w-full p-3 bg-white border border-slate-200 rounded-xl font-bold text-xs text-slate-900 outline-none"
                  />
                </div>
              </div>
            )}

            {/* MODE B: CREATE NEW LINKED ITEM */}
            {linkingMode === 'create_new' && (
              <div className="space-y-3.5 p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-black text-slate-700 mb-1">Product Title</label>
                    <input
                      type="text"
                      value={newItemName}
                      onChange={(e) => setNewItemName(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold text-xs text-slate-900 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black text-slate-700 mb-1">
                      Selling Price ({currencySymbol.trim()})
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={newItemPrice}
                      onChange={(e) => setNewItemPrice(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold text-xs text-slate-900 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black text-slate-700 mb-1">Physical Stock Count</label>
                    <input
                      type="number"
                      min={1}
                      value={newItemStock}
                      onChange={(e) => setNewItemStock(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold text-xs text-slate-900 outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-black text-slate-700 mb-1">Category</label>
                    <input
                      type="text"
                      value={newItemCategory}
                      onChange={(e) => setNewItemCategory(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold text-xs text-slate-900 outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-black text-slate-700 mb-1">Storefront Description</label>
                    <input
                      type="text"
                      value={newItemDesc}
                      onChange={(e) => setNewItemDesc(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Action Button */}
            <button
              type="button"
              onClick={handleConfirmLink}
              disabled={isLinking || (linkingMode === 'link_existing' && !selectedExistingId)}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black text-xs flex items-center justify-center gap-2 transition-all shadow-md active:scale-98 disabled:opacity-50 cursor-pointer"
            >
              {isLinking ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Syncing with Storefront Inventory...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>Link Physical Inventory to EABAY Storefront</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Currently Linked Inventory Overview */}
        <div className="pt-4 border-t border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-emerald-600" />
              <h4 className="text-xs font-black text-slate-900">
                Storefront Inventory Status
              </h4>
            </div>
            <span className="text-[11px] font-bold text-slate-500">
              {currentStoreItems.filter(i => i.isInventoryLinked).length} / {currentStoreItems.length} Linked
            </span>
          </div>

          <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
            {currentStoreItems.slice(0, 5).map(item => (
              <div 
                key={item.id}
                className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${item.isInventoryLinked ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                  <span className="font-bold text-slate-900 truncate">{item.name}</span>
                </div>
                
                <div className="flex items-center gap-2 shrink-0">
                  {item.sku && (
                    <span className="font-mono text-[10px] bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-600">
                      {item.sku}
                    </span>
                  )}
                  <span className="font-black text-slate-900">
                    {currencySymbol}{item.price.toFixed(2)}
                  </span>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                    item.isInventoryLinked ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {item.isInventoryLinked ? 'Linked' : 'Manual'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
