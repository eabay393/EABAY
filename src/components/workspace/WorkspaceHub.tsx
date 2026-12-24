import React, { useState, useEffect } from 'react';
import { 
  Video, GraduationCap, HardDrive, Calendar, CheckCircle2, 
  ExternalLink, LogIn, LogOut, Loader2, Sparkles, Plus, 
  Copy, Check, RefreshCw, AlertCircle, ArrowLeft
} from 'lucide-react';
import { 
  signInWithGoogleWorkspace, 
  getWorkspaceAccessToken, 
  logoutWorkspace, 
  createGoogleMeetSpace, 
  listClassroomCourses, 
  listDriveFiles, 
  listCalendarEvents,
  MeetSpace,
  ClassroomCourse,
  DriveFile,
  CalendarEvent,
  WORKSPACE_SCOPES
} from '../../lib/workspace/workspaceService';
import { formatFirebaseAuthError } from '../../lib/authHelpers';
import { isFirebaseConfigured } from '../../lib/firebase';

interface WorkspaceHubProps {
  onBack?: () => void;
  className?: string;
}

export const WorkspaceHub: React.FC<WorkspaceHubProps> = ({ onBack, className = '' }) => {
  const [activeTab, setActiveTab] = useState<'MEET' | 'CLASSROOM' | 'DRIVE' | 'CALENDAR'>('MEET');
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Meet state
  const [isCreatingMeet, setIsCreatingMeet] = useState(false);
  const [createdMeet, setCreatedMeet] = useState<MeetSpace | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Classroom state
  const [courses, setCourses] = useState<ClassroomCourse[]>([]);
  const [isLoadingCourses, setIsLoadingCourses] = useState(false);

  // Drive state
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);

  // Calendar state
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState(false);

  // Check auth state on mount
  useEffect(() => {
    const token = getWorkspaceAccessToken();
    if (token) {
      setIsSignedIn(true);
    }
  }, []);

  const handleSignIn = async () => {
    setErrorMsg(null);
    if (!isFirebaseConfigured) {
      setErrorMsg('Google Workspace sign-in is unavailable in local mode. Connect Firebase to enable Google sign-in.');
      return;
    }
    setIsAuthenticating(true);
    try {
      const { user, accessToken } = await signInWithGoogleWorkspace();
      setIsSignedIn(true);
      setUserEmail(user.email);
      // Auto load tab data
      loadTabData(activeTab, accessToken);
    } catch (err: any) {
      setErrorMsg(formatFirebaseAuthError(err));
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleSignOut = async () => {
    await logoutWorkspace();
    setIsSignedIn(false);
    setUserEmail(null);
    setCreatedMeet(null);
    setCourses([]);
    setFiles([]);
    setEvents([]);
  };

  const loadTabData = async (tab: 'MEET' | 'CLASSROOM' | 'DRIVE' | 'CALENDAR', tokenOverride?: string) => {
    const token = tokenOverride || getWorkspaceAccessToken();
    if (!token) return;

    setErrorMsg(null);
    if (tab === 'CLASSROOM') {
      setIsLoadingCourses(true);
      try {
        const list = await listClassroomCourses(token);
        setCourses(list);
      } catch (err: any) {
        setErrorMsg(err?.message || 'Failed to load Google Classroom courses');
      } finally {
        setIsLoadingCourses(false);
      }
    } else if (tab === 'DRIVE') {
      setIsLoadingFiles(true);
      try {
        const list = await listDriveFiles(token);
        setFiles(list);
      } catch (err: any) {
        setErrorMsg(err?.message || 'Failed to load Google Drive files');
      } finally {
        setIsLoadingFiles(false);
      }
    } else if (tab === 'CALENDAR') {
      setIsLoadingEvents(true);
      try {
        const list = await listCalendarEvents(token);
        setEvents(list);
      } catch (err: any) {
        setErrorMsg(err?.message || 'Failed to load Google Calendar events');
      } finally {
        setIsLoadingEvents(false);
      }
    }
  };

  const handleTabChange = (tab: 'MEET' | 'CLASSROOM' | 'DRIVE' | 'CALENDAR') => {
    setActiveTab(tab);
    if (isSignedIn) {
      loadTabData(tab);
    }
  };

  const handleCreateMeet = async () => {
    setIsCreatingMeet(true);
    setErrorMsg(null);
    try {
      const space = await createGoogleMeetSpace();
      setCreatedMeet(space);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to create Google Meet space');
    } finally {
      setIsCreatingMeet(false);
    }
  };

  const handleCopyMeetLink = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className={`space-y-6 max-w-5xl mx-auto p-4 sm:p-6 text-left ${className}`}>
      
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-[#032319] text-white border border-emerald-500/30 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            {onBack && (
              <button 
                onClick={onBack}
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors mr-1 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[11px] font-bold uppercase tracking-wider">
              Google Workspace Hub
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black font-display text-white tracking-tight">
            Integrated Workspace Services
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
            Access Google Meet conferences, Google Classroom courses, Google Drive documents, and Calendar scheduling directly inside EABAY.
          </p>
        </div>

        {/* Authentication State Button */}
        <div>
          {isSignedIn ? (
            <div className="flex items-center gap-2">
              <div className="px-3 py-1.5 rounded-xl bg-slate-800/90 border border-slate-700 text-xs text-slate-300 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="truncate max-w-[160px] font-medium">{userEmail || 'Connected'}</span>
              </div>
              <button
                onClick={handleSignOut}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Disconnect</span>
              </button>
            </div>
          ) : (
            <button
              onClick={handleSignIn}
              disabled={isAuthenticating}
              className="px-5 py-2.5 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs shadow-lg transition-all flex items-center gap-2.5 cursor-pointer disabled:opacity-70"
            >
              {isAuthenticating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                  <span>Connecting...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" viewBox="0 0 48 48">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                  </svg>
                  <span>Connect Google Workspace</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-xs font-bold text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Workspace Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          onClick={() => handleTabChange('MEET')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'MEET'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Video className="w-4 h-4" />
          <span>Google Meet</span>
        </button>

        <button
          onClick={() => handleTabChange('CLASSROOM')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'CLASSROOM'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Google Classroom</span>
        </button>

        <button
          onClick={() => handleTabChange('DRIVE')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'DRIVE'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <HardDrive className="w-4 h-4" />
          <span>Google Drive</span>
        </button>

        <button
          onClick={() => handleTabChange('CALENDAR')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'CALENDAR'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Google Calendar</span>
        </button>
      </div>

      {/* Authentication Prompt if not signed in */}
      {!isSignedIn ? (
        <div className="p-8 sm:p-12 text-center rounded-3xl bg-slate-50 border border-slate-200/80 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-sm">
            <Sparkles className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-black text-slate-900 font-display">
              Connect Google Workspace to Continue
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Authenticate with Google to start Google Meet video calls, manage Classroom education spaces, and organize receipts in Google Drive.
            </p>
          </div>
          <button
            onClick={handleSignIn}
            disabled={isAuthenticating}
            className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
          >
            {isAuthenticating ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
            <span>Sign in with Google</span>
          </button>
        </div>
      ) : (
        <div>
          {/* TAB 1: GOOGLE MEET */}
          {activeTab === 'MEET' && (
            <div className="space-y-6">
              <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                      <Video className="w-5 h-5 text-emerald-600" />
                      <span>Instant Google Meet Video Conference</span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Create live virtual spaces for teacher sessions, driver interviews, or merchant business reviews.
                    </p>
                  </div>
                  <button
                    onClick={handleCreateMeet}
                    disabled={isCreatingMeet}
                    className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {isCreatingMeet ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Plus className="w-4 h-4" />
                    )}
                    <span>New Meeting Space</span>
                  </button>
                </div>

                {createdMeet && (
                  <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-3 animate-in fade-in">
                    <div className="flex items-center gap-2 text-emerald-800 font-black text-xs">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Meeting Space Created Successfully</span>
                    </div>

                    <div className="p-3 bg-white rounded-xl border border-emerald-100 flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-slate-800 truncate">
                        {createdMeet.meetingUri}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => handleCopyMeetLink(createdMeet.meetingUri)}
                          className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
                        >
                          {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedLink ? 'Copied' : 'Copy'}</span>
                        </button>
                        <a
                          href={createdMeet.meetingUri}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 transition-all"
                        >
                          <span>Join Call</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>

                    {createdMeet.meetingCode && (
                      <p className="text-[11px] text-slate-600 font-medium">
                        Meeting Code: <strong className="font-mono text-slate-900">{createdMeet.meetingCode}</strong>
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: GOOGLE CLASSROOM */}
          {activeTab === 'CLASSROOM' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-emerald-600" />
                    <span>Google Classroom Courses</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Language school courses and verified educational spaces.
                  </p>
                </div>
                <button
                  onClick={() => loadTabData('CLASSROOM')}
                  disabled={isLoadingCourses}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                  title="Refresh courses"
                >
                  <RefreshCw className={`w-4 h-4 ${isLoadingCourses ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {isLoadingCourses ? (
                <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-100">
                  <Loader2 className="w-6 h-6 animate-spin text-emerald-600 mx-auto mb-2" />
                  <span className="text-xs text-slate-500">Loading Google Classroom courses...</span>
                </div>
              ) : courses.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {courses.map(course => (
                    <div key={course.id} className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 shadow-sm transition-all space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-black text-sm text-slate-900">{course.name}</span>
                        {course.courseState && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase">
                            {course.courseState}
                          </span>
                        )}
                      </div>
                      {course.section && (
                        <p className="text-xs text-slate-500 font-medium">{course.section}</p>
                      )}
                      {course.alternateLink && (
                        <a
                          href={course.alternateLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:underline pt-1"
                        >
                          <span>Open in Classroom</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                  <GraduationCap className="w-8 h-8 text-slate-400 mx-auto" />
                  <p className="text-xs font-bold text-slate-600">No active Google Classroom courses found.</p>
                  <p className="text-[11px] text-slate-400">Join or create a course in Google Classroom to display it here.</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: GOOGLE DRIVE */}
          {activeTab === 'DRIVE' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                    <HardDrive className="w-5 h-5 text-emerald-600" />
                    <span>Google Drive Files &amp; Receipts</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Browse order documents, invoices, and payment slip attachments.
                  </p>
                </div>
                <button
                  onClick={() => loadTabData('DRIVE')}
                  disabled={isLoadingFiles}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                  title="Refresh files"
                >
                  <RefreshCw className={`w-4 h-4 ${isLoadingFiles ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {isLoadingFiles ? (
                <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-100">
                  <Loader2 className="w-6 h-6 animate-spin text-emerald-600 mx-auto mb-2" />
                  <span className="text-xs text-slate-500">Loading files from Google Drive...</span>
                </div>
              ) : files.length > 0 ? (
                <div className="space-y-2">
                  {files.map(file => (
                    <div key={file.id} className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 flex items-center justify-between gap-3 transition-all">
                      <div className="flex items-center gap-3 truncate">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                          <HardDrive className="w-4 h-4 text-emerald-600" />
                        </div>
                        <div className="truncate">
                          <span className="font-bold text-xs text-slate-900 block truncate">{file.name}</span>
                          <span className="text-[10px] text-slate-400 font-mono block">{file.mimeType}</span>
                        </div>
                      </div>
                      {file.webViewLink && (
                        <a
                          href={file.webViewLink}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-600 hover:text-white text-slate-700 text-xs font-bold flex items-center gap-1 transition-all shrink-0"
                        >
                          <span>Open</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                  <HardDrive className="w-8 h-8 text-slate-400 mx-auto" />
                  <p className="text-xs font-bold text-slate-600">No files found in Google Drive.</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: GOOGLE CALENDAR */}
          {activeTab === 'CALENDAR' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-emerald-600" />
                    <span>Upcoming Google Calendar Events</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Track scheduled catering orders, deliveries, and merchant reviews.
                  </p>
                </div>
                <button
                  onClick={() => loadTabData('CALENDAR')}
                  disabled={isLoadingEvents}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                  title="Refresh calendar"
                >
                  <RefreshCw className={`w-4 h-4 ${isLoadingEvents ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {isLoadingEvents ? (
                <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-100">
                  <Loader2 className="w-6 h-6 animate-spin text-emerald-600 mx-auto mb-2" />
                  <span className="text-xs text-slate-500">Loading Google Calendar events...</span>
                </div>
              ) : events.length > 0 ? (
                <div className="space-y-2">
                  {events.map(event => (
                    <div key={event.id} className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 flex items-center justify-between gap-3 transition-all">
                      <div>
                        <span className="font-black text-xs text-slate-900 block">{event.summary || 'Scheduled Event'}</span>
                        <span className="text-[11px] text-slate-500 mt-0.5 block">
                          {event.start?.dateTime ? new Date(event.start.dateTime).toLocaleString() : (event.start?.date || 'All Day')}
                        </span>
                      </div>
                      {event.htmlLink && (
                        <a
                          href={event.htmlLink}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-600 hover:text-white text-slate-700 text-xs font-bold flex items-center gap-1 transition-all shrink-0"
                        >
                          <span>Calendar</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                  <Calendar className="w-8 h-8 text-slate-400 mx-auto" />
                  <p className="text-xs font-bold text-slate-600">No upcoming calendar events found.</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

    </div>
  );
};
