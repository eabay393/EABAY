import React, { useState, useMemo } from 'react';
import { Printer, MapPin, Search, FileText, Upload, CheckCircle2, ChevronRight } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { notifyUser } from '../lib/uiFeedback';

export const PrintingView: React.FC = () => {
  const { currentLocation, user, setActiveTab, countryConfigs, setLocationModalOpen, setAuthModalOpen } = useAppStore();
  const [selectedCenter, setSelectedCenter] = useState<any>(null);
  const [isOrdering, setIsOrdering] = useState(false);
  const [hasOrdered, setHasOrdered] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const activeCountryConfig = countryConfigs.find(c => c.code === currentLocation?.countryCode) || countryConfigs[0];
  const currencySymbol = activeCountryConfig?.currencySymbol || '$';

  const allPrintCenters = [
    { id: 'p1', name: 'QuickPrint City Center', countryCode: 'ZA', city: 'Johannesburg', location: 'Downtown, Johannesburg', rating: 4.8, distance: '1.2 km', services: ['A4/A3 Printing', 'Binding', 'Business Cards'] },
    { id: 'p2', name: 'Campus Copy & Print', countryCode: 'ZA', city: 'Johannesburg', location: 'University District, Johannesburg', rating: 4.5, distance: '3.5 km', services: ['Document Printing', 'Posters', 'Lamination'] },
    { id: 'p3', name: 'Bole Express Digital Printing', countryCode: 'ET', city: 'Addis Ababa', location: 'Bole Medhanealem, Addis Ababa', rating: 4.9, distance: '0.8 km', services: ['A4/A3 Color Printing', 'Hardcover Binding', 'Banners', 'Architectural Blueprints'] },
    { id: 'p4', name: 'Piazza Quick Press & Graphic', countryCode: 'ET', city: 'Addis Ababa', location: 'Piazza, Addis Ababa', rating: 4.7, distance: '2.4 km', services: ['Booklets', 'Stickers', 'Flyers', 'Lamination'] }
  ];

  const filteredPrintCenters = useMemo(() => {
    return allPrintCenters.filter(center => {
      if (currentLocation?.countryCode && center.countryCode !== currentLocation.countryCode) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return center.name.toLowerCase().includes(q) || center.location.toLowerCase().includes(q) || center.services.some(s => s.toLowerCase().includes(q));
      }
      return true;
    });
  }, [currentLocation, searchQuery]);

  const handleOrder = () => {
    if (!user) {
      notifyUser('Please sign in to place a print order.', 'warning');
      setAuthModalOpen(true);
      return;
    }
    setIsOrdering(true);
    setTimeout(() => {
      setIsOrdering(false);
      setHasOrdered(true);
    }, 1500);
  };

  if (hasOrdered) {
    return (
      <div className="pb-24 lg:pb-8 bg-slate-50 min-h-screen flex flex-col items-center justify-center p-4 animate-in zoom-in duration-300">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-6 border-4 border-white shadow-sm">
          <CheckCircle2 className="w-10 h-10 text-slate-700" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 mb-2 font-display text-center">Files Sent to Print!</h2>
        <p className="text-slate-500 font-medium text-center mb-6 max-w-sm">
          {selectedCenter?.name} is processing your documents. We'll notify you when they're ready for pickup or delivery.
        </p>
        <button 
          onClick={() => {
            setHasOrdered(false);
            setSelectedCenter(null);
            setActiveTab('home');
          }}
          className="w-full max-w-sm py-4 bg-[#0F172A] text-white rounded-2xl font-black shadow-lg"
        >
          Back to Home
        </button>
      </div>
    );
  }

  return (
    <div className="pb-24 lg:pb-8 bg-slate-50 min-h-screen animate-in fade-in duration-500 relative">
      <div className="bg-[#0F172A] pt-8 pb-20 px-4">
        <div className="max-w-4xl mx-auto text-white">
          <h1 className="text-3xl font-black font-display mb-2">Print & Copy</h1>
          <p className="text-slate-400 font-bold text-sm mb-6">Send documents to local print shops.</p>
          
          <div className="flex items-center bg-white/10 rounded-2xl p-2 backdrop-blur-md">
            <Search className="w-5 h-5 text-white/50 ml-2" />
            <input type="text" placeholder="Search print shops..." className="bg-transparent border-none outline-none w-full text-white placeholder:text-white/50 px-3 font-medium" />
            <button className="bg-white text-slate-900 px-6 py-2 rounded-xl font-bold transition-colors hover:bg-slate-100">Search</button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 -mt-6 relative z-10">
        <div className="space-y-4">
          <h3 className="font-black text-slate-900 mb-4 font-display text-lg">Nearby Print Centers</h3>
          
          {filteredPrintCenters.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-sm max-w-lg mx-auto">
              <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <MapPin className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-black text-slate-900 font-display mb-2">
                NO SERVICES AVAILABLE IN THIS AREA YET
              </h3>
              <p className="text-sm font-medium text-slate-500 mb-6">
                No print shops found serving {currentLocation?.city || 'this area'}, {currentLocation?.country || currentLocation?.countryCode}. Please change your location to explore other service areas.
              </p>
              <button
                onClick={() => setLocationModalOpen(true)}
                className="px-6 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-black hover:bg-slate-800 transition-colors shadow-sm"
              >
                Change Location
              </button>
            </div>
          ) : (
            filteredPrintCenters.map((center) => (
              <div key={center.id} onClick={() => setSelectedCenter(center)} className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 group">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Printer className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-black text-slate-900 text-lg leading-tight">{center.name}</h3>
                    <p className="text-sm font-bold text-slate-500 flex items-center gap-1 mt-1">
                      <MapPin className="w-3.5 h-3.5" /> {center.location} • {center.distance}
                    </p>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {center.services.map((s, i) => (
                        <span key={i} className="text-[10px] font-black text-slate-600 bg-slate-100 px-2 py-1 rounded uppercase tracking-wider">{s}</span>
                      ))}
                    </div>
                  </div>
                </div>
                <button className="hidden sm:flex p-3 rounded-xl bg-slate-50 text-slate-400 group-hover:bg-[#0F172A] group-hover:text-white transition-colors">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Upload Modal */}
      {selectedCenter && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-xl sm:rounded-3xl rounded-t-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center relative bg-[#0F172A] text-white">
              <div>
                <h3 className="font-black text-xl">{selectedCenter.name}</h3>
                <p className="text-slate-400 font-bold text-sm">Upload files to print</p>
              </div>
              <button onClick={() => setSelectedCenter(null)} className="p-2 bg-white/10 rounded-full text-white hover:bg-white/20">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              <div className="border-2 border-dashed border-slate-200 rounded-3xl p-8 flex flex-col items-center justify-center text-center bg-slate-50 hover:bg-slate-100 hover:border-slate-300 transition-colors cursor-pointer mb-6">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
                  <Upload className="w-8 h-8 text-slate-400" />
                </div>
                <h4 className="font-black text-slate-900 mb-1">Upload Documents</h4>
                <p className="text-sm font-medium text-slate-500 mb-4">PDF, DOCX, JPG, PNG (Max 50MB)</p>
                <button className="px-6 py-2 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 shadow-sm">Browse Files</button>
              </div>
              
              <div className="space-y-4">
                <h4 className="font-black text-slate-900">Print Settings</h4>
                <div className="grid grid-cols-2 gap-3">
                  <select className="p-3 rounded-xl border border-slate-200 bg-white font-medium outline-none focus:border-slate-500">
                    <option>Black & White</option>
                    <option>Color</option>
                  </select>
                  <select className="p-3 rounded-xl border border-slate-200 bg-white font-medium outline-none focus:border-slate-500">
                    <option>A4 Paper</option>
                    <option>A3 Paper</option>
                    <option>Photo Paper</option>
                  </select>
                  <select className="p-3 rounded-xl border border-slate-200 bg-white font-medium outline-none focus:border-slate-500 col-span-2">
                    <option>No Binding</option>
                    <option>Spiral Binding</option>
                    <option>Stapled (Top Left)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="p-4 bg-white border-t border-slate-100">
              <button 
                onClick={handleOrder}
                disabled={isOrdering}
                className="w-full py-4 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-2xl font-black shadow-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-70"
              >
                {isOrdering ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Confirm & Send to Print'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
