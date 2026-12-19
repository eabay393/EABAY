import React, { useState } from 'react';
import { 
  X, CheckCircle2, Upload, FileText, AlertCircle, Send, 
  ArrowRight, ArrowLeft, ShieldCheck, User, Mail, Phone, 
  Globe, Briefcase, Sparkles
} from 'lucide-react';
import { Job, JobApplication } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { cloudStorageService } from '../../lib/storage/cloudStorageService';

interface JobApplicationModalProps {
  job: Job;
  onClose: () => void;
  onSuccess: (application: JobApplication) => void;
}

export const JobApplicationModal: React.FC<JobApplicationModalProps> = ({
  job,
  onClose,
  onSuccess
}) => {
  const { user, currentJobSeekerProfile, submitJobApplication } = useAppStore();

  // Multi-step flow: 1: Info & Resume, 2: Cover Letter & Portfolio, 3: Review & Confirm, 4: Success
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Form State
  const [applicantName, setApplicantName] = useState(user?.name || currentJobSeekerProfile?.fullName || '');
  const [applicantEmail, setApplicantEmail] = useState(user?.email || currentJobSeekerProfile?.email || '');
  const [applicantPhone, setApplicantPhone] = useState(user?.phone || currentJobSeekerProfile?.phone || '');
  
  const [resumeMode, setResumeMode] = useState<'FILE' | 'TEXT'>('FILE');
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeFileName, setResumeFileName] = useState<string>(
    currentJobSeekerProfile?.resumeFileName || ''
  );
  const [resumeUrl, setResumeUrl] = useState<string>(
    currentJobSeekerProfile?.resumeUrl || ''
  );
  const [resumeText, setResumeText] = useState(
    currentJobSeekerProfile?.resumeText || ''
  );
  
  const [coverLetter, setCoverLetter] = useState(
    `Dear Hiring Team at ${job.companyName},\n\nI am writing to express my strong interest in the ${job.title} role. With my background in ${job.skills?.slice(0, 3).join(', ') || job.category}, I am confident I can make an immediate positive contribution to your team.\n\nThank you for considering my application.`
  );
  const [portfolioUrl, setPortfolioUrl] = useState(currentJobSeekerProfile?.portfolioUrl || '');
  const [additionalInfo, setAdditionalInfo] = useState('');
  
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedApplication, setSubmittedApplication] = useState<JobApplication | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 15 * 1024 * 1024) {
        setErrorMessage('File size must be under 15MB');
        return;
      }
      setResumeFile(file);
      setResumeFileName(file.name);
      setResumeUrl('');
      setErrorMessage(null);
    }
  };

  const handleNextToStep2 = () => {
    if (!applicantName.trim() || !applicantEmail.trim()) {
      setErrorMessage('Please provide your full name and email address');
      return;
    }
    if (resumeMode === 'FILE' && !resumeFileName) {
      setErrorMessage('Please upload or attach your resume / CV document');
      return;
    }
    if (resumeMode === 'TEXT' && !resumeText.trim()) {
      setErrorMessage('Please paste or write your resume overview');
      return;
    }
    setErrorMessage(null);
    setStep(2);
  };

  const handleNextToStep3 = () => {
    setErrorMessage(null);
    setStep(3);
  };

  const handleFinalSubmit = async () => {
    if (!isConfirmed) {
      setErrorMessage('Please check the confirmation box before submitting');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    let uploadedResumeUrl = resumeUrl;
    if (resumeMode === 'FILE' && resumeFile) {
      const uploadRes = await cloudStorageService.uploadFile(
        resumeFile,
        resumeFile.name,
        'resumes',
        job.id
      );
      if (!uploadRes.success || !uploadRes.url) {
        setIsSubmitting(false);
        setErrorMessage(uploadRes.error || 'Resume upload failed. Please sign in and use a PDF or image file.');
        return;
      }
      uploadedResumeUrl = uploadRes.url;
      setResumeUrl(uploadRes.url);
    }

    const newApp: JobApplication = {
      id: `app-${Date.now()}`,
      jobId: job.id,
      jobTitle: job.title,
      employerId: job.employerId,
      companyName: job.companyName,
      userId: user?.id || 'guest-user-1',
      applicantName: applicantName.trim(),
      applicantEmail: applicantEmail.trim(),
      applicantPhone: applicantPhone.trim() || undefined,
      resumeUrl: resumeMode === 'FILE' ? (uploadedResumeUrl || undefined) : undefined,
      resumeFileName: resumeMode === 'FILE' ? resumeFileName : undefined,
      resumeText: resumeMode === 'TEXT' ? resumeText.trim() : undefined,
      coverLetter: coverLetter.trim() || undefined,
      portfolioUrl: portfolioUrl.trim() || undefined,
      additionalInfo: additionalInfo.trim() || undefined,
      status: 'APPLIED',
      appliedAt: Date.now(),
      updatedAt: Date.now()
    };

    submitJobApplication(newApp);
    setSubmittedApplication(newApp);
    setIsSubmitting(false);
    setStep(4);
    onSuccess(newApp);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
      <div className="bg-white w-full max-w-2xl max-h-[94vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-[11px] font-black uppercase text-blue-600 tracking-wider">
                Apply for position
              </span>
              <span className="text-slate-300">•</span>
              <span className="text-xs text-slate-500 font-bold">{job.companyName}</span>
            </div>
            <h2 className="text-lg font-black text-slate-900">{job.title}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-2xl bg-white border border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Progress Stepper (Steps 1-3) */}
        {step !== 4 && (
          <div className="bg-white border-b border-slate-100 px-6 py-3 flex items-center justify-between text-xs font-bold">
            <div className={`flex items-center gap-2 ${step >= 1 ? 'text-blue-600' : 'text-slate-400'}`}>
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step >= 1 ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
                1
              </span>
              <span>Contact & CV</span>
            </div>
            <div className="w-8 h-0.5 bg-slate-200"></div>
            <div className={`flex items-center gap-2 ${step >= 2 ? 'text-blue-600' : 'text-slate-400'}`}>
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step >= 2 ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
                2
              </span>
              <span>Cover Letter</span>
            </div>
            <div className="w-8 h-0.5 bg-slate-200"></div>
            <div className={`flex items-center gap-2 ${step === 3 ? 'text-blue-600' : 'text-slate-400'}`}>
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step === 3 ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
                3
              </span>
              <span>Review & Confirm</span>
            </div>
          </div>
        )}

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 text-slate-700 space-y-4">
          
          {errorMessage && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-xs font-bold text-red-600 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* STEP 1: CONTACT & RESUME */}
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in">
              <div className="space-y-3">
                <h3 className="font-black text-slate-900 text-base">Candidate Information</h3>
                
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                  <div className="relative">
                    <User className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                    <input
                      type="text"
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      placeholder="Your legal full name"
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                      <input
                        type="email"
                        value={applicantEmail}
                        onChange={(e) => setApplicantEmail(e.target.value)}
                        placeholder="you@domain.com"
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                    <div className="relative">
                      <Phone className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                      <input
                        type="tel"
                        value={applicantPhone}
                        onChange={(e) => setApplicantPhone(e.target.value)}
                        placeholder="+251 91 123 4567"
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Resume Selection */}
              <div className="space-y-3 pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <h3 className="font-black text-slate-900 text-base">Curriculum Vitae / Resume *</h3>
                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setResumeMode('FILE')}
                      className={`px-3 py-1 rounded-lg transition-all ${resumeMode === 'FILE' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
                    >
                      Attach File
                    </button>
                    <button
                      type="button"
                      onClick={() => setResumeMode('TEXT')}
                      className={`px-3 py-1 rounded-lg transition-all ${resumeMode === 'TEXT' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
                    >
                      Text CV
                    </button>
                  </div>
                </div>

                {resumeMode === 'FILE' ? (
                  <div>
                    <div className="p-4 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50 hover:bg-slate-100/60 transition-all text-center">
                      <input
                        type="file"
                        id="cvFileInput"
                        accept=".pdf,image/jpeg,image/png,image/webp"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      <label htmlFor="cvFileInput" className="cursor-pointer block">
                        <Upload className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                        <span className="font-bold text-xs text-slate-800 block">
                          {resumeFileName ? 'Selected: ' + resumeFileName : 'Upload PDF or Document Image (Max 15MB)'}
                        </span>
                        <span className="text-[11px] text-slate-400 mt-1 block">
                          Click to browse from your device
                        </span>
                      </label>
                    </div>

                    {resumeFileName && (
                      <div className="mt-2 p-2.5 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between text-xs font-bold text-blue-900">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-blue-600" />
                          <span>{resumeFileName}</span>
                        </div>
                        <span className="text-[10px] bg-blue-100 px-2 py-0.5 rounded text-blue-700">Ready</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    <textarea
                      rows={6}
                      value={resumeText}
                      onChange={(e) => setResumeText(e.target.value)}
                      placeholder="Paste your resume summary, work experience history, education, and technical competencies here..."
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-blue-500 font-mono"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 2: COVER LETTER & PORTFOLIO */}
          {step === 2 && (
            <div className="space-y-4 animate-in fade-in">
              <div>
                <h3 className="font-black text-slate-900 text-base mb-1">Cover Letter</h3>
                <p className="text-xs text-slate-500 mb-2">
                  Highlight why your skills make you the ideal match for {job.title}.
                </p>
                <textarea
                  rows={7}
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-blue-500 leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Portfolio / Work Samples URL
                </label>
                <div className="relative">
                  <Globe className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="url"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    placeholder="https://vimeo.com/yourname or https://github.com/yourname"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Additional Notes (Optional)
                </label>
                <input
                  type="text"
                  value={additionalInfo}
                  onChange={(e) => setAdditionalInfo(e.target.value)}
                  placeholder="Earliest availability date, notice period, or relocation requirements"
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-blue-500"
                />
              </div>
            </div>
          )}

          {/* STEP 3: REVIEW & CONFIRM */}
          {step === 3 && (
            <div className="space-y-4 animate-in fade-in">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                <h3 className="font-black text-slate-900 text-sm flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-blue-600" />
                  Review Application Details
                </h3>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 font-bold block">Position:</span>
                    <span className="font-black text-slate-900">{job.title}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold block">Company:</span>
                    <span className="font-black text-slate-900">{job.companyName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold block">Applicant Name:</span>
                    <span className="font-black text-slate-900">{applicantName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold block">Email:</span>
                    <span className="font-black text-slate-900">{applicantEmail}</span>
                  </div>
                  {applicantPhone && (
                    <div>
                      <span className="text-slate-400 font-bold block">Phone:</span>
                      <span className="font-black text-slate-900">{applicantPhone}</span>
                    </div>
                  )}
                  <div>
                    <span className="text-slate-400 font-bold block">Resume:</span>
                    <span className="font-black text-slate-900">
                      {resumeMode === 'FILE' ? resumeFileName : 'Text Resume Attached'}
                    </span>
                  </div>
                </div>

                {portfolioUrl && (
                  <div className="pt-2 border-t border-slate-200 text-xs">
                    <span className="text-slate-400 font-bold block">Portfolio:</span>
                    <span className="font-medium text-blue-600 break-all">{portfolioUrl}</span>
                  </div>
                )}
              </div>

              {/* Explicit Mandatory Confirmation Checkbox */}
              <div className="p-4 bg-blue-50/60 border border-blue-200 rounded-2xl">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isConfirmed}
                    onChange={(e) => setIsConfirmed(e.target.checked)}
                    className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500 mt-0.5 cursor-pointer"
                  />
                  <div className="text-xs">
                    <span className="font-black text-slate-900 block">
                      I confirm that all submitted information is accurate and authentic.
                    </span>
                    <span className="text-slate-600 leading-relaxed block mt-0.5">
                      By submitting, I authorize {job.companyName} to review my application, resume, and portfolio for this role.
                    </span>
                  </div>
                </label>
              </div>
            </div>
          )}

          {/* STEP 4: SUCCESS CONFIRMATION */}
          {step === 4 && (
            <div className="py-8 text-center space-y-4 animate-in zoom-in-95">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-black text-slate-900 text-2xl">Application Submitted!</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                  Your application for <strong className="text-slate-800">{job.title}</strong> has been received by <strong className="text-slate-800">{job.companyName}</strong>.
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 max-w-md mx-auto text-left text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Application ID:</span>
                  <span className="font-mono font-bold text-slate-800">{submittedApplication?.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Initial Status:</span>
                  <span className="font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                    APPLIED
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Confirmation Sent To:</span>
                  <span className="font-bold text-slate-800">{applicantEmail}</span>
                </div>
              </div>

              <div className="pt-4">
                <button
                  onClick={onClose}
                  className="w-full max-w-xs py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-md transition-all"
                >
                  Done & Close
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Footer Navigation (Steps 1-3) */}
        {step !== 4 && (
          <div className="p-4 sm:p-5 border-t border-slate-100 bg-white flex items-center justify-between">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s - 1) as any)}
                className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-xs font-bold text-slate-500 hover:text-slate-800 rounded-xl transition-all"
              >
                Cancel
              </button>
            )}

            {step === 1 && (
              <button
                type="button"
                onClick={handleNextToStep2}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-1.5"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {step === 2 && (
              <button
                type="button"
                onClick={handleNextToStep3}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-1.5"
              >
                Review Application <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {step === 3 && (
              <button
                type="button"
                onClick={handleFinalSubmit}
                disabled={!isConfirmed || isSubmitting}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-1.5"
              >
                {isSubmitting ? (
                  'Submitting...'
                ) : (
                  <>
                    <Send className="w-4 h-4" /> Submit Application
                  </>
                )}
              </button>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
