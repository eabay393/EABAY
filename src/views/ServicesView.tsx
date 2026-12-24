import React, { useState, useMemo } from 'react';
import { Wrench, Search, Star, Sparkles, Scissors, PenTool, Car, CheckCircle2, ArrowRight, MapPin } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { notifyUser } from '../lib/uiFeedback';

export const ServicesView: React.FC = () => {
  const { currentLocation, user, setActiveTab, countryConfigs, setLocationModalOpen, setAuthModalOpen } = useAppStore();
  const [selectedPro, setSelectedPro] = useState<any>(null);
  const [isBooking, setIsBooking] = useState(false);
  const [hasBooked, setHasBooked] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const activeCountryConfig = countryConfigs.find(c => c.code === currentLocation?.countryCode) || countryConfigs[0];
  const currencySymbol = activeCountryConfig?.currencySymbol || '$';

  const categories = [
    { name: 'Cleaning', icon: Sparkles, color: 'text-blue-500', bg: 'bg-blue-100' },
    { name: 'Beauty', icon: Scissors, color: 'text-pink-500', bg: 'bg-pink-100' },
    { name: 'Repairs', icon: Wrench, color: 'text-orange-500', bg: 'bg-orange-100' },
    { name: 'Design', icon: PenTool, color: 'text-purple-500', bg: 'bg-purple-100' },
    { name: 'Transport', icon: Car, color: 'text-emerald-500', bg: 'bg-emerald-100' },
  ];

  const allProviders = [
    { id: 's1', name: 'Pro Cleaners', category: 'Cleaning', rating: 4.8, jobs: 124, price: 40, countryCode: 'ZA', city: 'Johannesburg', img: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=300&auto=format&fit=crop', desc: 'Professional home and office cleaning services.' },
    { id: 's2', name: 'FixIt Handyman', category: 'Repairs', rating: 4.9, jobs: 89, price: 60, countryCode: 'ZA', city: 'Johannesburg', img: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=300&auto=format&fit=crop', desc: 'Plumbing, electrical, and general repairs.' },
    { id: 's3', name: 'Addis Sparkle Cleaning PLC', category: 'Cleaning', rating: 4.9, jobs: 62, price: 50, countryCode: 'ET', city: 'Addis Ababa', img: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=300&auto=format&fit=crop', desc: 'Commercial deep cleaning, window cleaning and carpet treatments.' },
    { id: 's4', name: 'Habesha Tech & Repair', category: 'Repairs', rating: 4.8, jobs: 94, price: 75, countryCode: 'ET', city: 'Addis Ababa', img: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=300&auto=format&fit=crop', desc: 'Electrical fixtures, appliance maintenance, and plumbing installation.' }
  ];

  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const filteredProviders = useMemo(() => {
    return allProviders.filter(pro => {
      if (currentLocation?.countryCode && pro.countryCode !== currentLocation.countryCode) {
        return false;
      }
      if (selectedCategory !== 'ALL' && pro.category !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return pro.name.toLowerCase().includes(q) || pro.category.toLowerCase().includes(q) || pro.desc.toLowerCase().includes(q);
      }
      return true;
    });
  }, [currentLocation, searchQuery, selectedCategory]);

  const handleBook = () => {
    if (!user) {
      notifyUser('Please sign in to book a service.', 'warning');
      setAuthModalOpen(true);
      return;
    }
    
    setIsBooking(true);
    
    setTimeout(() => {
      setIsBooking(false);
      setHasBooked(true);
    }, 1500);
  };

  if (hasBooked) {
    return (
      <div className="pb-24 lg:pb-8 bg-slate-50 min-h-screen flex flex-col items-center justify-center p-4 animate-in zoom-in duration-300">
        <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 className="w-10 h-10 text-indigo-600" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 mb-2 font-display text-center">Service Requested!</h2>
        <p className="text-slate-500 font-medium text-center mb-6 max-w-sm">
          {selectedPro?.name} has received your request and will contact you shortly to confirm the appointment.
        </p>
        <button 
          onClick={() => {
            setHasBooked(false);
            setSelectedPro(null);
          }}
          className="w-full max-w-sm py-4 bg-[#0F172A] text-white rounded-2xl font-black"
        >
          View More Services
        </button>
      </div>
    );
  }

  return (
    <div className="pb-24 lg:pb-8 bg-slate-50 min-h-screen animate-in fade-in duration-500 relative">
      <div className="bg-[#0F172A] pt-8 pb-20 px-4">
        <div className="max-w-4xl mx-auto text-white">
          <h1 className="text-3xl font-black font-display mb-2">Local &amp; Digital Services</h1>
          <p className="text-indigo-400 font-bold text-sm mb-6">Hire trusted professionals near you.</p>
          
          <form onSubmit={(e) => e.preventDefault()} className="flex items-center bg-white/10 rounded-2xl p-2 backdrop-blur-md">
            <Search className="w-5 h-5 text-white/50 ml-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="What do you need help with?"
              className="bg-transparent border-none outline-none w-full text-white placeholder:text-white/50 px-3 font-medium"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-xs font-bold text-white/70 hover:text-white px-2 cursor-pointer"
              >
                Clear
              </button>
            )}
            <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-xl font-bold transition-colors cursor-pointer">Search</button>
          </form>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 -mt-6 relative z-10">
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mb-10">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`flex flex-col items-center justify-center p-3 rounded-2xl border shadow-sm transition-all cursor-pointer ${
              selectedCategory === 'ALL' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-100'
            }`}
          >
            <span className="text-xs font-black">All</span>
          </button>
          {categories.map((cat, i) => (
            <button
              type="button"
              key={i}
              onClick={() => setSelectedCategory(selectedCategory === cat.name ? 'ALL' : cat.name)}
              className={`flex flex-col items-center p-3 rounded-2xl border shadow-sm hover:shadow-md transition-all group cursor-pointer ${
                selectedCategory === cat.name ? 'bg-indigo-50 border-indigo-400' : 'bg-white border-slate-100'
              }`}
            >
              <div className={`w-12 h-12 rounded-xl ${cat.bg} flex items-center justify-center mb-2 group-hover:scale-110 transition-transform`}>
                <cat.icon className={`w-6 h-6 ${cat.color}`} />
              </div>
              <span className="text-[11px] font-black text-slate-700">{cat.name}</span>
            </button>
          ))}
        </div>

        <h3 className="text-xl font-black text-slate-900 mb-4 font-display">Top Rated Pros in {currentLocation?.city || 'your area'}</h3>
        
        {filteredProviders.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-sm max-w-lg mx-auto">
            <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <MapPin className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-black text-slate-900 font-display mb-2">
              NO SERVICES AVAILABLE IN THIS AREA YET
            </h3>
            <p className="text-sm font-medium text-slate-500 mb-6">
              We currently do not have registered service providers in {currentLocation?.city || 'this area'}, {currentLocation?.country || currentLocation?.countryCode}. Please change your location to explore available areas.
            </p>
            <button
              onClick={() => setLocationModalOpen(true)}
              className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-black hover:bg-indigo-700 transition-colors shadow-sm"
            >
              Change Location
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {filteredProviders.map((pro) => (
              <div key={pro.id} onClick={() => setSelectedPro(pro)} className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm hover:border-indigo-200 hover:shadow-md transition-all cursor-pointer flex gap-4">
                 <img src={pro.img} alt={pro.name} className="w-20 h-20 rounded-2xl object-cover bg-slate-100 shrink-0" />
                 <div className="flex-1 flex flex-col justify-center">
                   <div className="flex justify-between items-start mb-1">
                     <h4 className="font-black text-slate-900 leading-tight">{pro.name}</h4>
                     <span className="font-black text-indigo-600 text-sm">{currencySymbol}{pro.price}/hr</span>
                   </div>
                   <span className="inline-block px-2 py-0.5 bg-slate-100 rounded text-[10px] font-black text-slate-600 uppercase tracking-wider mb-2 w-fit">
                     {pro.category}
                   </span>
                   <div className="flex items-center gap-3 text-xs font-bold text-slate-500">
                     <span className="flex items-center gap-1 text-amber-500"><Star className="w-3.5 h-3.5 fill-amber-500" /> {pro.rating}</span>
                     <span>•</span>
                     <span>{pro.jobs} jobs completed</span>
                   </div>
                 </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Booking Modal */}
      {selectedPro && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-lg sm:rounded-3xl rounded-t-3xl overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-slate-100 flex justify-between items-start relative">
              <button onClick={() => setSelectedPro(null)} className="absolute top-4 right-4 p-2 bg-slate-100 rounded-full text-slate-500 hover:bg-slate-200">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
              <div className="flex gap-4">
                 <img src={selectedPro.img} alt={selectedPro.name} className="w-20 h-20 rounded-2xl object-cover bg-slate-100 shrink-0" />
                 <div>
                   <h3 className="font-black text-slate-900 text-xl">{selectedPro.name}</h3>
                   <span className="inline-block px-2 py-0.5 bg-slate-100 rounded text-[10px] font-black text-slate-600 uppercase tracking-wider mt-1 mb-2">
                     {selectedPro.category}
                   </span>
                   <p className="text-sm text-slate-500 font-medium">{selectedPro.desc}</p>
                 </div>
              </div>
            </div>
            
            <div className="p-6 bg-slate-50">
              <h4 className="font-black text-slate-900 mb-3">Service Details</h4>
              <textarea placeholder="Describe what you need help with..." className="w-full p-4 rounded-2xl border border-slate-200 bg-white min-h-[100px] outline-none focus:border-indigo-500 mb-4 font-medium" />
              
              <div className="flex gap-3 mb-6">
                <input type="date" className="flex-1 p-3 rounded-xl border border-slate-200 bg-white font-medium outline-none focus:border-indigo-500" />
                <input type="time" className="flex-1 p-3 rounded-xl border border-slate-200 bg-white font-medium outline-none focus:border-indigo-500" />
              </div>
              
              <div className="flex justify-between items-center mb-6">
                 <div>
                   <p className="text-xs font-bold text-slate-400 uppercase">Rate</p>
                   <p className="text-2xl font-black text-slate-900">{currencySymbol}{selectedPro.price}<span className="text-sm text-slate-500">/hr</span></p>
                 </div>
                 <button 
                  onClick={handleBook}
                  disabled={isBooking}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-black py-4 px-8 rounded-2xl transition-colors shadow-lg shadow-indigo-200 flex items-center gap-2 disabled:opacity-70"
                 >
                   {isBooking ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Request Booking'}
                 </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
