import React, { useState } from 'react';
import { 
  X, User, Mail, Phone, MapPin, Globe, Briefcase, 
  GraduationCap, Plus, Trash2, CheckCircle2, FileText, Upload
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

interface JobSeekerProfileModalProps {
  onClose: () => void;
}

export const JobSeekerProfileModal: React.FC<JobSeekerProfileModalProps> = ({ onClose }) => {
  const { currentJobSeekerProfile, updateJobSeekerProfile } = useAppStore();

  const [fullName, setFullName] = useState(currentJobSeekerProfile?.fullName || '');
  const [headline, setHeadline] = useState(currentJobSeekerProfile?.headline || '');
  const [bio, setBio] = useState(currentJobSeekerProfile?.bio || '');
  const [email, setEmail] = useState(currentJobSeekerProfile?.email || '');
  const [phone, setPhone] = useState(currentJobSeekerProfile?.phone || '');
  const [city, setCity] = useState(currentJobSeekerProfile?.location?.city || '');
  const [country, setCountry] = useState(currentJobSeekerProfile?.location?.country || '');
  const [portfolioUrl, setPortfolioUrl] = useState(currentJobSeekerProfile?.portfolioUrl || '');
  const [skills, setSkills] = useState<string[]>(currentJobSeekerProfile?.skills || []);
  const [newSkill, setNewSkill] = useState('');

  const [experiences, setExperiences] = useState(currentJobSeekerProfile?.experience || []);
  const [newExpTitle, setNewExpTitle] = useState('');
  const [newExpCompany, setNewExpCompany] = useState('');
  const [newExpPeriod, setNewExpPeriod] = useState('');

  const [educations, setEducations] = useState(currentJobSeekerProfile?.education || []);
  const [newEduDegree, setNewEduDegree] = useState('');
  const [newEduSchool, setNewEduSchool] = useState('');
  const [newEduYear, setNewEduYear] = useState('');

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleAddSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const handleAddExperience = () => {
    if (newExpTitle.trim() && newExpCompany.trim()) {
      setExperiences([
        ...experiences,
        {
          id: `exp-${Date.now()}`,
          title: newExpTitle.trim(),
          company: newExpCompany.trim(),
          period: newExpPeriod.trim() || '2024 - Present'
        }
      ]);
      setNewExpTitle('');
      setNewExpCompany('');
      setNewExpPeriod('');
    }
  };

  const handleRemoveExperience = (id: string) => {
    setExperiences(experiences.filter((e) => e.id !== id));
  };

  const handleAddEducation = () => {
    if (newEduDegree.trim() && newEduSchool.trim()) {
      setEducations([
        ...educations,
        {
          id: `edu-${Date.now()}`,
          degree: newEduDegree.trim(),
          school: newEduSchool.trim(),
          year: newEduYear.trim() || '2025'
        }
      ]);
      setNewEduDegree('');
      setNewEduSchool('');
      setNewEduYear('');
    }
  };

  const handleRemoveEducation = (id: string) => {
    setEducations(educations.filter((e) => e.id !== id));
  };

  const handleSave = () => {
    updateJobSeekerProfile({
      fullName: fullName.trim(),
      headline: headline.trim(),
      bio: bio.trim(),
      email: email.trim(),
      phone: phone.trim(),
      location: {
        city: city.trim() || 'Global',
        country: country.trim() || 'Remote'
      },
      portfolioUrl: portfolioUrl.trim(),
      skills,
      experience: experiences,
      education: educations
    });

    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
      <div className="bg-white w-full max-w-2xl max-h-[92vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <span className="text-[11px] font-black uppercase tracking-wider text-blue-600 block">
              Candidate Profile
            </span>
            <h2 className="text-xl font-black text-slate-900">Job Seeker Profile</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-2xl bg-white border border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 text-slate-700 space-y-5">
          
          {savedSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Profile updated successfully!</span>
            </div>
          )}

          {/* Basic Details */}
          <div className="space-y-3">
            <h3 className="font-black text-slate-900 text-sm">Personal & Contact Info</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Legal Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Professional Title</label>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="e.g. Senior Video Editor & Colorist"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Country</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Professional Bio / Summary</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Brief summary of your creative background, work ethic, and career aspirations..."
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Portfolio / Showreel URL</label>
              <input
                type="url"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://behance.net/username or https://vimeo.com/username"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-blue-500"
              />
            </div>
          </div>

          {/* Skills Section */}
          <div className="pt-3 border-t border-slate-100 space-y-3">
            <h3 className="font-black text-slate-900 text-sm">Skills & Specializations</h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                placeholder="Add skill (e.g. DaVinci Resolve, Motion Design, React)"
                className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-blue-500"
              />
              <button
                type="button"
                onClick={handleAddSkill}
                className="px-4 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl hover:bg-blue-500 transition-all flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {skills.map((skill, index) => (
                <span
                  key={index}
                  className="bg-slate-100 text-slate-800 text-xs font-semibold px-3 py-1 rounded-xl flex items-center gap-1.5 border border-slate-200"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    className="text-slate-400 hover:text-red-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Work Experience */}
          <div className="pt-3 border-t border-slate-100 space-y-3">
            <h3 className="font-black text-slate-900 text-sm">Work Experience</h3>
            <div className="space-y-2">
              {experiences.map((exp) => (
                <div key={exp.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-black text-slate-900 block">{exp.title}</span>
                    <span className="text-slate-500">{exp.company} • {exp.period}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveExperience(exp.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-slate-200/50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
              <input
                type="text"
                value={newExpTitle}
                onChange={(e) => setNewExpTitle(e.target.value)}
                placeholder="Role / Title"
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
              />
              <input
                type="text"
                value={newExpCompany}
                onChange={(e) => setNewExpCompany(e.target.value)}
                placeholder="Company / Client"
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newExpPeriod}
                  onChange={(e) => setNewExpPeriod(e.target.value)}
                  placeholder="2023 - 2025"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddExperience}
                  className="px-3 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold shrink-0 hover:bg-slate-800"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Education */}
          <div className="pt-3 border-t border-slate-100 space-y-3">
            <h3 className="font-black text-slate-900 text-sm">Education & Certifications</h3>
            <div className="space-y-2">
              {educations.map((edu) => (
                <div key={edu.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-black text-slate-900 block">{edu.degree}</span>
                    <span className="text-slate-500">{edu.school} • {edu.year}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveEducation(edu.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-slate-200/50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
              <input
                type="text"
                value={newEduDegree}
                onChange={(e) => setNewEduDegree(e.target.value)}
                placeholder="Degree / Certificate"
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
              />
              <input
                type="text"
                value={newEduSchool}
                onChange={(e) => setNewEduSchool(e.target.value)}
                placeholder="Institution / School"
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newEduYear}
                  onChange={(e) => setNewEduYear(e.target.value)}
                  placeholder="Graduation Year"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddEducation}
                  className="px-3 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold shrink-0 hover:bg-slate-800"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-white flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 rounded-xl transition-all"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
          >
            Save Profile
          </button>
        </div>

      </div>
    </div>
  );
};
