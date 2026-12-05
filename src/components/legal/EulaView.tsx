import React from 'react';
import { FileCheck, Shield, CheckCircle2, Scale, ArrowLeft, Download, ExternalLink } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { APP_NAME, APP_VERSION } from '../../constants/appInfo';

interface EulaViewProps {
  onBack?: () => void;
  className?: string;
}

export const EulaView: React.FC<EulaViewProps> = ({ onBack, className = '' }) => {
  const { setActiveTab } = useAppStore();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      setActiveTab('account');
    }
  };

  return (
    <div className={`space-y-6 bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm text-left ${className}`}>
      
      {/* Header */}
      <div className="border-b border-slate-100 pb-5">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-900 text-white">
              Legal Agreement
            </span>
            <span className="text-xs text-slate-400">Version {APP_VERSION} • Effective 2026</span>
          </div>
          {onBack && (
            <button
              onClick={handleBack}
              className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          )}
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-display">
          End User License Agreement (EULA)
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
          Governing your authorized use, installation, and access to the EABAY platform and client applications.
        </p>
      </div>

      {/* Summary Box */}
      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs text-slate-600 leading-relaxed flex items-start gap-3">
        <Shield className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
        <div>
          <strong className="text-slate-900 block mb-0.5">Agreement Summary</strong>
          <span>
            By downloading, installing, accessing, or using the EABAY web application, progressive web app, or mobile client, you agree to be bound by the terms of this End User License Agreement. If you do not agree, do not install or use the software.
          </span>
        </div>
      </div>

      {/* Main Legal Clauses */}
      <div className="space-y-5 text-xs text-slate-600 leading-relaxed max-h-[65vh] overflow-y-auto pr-2">
        
        <div>
          <h3 className="font-black text-slate-900 text-sm mb-1.5 flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold flex items-center justify-center">1</span>
            <span>Grant of License</span>
          </h3>
          <p>
            {APP_NAME} grants you a revocable, non-exclusive, non-transferable, limited license to download, install, access, and use the {APP_NAME} application on compatible devices solely for your personal non-commercial use (for consumers) or authorized commercial use (for registered merchants and couriers), strictly in accordance with this Agreement.
          </p>
        </div>

        <div>
          <h3 className="font-black text-slate-900 text-sm mb-1.5 flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold flex items-center justify-center">2</span>
            <span>License Restrictions</span>
          </h3>
          <p>
            You agree not to, and you will not permit others to: (a) license, sell, rent, lease, assign, distribute, transmit, host, outsource, disclose, or commercially exploit the application outside authorized platform channels; (b) modify, make derivative works of, disassemble, decrypt, reverse compile, or reverse engineer any part of the application; (c) scrape, crawl, harvest, or extract automated data without explicit written consent.
          </p>
        </div>

        <div>
          <h3 className="font-black text-slate-900 text-sm mb-1.5 flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold flex items-center justify-center">3</span>
            <span>Device Capabilities & Permissions</span>
          </h3>
          <p>
            The EABAY client requires specific permissions to fulfill orders safely: (a) <strong>Location Services</strong> for real-time dispatch, route ETA calculation, and restaurant distance display; (b) <strong>Camera/Scanner</strong> for verifying 4-digit OTP QR codes during parcel and meal handover; (c) <strong>Local Storage / Caching</strong> for offline browsing resilience and cart state preservation.
          </p>
        </div>

        <div>
          <h3 className="font-black text-slate-900 text-sm mb-1.5 flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold flex items-center justify-center">4</span>
            <span>Intellectual Property Rights</span>
          </h3>
          <p>
            All title, ownership rights, and intellectual property rights in and to the {APP_NAME} application (including but not limited to source code, algorithms, interface layouts, logos, trademarks, and database structures) belong exclusively to {APP_NAME} and its licensors. This Agreement grants you no ownership interest in the software.
          </p>
        </div>

        <div>
          <h3 className="font-black text-slate-900 text-sm mb-1.5 flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold flex items-center justify-center">5</span>
            <span>Software Updates & Maintenance</span>
          </h3>
          <p>
            {APP_NAME} may from time to time provide enhancements, bug fixes, or updates to the application. These updates are deployed automatically via progressive web deployment or app store packages and form part of the licensed software under this Agreement.
          </p>
        </div>

        <div>
          <h3 className="font-black text-slate-900 text-sm mb-1.5 flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold flex items-center justify-center">6</span>
            <span>Termination</span>
          </h3>
          <p>
            This Agreement remains effective until terminated by you or the {APP_NAME} Application Administrator. Your rights under this Agreement will terminate automatically without notice if you fail to comply with any of its terms, or if you engage in fraudulent ordering, abusive merchant behavior, or malicious system tampering.
          </p>
        </div>

        <div>
          <h3 className="font-black text-slate-900 text-sm mb-1.5 flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold flex items-center justify-center">7</span>
            <span>Disclaimer of Warranties & Limitation of Liability</span>
          </h3>
          <p>
            The application is provided "AS IS" and "AS AVAILABLE" with all faults and defects. To the maximum extent permitted by applicable law, {APP_NAME} and its operator disclaim all warranties, express or implied, and shall not be liable for indirect, incidental, or consequential damages resulting from connection dropouts or third-party merchant fulfillment delays.
          </p>
        </div>

      </div>

      {/* Footer bar */}
      <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
        <button
          onClick={() => setActiveTab('support')}
          className="text-slate-600 hover:text-slate-900 font-semibold hover:underline cursor-pointer"
        >
          Questions regarding licensing? Visit Support &amp; Help Center
        </button>
        <button
          onClick={() => setActiveTab('privacy')}
          className="text-emerald-600 font-bold hover:underline cursor-pointer"
        >
          View Privacy Policy →
        </button>
      </div>

    </div>
  );
};
