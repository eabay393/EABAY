import React, { useState } from 'react';
import { 
  X, Building2, User, Mail, Phone, Globe, MapPin, 
  Upload, ShieldAlert, CheckCircle2, FileText, AlertCircle
} from 'lucide-react';
import { EmployerProfile } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { cloudStorageService } from '../../lib/storage/cloudStorageService';

interface EmployerRegistrationModalProps {
  onClose: () => void;
  onRegistered: (employer: EmployerProfile) => void;
}

export const EmployerRegistrationModal: React.FC<EmployerRegistrationModalProps> = ({
  onClose,
  onRegistered
}) => {
  const { registerEmployer, user } = useAppStore();

  const [companyName, setCompanyName] = useState('');
  const [contactPerson, setContactPerson] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [whatsapp, setWhatsapp] = useState('');
  const [website, setWebsite] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [industry, setIndustry] = useState('Technology & Digital Media');
  const [companySize, setCompanySize] = useState('11-50');
  const [description, setDescription] = useState('');
  const [licenseFile, setLicenseFile] = useState<File | null>(null);
  const [licenseFileName, setLicenseFileName] = useState('');
  const [taxId, setTaxId] = useState('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleDocumentUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLicenseFile(file);
      setLicenseFileName(file.name);
      setErrorMsg(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !contactPerson.trim() || !email.trim() || !city.trim() || !country.trim()) {
      setErrorMsg('Please fill in all mandatory business fields');
      return;
    }

    const empId = `emp-${Date.now()}`;
    let uploadedDocUrl: string | undefined;
    let uploadedDocId: string | undefined;

    setIsSubmitting(true);
    setErrorMsg(null);

    if (licenseFile) {
      const uploadRes = await cloudStorageService.uploadFile(
        licenseFile,
        licenseFile.name,
        'verification_documents',
        empId
      );
      if (!uploadRes.success || !uploadRes.url) {
        setIsSubmitting(false);
        setErrorMsg(uploadRes.error || 'Verification document upload failed. Please sign in and retry.');
        return;
      }
      uploadedDocUrl = uploadRes.url;
      uploadedDocId = uploadRes.fileId;
    }

    const newEmployer: EmployerProfile = {
      id: empId,
      userId: user?.id || 'emp-user-new',
      companyName: companyName.trim(),
      contactPerson: contactPerson.trim(),
      email: email.trim(),
      phone: phone.trim(),
      whatsapp: whatsapp.trim() || undefined,
      website: website.trim() || undefined,
      location: {
        city: city.trim(),
        country: country.trim()
      },
      industry,
      companySize,
      description: description.trim() || `${companyName.trim()} verified enterprise employer.`,
      status: 'VERIFICATION_REQUIRED', // Strict compliance: never automatically approved
      verificationDocuments: licenseFileName
        ? [
            {
              id: uploadedDocId || `doc-${Date.now()}`,
              type: 'BUSINESS_REGISTRATION',
              fileName: licenseFileName,
              url: uploadedDocUrl,
              status: 'PENDING',
              uploadedAt: Date.now()
            }
          ]
        : [],
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    registerEmployer(newEmployer);
    setIsSubmitting(false);
    setIsSuccess(true);
    setTimeout(() => {
      onRegistered(newEmployer);
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
      <div className="bg-white w-full max-w-2xl max-h-[92vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <span className="text-[11px] font-black uppercase tracking-wider text-orange-600 block">
              EABAY Business Partner
            </span>
            <h2 className="text-xl font-black text-slate-900">Employer Registration</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-2xl bg-white border border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 text-slate-700 space-y-4">
          
          {isSuccess ? (
            <div className="py-10 text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto shadow-xs">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-black text-slate-900">Registration Submitted for Verification</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                Your enterprise profile for <strong>{companyName}</strong> has been created with status <strong>VERIFICATION_REQUIRED</strong>. You can now configure your employer portal and prepare job drafts.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {errorMsg && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs font-bold text-red-600 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Company Info */}
              <div className="space-y-3">
                <h3 className="font-black text-slate-900 text-sm">Company Details</h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Company / Studio Name *</label>
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. Apex Visuals LLC"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Authorized Contact Person *</label>
                    <input
                      type="text"
                      required
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      placeholder="Full name of representative"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-orange-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Work Email *</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="careers@company.com"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Direct Phone</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+27 21 555 1234"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">WhatsApp Business</label>
                    <input
                      type="tel"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="+27 82 123 4567"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-orange-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Headquarters City *</label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Cape Town or Addis Ababa"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Country *</label>
                    <input
                      type="text"
                      required
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="e.g. South Africa or Ethiopia"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Website URL</label>
                    <input
                      type="url"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      placeholder="https://yourcompany.com"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-orange-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Industry</label>
                    <select
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none"
                    >
                      <option value="Technology & Digital Media">Technology & Digital Media</option>
                      <option value="Film & Video Production">Film & Video Production</option>
                      <option value="Advertising & Marketing">Advertising & Marketing</option>
                      <option value="Hospitality & Catering">Hospitality & Catering</option>
                      <option value="Logistics & Transportation">Logistics & Transportation</option>
                      <option value="Retail & E-commerce">Retail & E-commerce</option>
                      <option value="Construction & Engineering">Construction & Engineering</option>
                      <option value="Education & Training">Education & Training</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Company Size</label>
                    <select
                      value={companySize}
                      onChange={(e) => setCompanySize(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none"
                    >
                      <option value="1-10">1-10 Employees (Startup / Studio)</option>
                      <option value="11-50">11-50 Employees (Growing)</option>
                      <option value="51-200">51-200 Employees (Medium Enterprise)</option>
                      <option value="201+">201+ Employees (Global Enterprise)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Company Overview</label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe what your organization does, your team culture, and hiring focus..."
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-orange-500"
                  />
                </div>
              </div>

              {/* Business Verification Document Upload */}
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-black text-slate-900 text-sm">Verification Document</h3>
                  <span className="text-[11px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded">
                    Verification Required
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Upload your Certificate of Incorporation, Business License, or Tax Registration document.
                </p>

                <div className="p-3 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50 hover:bg-slate-100/70 text-center transition-all">
                  <input
                    type="file"
                    id="empRegDoc"
                    accept=".pdf,.jpg,.png,.jpeg"
                    onChange={handleDocumentUpload}
                    className="hidden"
                  />
                  <label htmlFor="empRegDoc" className="cursor-pointer block">
                    <Upload className="w-6 h-6 text-orange-500 mx-auto mb-1" />
                    <span className="text-xs font-bold text-slate-800 block">
                      {licenseFileName ? `Selected: ${licenseFileName}` : 'Upload Registration Document (PDF/PNG)'}
                    </span>
                    <span className="text-[10px] text-slate-400 mt-0.5 block">Click to browse file</span>
                  </label>
                </div>
              </div>

              {/* Submit button */}
              <div className="pt-3 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs rounded-xl shadow-md transition-all disabled:opacity-50"
                >
                  {isSubmitting ? 'Uploading & Registering...' : 'Register as Employer'}
                </button>
              </div>

            </form>
          )}

        </div>

      </div>
    </div>
  );
};
