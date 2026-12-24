import React, { useEffect, useState } from 'react';
import {
  Camera, CheckCircle2, FileText, ShieldCheck, Truck, Upload, AlertCircle, Building2, Users
} from 'lucide-react';
import { auth } from '../../lib/firebase';
import { cloudStorageService } from '../../lib/storage/cloudStorageService';
import { StorageUploadStatus } from '../common/StorageUploadStatus';
import { ProtectedFilePreview } from '../common/ProtectedFilePreview';
import {
  saveDriverRegistration,
  type DriverPrivateKyc,
  type DriverPublicProfile,
} from '../../lib/deliveryService';
import {
  DRIVER_VERIFICATION_STATUS_META,
  type DriverServiceMode,
  type DriverVehicleType,
} from '../../lib/deliveryStatus';

interface DriverRegistrationFormProps {
  existingProfile: DriverPublicProfile | null;
  existingKyc: DriverPrivateKyc | null;
  defaultName?: string;
  defaultEmail?: string;
  defaultWhatsapp?: string;
  defaultCurrency?: string;
  onSaved: (profile: DriverPublicProfile) => void;
}

export const DriverRegistrationForm: React.FC<DriverRegistrationFormProps> = ({
  existingProfile,
  existingKyc,
  defaultName = '',
  defaultEmail = '',
  defaultWhatsapp = '',
  defaultCurrency = 'R',
  onSaved,
}) => {
  const [fullName, setFullName] = useState(existingProfile?.fullName || defaultName);
  const [profilePhotoUrl, setProfilePhotoUrl] = useState(existingProfile?.profilePhotoUrl || '');
  const [whatsapp, setWhatsapp] = useState(existingProfile?.whatsapp || defaultWhatsapp);
  const [streetAddress, setStreetAddress] = useState(existingProfile?.streetAddress || '');
  const [city, setCity] = useState(existingProfile?.city || '');
  const [country, setCountry] = useState(existingProfile?.country || 'South Africa');
  const [vehicleType, setVehicleType] = useState<DriverVehicleType>(existingProfile?.vehicleType || 'MOTORCYCLE');
  const [vehicleRegistration, setVehicleRegistration] = useState(existingProfile?.vehicleRegistration || '');
  const [serviceMode, setServiceMode] = useState<DriverServiceMode>(existingProfile?.serviceMode || 'ALL_CUSTOMERS');

  const [idType, setIdType] = useState(existingKyc?.idType || 'National ID');
  const [idNumber, setIdNumber] = useState(existingKyc?.idNumber || '');
  const [idDocumentUrl, setIdDocumentUrl] = useState(existingKyc?.idDocumentUrl || '');
  const [idDocumentFileId, setIdDocumentFileId] = useState(existingKyc?.idDocumentFileId || '');
  const [idDocumentName, setIdDocumentName] = useState(existingKyc?.idDocumentName || '');

  const [drivingLicenseUrl, setDrivingLicenseUrl] = useState(existingKyc?.drivingLicenseUrl || '');
  const [drivingLicenseFileId, setDrivingLicenseFileId] = useState(existingKyc?.drivingLicenseFileId || '');
  const [drivingLicenseName, setDrivingLicenseName] = useState(existingKyc?.drivingLicenseName || '');

  const [vehicleDocumentUrl, setVehicleDocumentUrl] = useState(existingKyc?.vehicleDocumentUrl || '');
  const [vehicleDocumentFileId, setVehicleDocumentFileId] = useState(existingKyc?.vehicleDocumentFileId || '');
  const [vehicleDocumentName, setVehicleDocumentName] = useState(existingKyc?.vehicleDocumentName || '');

  const [uploadingSlot, setUploadingSlot] = useState<'photo' | 'id' | 'license' | 'vehicle' | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (existingProfile) {
      setFullName(existingProfile.fullName || defaultName);
      setProfilePhotoUrl(existingProfile.profilePhotoUrl || '');
      setWhatsapp(existingProfile.whatsapp || defaultWhatsapp);
      setStreetAddress(existingProfile.streetAddress || '');
      setCity(existingProfile.city || '');
      setCountry(existingProfile.country || 'South Africa');
      setVehicleType(existingProfile.vehicleType || 'MOTORCYCLE');
      setVehicleRegistration(existingProfile.vehicleRegistration || '');
      setServiceMode(existingProfile.serviceMode || 'ALL_CUSTOMERS');
    }
  }, [existingProfile?.uid, existingProfile?.updatedAt]);

  useEffect(() => {
    if (existingKyc) {
      setIdType(existingKyc.idType || 'National ID');
      setIdNumber(existingKyc.idNumber || '');
      setIdDocumentUrl(existingKyc.idDocumentUrl || '');
      setIdDocumentFileId(existingKyc.idDocumentFileId || '');
      setIdDocumentName(existingKyc.idDocumentName || '');
      setDrivingLicenseUrl(existingKyc.drivingLicenseUrl || '');
      setDrivingLicenseFileId(existingKyc.drivingLicenseFileId || '');
      setDrivingLicenseName(existingKyc.drivingLicenseName || '');
      setVehicleDocumentUrl(existingKyc.vehicleDocumentUrl || '');
      setVehicleDocumentFileId(existingKyc.vehicleDocumentFileId || '');
      setVehicleDocumentName(existingKyc.vehicleDocumentName || '');
    }
  }, [existingKyc?.ownerId, existingKyc?.updatedAt]);

  const linkedEmail = auth.currentUser?.email || existingProfile?.email || defaultEmail;

  const handleUpload = async (slot: 'photo' | 'id' | 'license' | 'vehicle', file: File) => {
    setUploadingSlot(slot);
    setUploadProgress(0);
    setUploadError(null);

    const uid = auth.currentUser?.uid || 'driver';
    const bucket = slot === 'photo' ? 'profile-images' : 'verification-documents';
    const entityType =
      slot === 'photo'
        ? 'driver_profile_photo'
        : slot === 'id'
          ? 'driver_national_id'
          : slot === 'license'
            ? 'driver_license'
            : 'vehicle_registration';

    const existingUrl =
      slot === 'photo'
        ? profilePhotoUrl
        : slot === 'id'
          ? idDocumentUrl
          : slot === 'license'
            ? drivingLicenseUrl
            : vehicleDocumentUrl;

    const res = await cloudStorageService.replaceFile(existingUrl || undefined, file, file.name, bucket, {
      entityId: uid,
      entityType,
      onProgress: setUploadProgress,
    });

    setUploadingSlot(null);
    if (!res.success || !res.url) {
      setUploadError(res.error || 'Upload failed. Please try again.');
      return;
    }

    if (slot === 'photo') {
      setProfilePhotoUrl(res.url);
    } else if (slot === 'id') {
      setIdDocumentUrl(res.url);
      setIdDocumentFileId(res.fileId || '');
      setIdDocumentName(file.name);
    } else if (slot === 'license') {
      setDrivingLicenseUrl(res.url);
      setDrivingLicenseFileId(res.fileId || '');
      setDrivingLicenseName(file.name);
    } else {
      setVehicleDocumentUrl(res.url);
      setVehicleDocumentFileId(res.fileId || '');
      setVehicleDocumentName(file.name);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveMessage(null);

    const res = await saveDriverRegistration({
      fullName,
      profilePhotoUrl,
      whatsapp,
      email: linkedEmail,
      streetAddress,
      city,
      country,
      vehicleType,
      vehicleRegistration,
      serviceMode,
      idType,
      idNumber,
      idDocumentUrl,
      idDocumentFileId,
      idDocumentName,
      drivingLicenseUrl,
      drivingLicenseFileId,
      drivingLicenseName,
      vehicleDocumentUrl,
      vehicleDocumentFileId,
      vehicleDocumentName,
      currency: defaultCurrency,
    });

    setSaving(false);
    if (!res.success || !res.profile) {
      setSaveMessage({ type: 'error', text: res.error || 'Could not submit driver registration.' });
      return;
    }

    setSaveMessage({
      type: 'success',
      text:
        res.profile.verificationStatus === 'APPROVED'
          ? 'Driver profile updated successfully.'
          : 'Driver registration submitted! An administrator will verify your documents before activating your account.',
    });
    onSaved(res.profile);
  };

  const statusMeta = existingProfile
    ? DRIVER_VERIFICATION_STATUS_META[existingProfile.verificationStatus]
    : null;

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white rounded-3xl border border-slate-100 p-5 sm:p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Truck className="w-5 h-5 text-emerald-600" />
            EABAY Delivery Driver Registration &amp; Profile
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Linked directly to your existing EABAY account ({linkedEmail || 'signed in'}). No duplicate account is created.
          </p>
        </div>
        {statusMeta && (
          <span className={`px-3 py-1 rounded-full border text-xs font-black ${statusMeta.badgeClass}`}>
            {statusMeta.label}
          </span>
        )}
      </div>

      {existingProfile?.rejectionReason && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-900 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-black">Administrator Feedback:</p>
            <p className="mt-0.5">{existingProfile.rejectionReason}</p>
          </div>
        </div>
      )}

      {existingProfile?.requestedDocumentsNote && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-black">Additional Documents Requested:</p>
            <p className="mt-0.5">{existingProfile.requestedDocumentsNote}</p>
          </div>
        </div>
      )}

      {/* Partner Arrangement Selection */}
      <div className="space-y-2.5">
        <label className="text-xs font-black uppercase tracking-wider text-slate-600 block">
          Choose Delivery Service Arrangement *
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setServiceMode('PARTNER_ONLY')}
            className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
              serviceMode === 'PARTNER_ONLY'
                ? 'border-emerald-500 bg-emerald-50'
                : 'border-slate-200 bg-slate-50 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center gap-2 font-black text-sm text-slate-900">
              <Building2 className={`w-4 h-4 ${serviceMode === 'PARTNER_ONLY' ? 'text-emerald-600' : 'text-slate-400'}`} />
              Option A — EABAY Partner Only
            </div>
            <p className="text-xs text-slate-600 mt-1">
              Work strictly for EABAY restaurants, shops, and verified partner businesses.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setServiceMode('ALL_CUSTOMERS')}
            className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
              serviceMode === 'ALL_CUSTOMERS'
                ? 'border-emerald-500 bg-emerald-50'
                : 'border-slate-200 bg-slate-50 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center gap-2 font-black text-sm text-slate-900">
              <Users className={`w-4 h-4 ${serviceMode === 'ALL_CUSTOMERS' ? 'text-emerald-600' : 'text-slate-400'}`} />
              Option B — All Customers (Independent)
            </div>
            <p className="text-xs text-slate-600 mt-1">
              Deliver for both everyday customers (point-to-point parcels) and EABAY businesses.
            </p>
          </button>
        </div>
      </div>

      {/* Profile Photo */}
      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-slate-200 overflow-hidden flex items-center justify-center shrink-0 border border-slate-300">
          {profilePhotoUrl ? (
            <img src={profilePhotoUrl} alt="Driver profile" className="w-full h-full object-cover" />
          ) : (
            <Camera className="w-6 h-6 text-slate-400" />
          )}
        </div>
        <div className="flex-1 min-w-[200px]">
          <p className="text-xs font-black text-slate-900">Driver Profile Photo</p>
          <p className="text-[11px] text-slate-500">Shown to customers and partner stores when assigned.</p>
        </div>
        <label className="cursor-pointer px-3.5 py-2 bg-slate-900 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors">
          <Upload className="w-3.5 h-3.5" />
          <span>{uploadingSlot === 'photo' ? 'Uploading...' : profilePhotoUrl ? 'Replace Photo' : 'Upload Photo'}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            disabled={uploadingSlot !== null}
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) void handleUpload('photo', f);
            }}
          />
        </label>
      </div>

      {/* Personal & Contact Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div>
          <label className="font-bold text-slate-600 block mb-1">Full Name *</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your legal full name"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-900 outline-none focus:border-emerald-500"
          />
        </div>
        <div>
          <label className="font-bold text-slate-600 block mb-1">Driver WhatsApp Number *</label>
          <input
            type="tel"
            required
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="e.g. +27 82 000 0000"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-900 outline-none focus:border-emerald-500"
          />
        </div>
        <div>
          <label className="font-bold text-slate-600 block mb-1">Linked Account Email</label>
          <input
            type="email"
            disabled
            value={linkedEmail}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-100 font-medium text-slate-500"
          />
        </div>
        <div>
          <label className="font-bold text-slate-600 block mb-1">Street Address *</label>
          <input
            type="text"
            required
            value={streetAddress}
            onChange={(e) => setStreetAddress(e.target.value)}
            placeholder="Street address & suburb"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-900 outline-none focus:border-emerald-500"
          />
        </div>
        <div>
          <label className="font-bold text-slate-600 block mb-1">City *</label>
          <input
            type="text"
            required
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="City"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-900 outline-none focus:border-emerald-500"
          />
        </div>
        <div>
          <label className="font-bold text-slate-600 block mb-1">Country *</label>
          <input
            type="text"
            required
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            placeholder="Country"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-900 outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Vehicle Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-2 border-t border-slate-100">
        <div>
          <label className="font-bold text-slate-600 block mb-1">Vehicle Type *</label>
          <select
            value={vehicleType}
            onChange={(e) => setVehicleType(e.target.value as DriverVehicleType)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-bold text-slate-900 outline-none focus:border-emerald-500"
          >
            <option value="MOTORCYCLE">Motorcycle / Scooter</option>
            <option value="CAR">Car / Sedan</option>
            <option value="VAN">Van / Panel Truck</option>
            <option value="BICYCLE">Bicycle / E-Bike</option>
            <option value="OTHER">Other</option>
          </select>
        </div>
        <div>
          <label className="font-bold text-slate-600 block mb-1">
            Vehicle Registration # {vehicleType === 'BICYCLE' ? '(Optional)' : '*'}
          </label>
          <input
            type="text"
            required={vehicleType !== 'BICYCLE'}
            value={vehicleRegistration}
            onChange={(e) => setVehicleRegistration(e.target.value)}
            placeholder="Plate / Registration number"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-mono font-bold uppercase text-slate-900 outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Private Identity & Licence Verification */}
      <div className="space-y-4 pt-2 border-t border-slate-100">
        <div className="flex items-start gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-black text-slate-900">Private Identity &amp; Driving Licence</h4>
            <p className="text-[11px] text-slate-500">
              Stored privately and never shown publicly. Only authorized EABAY administrators can inspect these documents.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="font-bold text-slate-600 block mb-1">ID Document Type *</label>
            <select
              value={idType}
              onChange={(e) => setIdType(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-bold text-slate-900 outline-none focus:border-emerald-500"
            >
              <option value="National ID">National ID</option>
              <option value="Passport">Passport</option>
              <option value="Asylum / Refugee Permit">Asylum / Refugee Permit</option>
              <option value="Residence Permit">Residence Permit</option>
            </select>
          </div>
          <div>
            <label className="font-bold text-slate-600 block mb-1">ID / Passport Number *</label>
            <input
              type="text"
              required
              value={idNumber}
              onChange={(e) => setIdNumber(e.target.value)}
              placeholder="Private ID number (admin only)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-mono font-bold text-slate-900 outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <StorageUploadStatus
          uploading={uploadingSlot !== null}
          progress={uploadProgress}
          label="Uploading securely to private storage..."
          error={uploadError}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* ID Upload */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-black text-slate-900">Supporting ID Document *</p>
                  <p className="text-[11px] text-slate-500 truncate">{idDocumentName || (idDocumentUrl ? 'Uploaded' : 'PDF or Image')}</p>
                </div>
              </div>
              <label className="cursor-pointer px-3 py-1.5 bg-slate-900 hover:bg-emerald-600 text-white rounded-xl text-[11px] font-bold shrink-0">
                {uploadingSlot === 'id' ? 'Uploading...' : idDocumentUrl ? 'Replace' : 'Upload'}
                <input
                  type="file"
                  accept=".pdf,image/jpeg,image/png,image/webp"
                  className="hidden"
                  disabled={uploadingSlot !== null}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    if (f) void handleUpload('id', f);
                  }}
                />
              </label>
            </div>
            {idDocumentUrl && (
              <ProtectedFilePreview
                fileUrl={idDocumentUrl}
                filename={idDocumentName || 'driver-id-document'}
                label="ID Document"
                compact
              />
            )}
          </div>

          {/* Driving Licence Upload */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-black text-slate-900">
                    Driving Licence {vehicleType === 'BICYCLE' ? '(Optional)' : '*'}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {drivingLicenseName || (drivingLicenseUrl ? 'Uploaded' : 'PDF or Image')}
                  </p>
                </div>
              </div>
              <label className="cursor-pointer px-3 py-1.5 bg-slate-900 hover:bg-emerald-600 text-white rounded-xl text-[11px] font-bold shrink-0">
                {uploadingSlot === 'license' ? 'Uploading...' : drivingLicenseUrl ? 'Replace' : 'Upload'}
                <input
                  type="file"
                  accept=".pdf,image/jpeg,image/png,image/webp"
                  className="hidden"
                  disabled={uploadingSlot !== null}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    if (f) void handleUpload('license', f);
                  }}
                />
              </label>
            </div>
            {drivingLicenseUrl && (
              <ProtectedFilePreview
                fileUrl={drivingLicenseUrl}
                filename={drivingLicenseName || 'driving-licence'}
                label="Driving Licence"
                compact
              />
            )}
          </div>

          {/* Vehicle Documents Upload */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 md:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Truck className="w-4 h-4 text-indigo-600 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-black text-slate-900">
                    Vehicle Documents / Registration Disc {vehicleType === 'BICYCLE' ? '(Optional)' : '(Recommended / Where Required)'}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {vehicleDocumentName || (vehicleDocumentUrl ? 'Uploaded' : 'Registration certificate, disc, or insurance (PDF or Image)')}
                  </p>
                </div>
              </div>
              <label className="cursor-pointer px-3 py-1.5 bg-slate-900 hover:bg-emerald-600 text-white rounded-xl text-[11px] font-bold shrink-0">
                {uploadingSlot === 'vehicle' ? 'Uploading...' : vehicleDocumentUrl ? 'Replace' : 'Upload'}
                <input
                  type="file"
                  accept=".pdf,image/jpeg,image/png,image/webp"
                  className="hidden"
                  disabled={uploadingSlot !== null}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    if (f) void handleUpload('vehicle', f);
                  }}
                />
              </label>
            </div>
            {vehicleDocumentUrl && (
              <ProtectedFilePreview
                fileUrl={vehicleDocumentUrl}
                filename={vehicleDocumentName || 'vehicle-document'}
                label="Vehicle Document"
                compact
              />
            )}
          </div>
        </div>
      </div>

      {saveMessage && (
        <div
          className={`p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2 ${
            saveMessage.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          {saveMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{saveMessage.text}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <p className="text-[11px] text-slate-500 font-medium">
          Drivers are never activated automatically. Admin review is required before accepting requests.
        </p>
        <button
          type="submit"
          disabled={saving || uploadingSlot !== null}
          className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-black text-xs shadow-sm cursor-pointer transition-colors"
        >
          {saving ? 'Saving Application...' : existingProfile ? 'UPDATE DRIVER APPLICATION' : 'SUBMIT DRIVER APPLICATION'}
        </button>
      </div>
    </form>
  );
};
