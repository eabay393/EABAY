import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  GraduationCap,
  BookOpen,
  Building2,
  Users,
  Upload,
  Loader2,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  Globe,
  Mail,
  Trash2,
  Plus,
  KeyRound,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { auth } from '../lib/firebase';
import { sendPasswordRecoveryEmail } from '../lib/firebaseAuth';
import { cloudStorageService } from '../lib/storage/cloudStorageService';
import {
  buildSafeWhatsAppUrl,
  getSafeExternalHref,
  isSafeImageUrl,
  normalizeSafeExternalUrl,
  validateMeetingUrl,
} from '../lib/businessUrls';
import {
  SchoolAnnouncement,
  SchoolProfile,
  SchoolRoleType,
  createSchoolAnnouncement,
  deleteSchoolAnnouncement,
  fetchEDigitalProfile,
  fetchSchoolAnnouncements,
  fetchSchoolProfiles,
  saveEDigitalProfile,
  saveSchoolProfile,
} from '../lib/eDigitalService';

export const EabaySchoolView: React.FC = () => {
  const user = useAppStore((s) => s.user);
  const currentLocation = useAppStore((s) => s.currentLocation);
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const setAuthModalOpen = useAppStore((s) => s.setAuthModalOpen);

  const [roleTab, setRoleTab] = useState<SchoolRoleType>('student');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [schools, setSchools] = useState<SchoolProfile[]>([]);
  const [announcements, setAnnouncements] = useState<SchoolAnnouncement[]>([]);

  // Student & Teacher shared unified profile fields (linked to single Firebase account)
  const [fullName, setFullName] = useState('');
  const [photoURL, setPhotoURL] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [streetAddress, setStreetAddress] = useState('');
  const [schoolNameAffil, setSchoolNameAffil] = useState('');
  const [gradeOrLevel, setGradeOrLevel] = useState('');
  const [subjects, setSubjects] = useState('');
  const [qualifications, setQualifications] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');

  // School institutional profile fields
  const [instName, setInstName] = useState('');
  const [instLogo, setInstLogo] = useState('');
  const [instCover, setInstCover] = useState('');
  const [instDesc, setInstDesc] = useState('');
  const [instAddress, setInstAddress] = useState('');
  const [instCity, setInstCity] = useState('');
  const [instCountry, setInstCountry] = useState('');
  const [instPhone, setInstPhone] = useState('');
  const [instWhatsapp, setInstWhatsapp] = useState('');
  const [instEmail, setInstEmail] = useState('');
  const [instWebsite, setInstWebsite] = useState('');
  const [instCurriculum, setInstCurriculum] = useState('');
  const [teacherEntryName, setTeacherEntryName] = useState('');
  const [teacherEntrySubject, setTeacherEntrySubject] = useState('');
  const [teachersList, setTeachersList] = useState<Array<{ name: string; subject: string; email?: string }>>([]);

  // Announcement composer (Teacher & School)
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annCategory, setAnnCategory] = useState<SchoolAnnouncement['category']>('Notice');
  const [annMeetingUrl, setAnnMeetingUrl] = useState('');

  const loadAll = async (force = false) => {
    setLoading(true);
    setError(null);
    try {
      const [schoolDocs, annDocs] = await Promise.all([
        fetchSchoolProfiles(force),
        fetchSchoolAnnouncements(force),
      ]);
      setSchools(schoolDocs);
      setAnnouncements(annDocs);

      if (user?.uid) {
        const prof = await fetchEDigitalProfile(user.uid);
        if (prof?.schoolRole) setRoleTab(prof.schoolRole);
        setFullName(prof?.fullName || user.displayName || '');
        setPhotoURL(prof?.photoURL || user.photoURL || '');
        setWhatsapp(prof?.whatsapp || user.whatsapp || user.phone || '');
        setStreetAddress(prof?.streetAddress || user.address || '');
        setSchoolNameAffil(prof?.schoolName || '');
        setGradeOrLevel(prof?.gradeOrLevel || '');
        setSubjects(prof?.subjects || '');
        setQualifications(prof?.qualifications || '');
        setCity(prof?.city || currentLocation?.city || '');
        setCountry(prof?.country || currentLocation?.country || '');

        const mySchool = schoolDocs.find((s) => s.ownerId === user.uid);
        if (mySchool) {
          setInstName(mySchool.name);
          setInstLogo(mySchool.logoUrl || '');
          setInstCover(mySchool.coverUrl || '');
          setInstDesc(mySchool.description || '');
          setInstAddress(mySchool.address || '');
          setInstCity(mySchool.city || '');
          setInstCountry(mySchool.country || '');
          setInstPhone(mySchool.phone || '');
          setInstWhatsapp(mySchool.whatsapp || '');
          setInstEmail(mySchool.email || user.email || '');
          setInstWebsite(mySchool.website || '');
          setInstCurriculum(mySchool.curriculum || '');
          setTeachersList(Array.isArray(mySchool.teachers) ? mySchool.teachers : []);
        } else {
          setInstEmail(user.email || '');
          setInstCity(currentLocation?.city || '');
          setInstCountry(currentLocation?.country || '');
        }
      }
    } catch (err: any) {
      setError(err?.message || 'Could not load EABAY School data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, [user?.uid]);

  const mySchool = useMemo(
    () => (user?.uid ? schools.find((s) => s.ownerId === user.uid) : undefined),
    [schools, user?.uid]
  );

  const handleUpload = async (
    file: File,
    target: 'avatar' | 'logo' | 'cover',
    bucket: 'profile-images' | 'business-banners'
  ) => {
    if (!auth.currentUser) {
      setAuthModalOpen(true);
      return;
    }
    setUploading(target);
    setError(null);
    const res = await cloudStorageService.uploadFile(file, file.name, bucket, {
      entityId: user?.uid,
      entityType: `school_${target}`,
    });
    setUploading(null);
    if (!res.success || !res.url) {
      setError(res.error || 'Could not upload image.');
      return;
    }
    if (target === 'avatar') setPhotoURL(res.url);
    else if (target === 'logo') setInstLogo(res.url);
    else setInstCover(res.url);
    setNotice('Image uploaded to Cloudflare R2.');
    setTimeout(() => setNotice(null), 3000);
  };

  const handleSavePersonProfile = async (role: SchoolRoleType) => {
    if (!user?.uid) {
      setAuthModalOpen(true);
      return;
    }
    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await saveEDigitalProfile({
        fullName,
        email: user.email,
        photoURL,
        whatsapp,
        streetAddress,
        city,
        country,
        schoolRole: role,
        schoolName: schoolNameAffil,
        gradeOrLevel,
        subjects,
        qualifications,
      });
      setNotice(`${role === 'student' ? 'Student' : 'Teacher'} profile saved to your EABAY account.`);
      setTimeout(() => setNotice(null), 3500);
    } catch (err: any) {
      setError(err?.message || 'Could not save profile.');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!user?.email) return;
    const res = await sendPasswordRecoveryEmail(user.email);
    if (res.ok) setNotice(`Password reset link sent to ${user.email}.`);
    else setError(res.error || 'Could not send password reset email.');
  };

  const handleSaveSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.uid) {
      setAuthModalOpen(true);
      return;
    }
    if (!instName.trim()) {
      setError('School name is required.');
      return;
    }
    const cleanWebsite = normalizeSafeExternalUrl(instWebsite);
    if (cleanWebsite === null) {
      setError('Please enter a valid school website URL (https://...).');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await saveSchoolProfile({
        id: mySchool?.id || `school_${user.uid}`,
        name: instName.trim(),
        logoUrl: instLogo,
        coverUrl: instCover,
        description: instDesc.trim(),
        address: instAddress.trim(),
        city: instCity.trim(),
        country: instCountry.trim(),
        phone: instPhone.trim(),
        whatsapp: instWhatsapp.trim(),
        email: instEmail.trim(),
        website: cleanWebsite || '',
        curriculum: instCurriculum.trim(),
        teachers: teachersList,
      });
      await saveEDigitalProfile({ schoolRole: 'school', schoolName: instName.trim() });
      await loadAll(true);
      setNotice('School institutional profile saved!');
      setTimeout(() => setNotice(null), 3500);
    } catch (err: any) {
      setError(err?.message || 'Could not save school profile.');
    } finally {
      setSaving(false);
    }
  };

  const handlePostAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.uid) {
      setAuthModalOpen(true);
      return;
    }
    if (!annTitle.trim() || !annContent.trim()) return;
    const meetingCheck = validateMeetingUrl(annMeetingUrl);
    if (!meetingCheck.valid) {
      setError(meetingCheck.error || 'Invalid meeting link.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await createSchoolAnnouncement({
        schoolId: mySchool?.id,
        authorName: roleTab === 'school' ? instName || user.displayName || 'School' : fullName || user.displayName || 'Teacher',
        authorRole: roleTab,
        title: annTitle.trim(),
        content: annContent.trim(),
        category: annCategory,
        meetingUrl: meetingCheck.url,
      });
      setAnnTitle('');
      setAnnContent('');
      setAnnMeetingUrl('');
      await loadAll(true);
      setNotice('Announcement published.');
      setTimeout(() => setNotice(null), 3000);
    } catch (err: any) {
      setError(err?.message || 'Could not publish announcement.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24 lg:pb-12">
      {/* Banner */}
      <div className="bg-gradient-to-br from-blue-700 via-indigo-800 to-slate-900 text-white pt-6 pb-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto space-y-5">
          <button
            type="button"
            onClick={() => setActiveTab('e_digital')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-100 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to E-DIGITAL
          </button>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/25 text-blue-200 text-[10px] font-black uppercase tracking-widest">
                <GraduationCap className="w-3.5 h-3.5" /> EABAY School
              </span>
              <h1 className="text-3xl sm:text-4xl font-black font-display tracking-tight">
                Connected Education Platform
              </h1>
              <p className="text-blue-100 text-xs sm:text-sm max-w-2xl font-medium">
                One Firebase account for Student, Teacher, and School dashboards — manage profiles, school directories, announcements, and educational communication securely.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { id: 'student', label: 'Student', icon: BookOpen },
                { id: 'teacher', label: 'Teacher', icon: Users },
                { id: 'school', label: 'School', icon: Building2 },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setRoleTab(tab.id as SchoolRoleType)}
                    className={`px-4 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                      roleTab === tab.id ? 'bg-white text-slate-950 shadow-sm' : 'bg-white/15 hover:bg-white/25 text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" /> {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 -mt-6 space-y-6">
        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {notice && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {!user ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-3">
            <GraduationCap className="w-10 h-10 text-blue-600 mx-auto" />
            <h2 className="text-lg font-black text-slate-900">Sign in once to access EABAY School</h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Use your existing EABAY login — you never need a separate school account.
            </p>
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black cursor-pointer"
            >
              Sign In with EABAY
            </button>
          </div>
        ) : loading ? (
          <div className="py-12 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Active Role Profile / Dashboard */}
            <div className="lg:col-span-2 space-y-6">
              {(roleTab === 'student' || roleTab === 'teacher') && (
                <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-xl font-black text-slate-900 font-display">
                        {roleTab === 'student' ? 'Student Education Profile' : 'Teacher Profile & Details'}
                      </h2>
                      <p className="text-xs text-slate-500">Linked to your existing account: {user.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handlePasswordReset()}
                      className="px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5" /> Reset Password
                    </button>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="w-18 h-18 w-[72px] h-[72px] rounded-2xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                      {isSafeImageUrl(photoURL) ? (
                        <img src={photoURL} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-lg font-black text-slate-400">{(fullName || 'U').charAt(0).toUpperCase()}</span>
                      )}
                    </div>
                    <label className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer">
                      {uploading === 'avatar' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                      <span>{uploading === 'avatar' ? 'Uploading...' : 'Upload Photo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.target.value = '';
                          if (f) void handleUpload(f, 'avatar', 'profile-images');
                        }}
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full Name" className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                    <input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="WhatsApp Number" className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                    <input value={streetAddress} onChange={(e) => setStreetAddress(e.target.value)} placeholder="Street Address" className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                    <input value={schoolNameAffil} onChange={(e) => setSchoolNameAffil(e.target.value)} placeholder="School Name / Affiliation" className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                    {roleTab === 'student' ? (
                      <input value={gradeOrLevel} onChange={(e) => setGradeOrLevel(e.target.value)} placeholder="Grade / Program / Level" className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium sm:col-span-2" />
                    ) : (
                      <>
                        <input value={subjects} onChange={(e) => setSubjects(e.target.value)} placeholder="Subjects Taught (e.g., Math, Physics)" className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                        <input value={qualifications} onChange={(e) => setQualifications(e.target.value)} placeholder="Qualifications / Experience" className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                      </>
                    )}
                    <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                    <input value={country} onChange={(e) => setCountry(e.target.value)} placeholder="Country" className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                  </div>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleSavePersonProfile(roleTab)}
                    className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black cursor-pointer disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : `Save ${roleTab === 'student' ? 'Student' : 'Teacher'} Profile`}
                  </button>
                </div>
              )}

              {roleTab === 'school' && (
                <form onSubmit={handleSaveSchool} className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
                  <div className="h-36 bg-slate-900 relative overflow-hidden">
                    {isSafeImageUrl(instCover) ? (
                      <img src={instCover} alt="School cover" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-blue-900 to-slate-900" />
                    )}
                    <label className="absolute top-3 right-3 px-3 py-1.5 bg-white text-slate-900 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shadow">
                      {uploading === 'cover' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                      <span>{instCover ? 'Replace Cover' : 'Upload Cover'}</span>
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void handleUpload(f, 'cover', 'business-banners'); }} />
                    </label>
                    <div className="absolute bottom-3 left-4 flex items-center gap-3">
                      <div className="w-16 h-16 rounded-2xl bg-white border-2 border-white shadow overflow-hidden flex items-center justify-center">
                        {isSafeImageUrl(instLogo) ? (
                          <img src={instLogo} alt="Logo" className="w-full h-full object-cover" />
                        ) : (
                          <Building2 className="w-6 h-6 text-slate-400" />
                        )}
                      </div>
                      <label className="px-3 py-1.5 bg-white/95 text-slate-900 rounded-xl text-[11px] font-black cursor-pointer shadow">
                        {instLogo ? 'Change Logo' : 'Upload Logo'}
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void handleUpload(f, 'logo', 'profile-images'); }} />
                      </label>
                    </div>
                  </div>

                  <div className="p-6 space-y-4">
                    <h2 className="text-xl font-black text-slate-900 font-display">School Institutional Profile</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <input required value={instName} onChange={(e) => setInstName(e.target.value)} placeholder="School Name *" className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium sm:col-span-2" />
                      <textarea rows={3} value={instDesc} onChange={(e) => setInstDesc(e.target.value)} placeholder="About the school, mission & programs..." className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium sm:col-span-2" />
                      <input value={instAddress} onChange={(e) => setInstAddress(e.target.value)} placeholder="Street Address" className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                      <input value={instCurriculum} onChange={(e) => setInstCurriculum(e.target.value)} placeholder="Curriculum (e.g., National, Cambridge)" className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                      <input value={instCity} onChange={(e) => setInstCity(e.target.value)} placeholder="City" className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                      <input value={instCountry} onChange={(e) => setInstCountry(e.target.value)} placeholder="Country" className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                      <input value={instPhone} onChange={(e) => setInstPhone(e.target.value)} placeholder="Phone Number" className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                      <input value={instWhatsapp} onChange={(e) => setInstWhatsapp(e.target.value)} placeholder="WhatsApp Number" className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                      <input type="email" value={instEmail} onChange={(e) => setInstEmail(e.target.value)} placeholder="School Email" className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                      <input value={instWebsite} onChange={(e) => setInstWebsite(e.target.value)} placeholder="Website (https://...)" className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                    </div>

                    {/* Teachers Roster */}
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                      <span className="text-xs font-black text-slate-800 block">Teachers &amp; Staff ({teachersList.length})</span>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input value={teacherEntryName} onChange={(e) => setTeacherEntryName(e.target.value)} placeholder="Teacher Name" className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs" />
                        <input value={teacherEntrySubject} onChange={(e) => setTeacherEntrySubject(e.target.value)} placeholder="Subject" className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs" />
                        <button
                          type="button"
                          onClick={() => {
                            if (!teacherEntryName.trim()) return;
                            setTeachersList((prev) => [...prev, { name: teacherEntryName.trim(), subject: teacherEntrySubject.trim() || 'General' }]);
                            setTeacherEntryName('');
                            setTeacherEntrySubject('');
                          }}
                          className="px-3 py-2 bg-slate-900 text-white rounded-xl text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add
                        </button>
                      </div>
                      {teachersList.map((tc, i) => (
                        <div key={`${tc.name}-${i}`} className="flex items-center justify-between text-xs bg-white px-3 py-2 rounded-xl border border-slate-200">
                          <span className="font-bold text-slate-800">{tc.name} <span className="font-normal text-slate-500">— {tc.subject}</span></span>
                          <button type="button" onClick={() => setTeachersList((prev) => prev.filter((_, idx) => idx !== i))} className="text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      ))}
                    </div>

                    <button type="submit" disabled={saving} className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black cursor-pointer disabled:opacity-50">
                      {saving ? 'Saving...' : 'Save School Profile'}
                    </button>
                  </div>
                </form>
              )}

              {/* Teacher / School Announcement Composer */}
              {(roleTab === 'teacher' || roleTab === 'school') && (
                <form onSubmit={handlePostAnnouncement} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-3">
                  <h3 className="text-base font-black text-slate-900">Publish Announcement or Resource</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input required value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} placeholder="Title" className="sm:col-span-2 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                    <select value={annCategory} onChange={(e) => setAnnCategory(e.target.value as any)} className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold">
                      <option value="Notice">Notice</option>
                      <option value="Academic">Academic</option>
                      <option value="Event">Event</option>
                      <option value="Resource">Resource</option>
                    </select>
                  </div>
                  <textarea required rows={3} value={annContent} onChange={(e) => setAnnContent(e.target.value)} placeholder="Share class updates, exam schedules, or learning resources..." className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                  <input value={annMeetingUrl} onChange={(e) => setAnnMeetingUrl(e.target.value)} placeholder="Optional Zoom / Google Meet URL (https://...)" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                  <button type="submit" disabled={saving} className="px-5 py-2.5 bg-slate-900 hover:bg-blue-600 text-white rounded-xl text-xs font-black cursor-pointer">
                    Publish Notice
                  </button>
                </form>
              )}

              {/* School Notices Feed */}
              <div className="space-y-3">
                <h3 className="text-base font-black text-slate-900">School Notices &amp; Resources ({announcements.length})</h3>
                {announcements.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200 p-6 text-xs text-slate-500 text-center">
                    No announcements published yet.
                  </div>
                ) : (
                  announcements.map((a) => {
                    const mHref = getSafeExternalHref(a.meetingUrl);
                    return (
                      <div key={a.id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-[10px] font-black uppercase text-blue-700">{a.category} • {a.authorRole}</span>
                            <h4 className="text-sm font-black text-slate-900">{a.title}</h4>
                            <p className="text-[11px] font-bold text-slate-400">By {a.authorName}</p>
                          </div>
                          {a.ownerId === user.uid && (
                            <button type="button" onClick={async () => { await deleteSchoolAnnouncement(a.id); setAnnouncements((prev) => prev.filter((x) => x.id !== a.id)); }} className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 whitespace-pre-wrap">{a.content}</p>
                        {mHref && (
                          <a href={mHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-black text-blue-700 hover:underline">
                            <Globe className="w-3.5 h-3.5" /> Open External Meeting Link
                          </a>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right: Registered Schools Directory */}
            <aside className="space-y-4">
              <h3 className="text-base font-black text-slate-900">Schools Directory ({schools.length})</h3>
              {schools.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-6 text-xs text-slate-500 text-center">
                  No schools registered yet. Switch to the School tab to register your institution.
                </div>
              ) : (
                schools.map((sch) => {
                  const wa = buildSafeWhatsAppUrl(sch.whatsapp, `Hello ${sch.name}, I found your school on EABAY School.`);
                  const web = getSafeExternalHref(sch.website);
                  return (
                    <div key={sch.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                      {isSafeImageUrl(sch.coverUrl) && (
                        <img src={sch.coverUrl} alt={sch.name} className="w-full h-24 object-cover" />
                      )}
                      <div className="p-4 space-y-2">
                        <div className="flex items-center gap-2.5">
                          <div className="w-10 h-10 rounded-xl bg-blue-50 overflow-hidden flex items-center justify-center shrink-0">
                            {isSafeImageUrl(sch.logoUrl) ? (
                              <img src={sch.logoUrl} alt={sch.name} className="w-full h-full object-cover" />
                            ) : (
                              <Building2 className="w-5 h-5 text-blue-600" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-sm font-black text-slate-900 truncate">{sch.name}</h4>
                            <p className="text-[11px] text-slate-500 truncate">{[sch.city, sch.country].filter(Boolean).join(', ')}</p>
                          </div>
                        </div>
                        {sch.description && <p className="text-xs text-slate-600 line-clamp-2">{sch.description}</p>}
                        {sch.curriculum && <p className="text-[11px] font-bold text-blue-700">Curriculum: {sch.curriculum}</p>}
                        <div className="flex flex-wrap gap-2 pt-1">
                          {wa && (
                            <a href={wa} target="_blank" rel="noopener noreferrer" className="px-2.5 py-1.5 bg-[#25D366] text-white rounded-lg text-[11px] font-black inline-flex items-center gap-1">
                              <MessageCircle className="w-3 h-3" /> WhatsApp
                            </a>
                          )}
                          {sch.email && (
                            <a href={`mailto:${sch.email}`} className="px-2.5 py-1.5 bg-slate-100 text-slate-800 rounded-lg text-[11px] font-bold inline-flex items-center gap-1">
                              <Mail className="w-3 h-3" /> Email
                            </a>
                          )}
                          {web && (
                            <a href={web} target="_blank" rel="noopener noreferrer" className="px-2.5 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-[11px] font-bold inline-flex items-center gap-1">
                              <Globe className="w-3 h-3" /> Website
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};
