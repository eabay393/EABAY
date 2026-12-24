import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  Flag,
  Heart,
  Image as ImageIcon,
  Loader2,
  MapPin,
  MessageCircle,
  Navigation,
  Newspaper,
  Send,
  Share2,
  ShieldAlert,
  Trash2,
  UserCheck,
  UserPlus,
  Video,
  X,
  EyeOff,
  Eye,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { auth } from '../lib/firebase';
import { cloudStorageService } from '../lib/storage/cloudStorageService';
import { validateMeetingUrl } from '../lib/businessUrls';
import {
  addNewsComment,
  createNewsPost,
  deleteNewsPost,
  fetchEDigitalProfile,
  fetchMyFollows,
  fetchNewsComments,
  fetchNewsPosts,
  reportNewsPost,
  saveEDigitalProfile,
  toggleFollowUser,
  toggleLikeNewsPost,
  updateNewsPostModeration,
  type EDigitalUserProfile,
  type MeetingPrivacy,
  type NewsCategory,
  type NewsComment,
  type NewsPost,
} from '../lib/eDigitalService';

const NEWS_CATEGORIES: NewsCategory[] = [
  'Local',
  'Community',
  'Business',
  'Education',
  'Tech',
  'Jobs',
  'Events',
  'Announcements',
];

function formatTimeAgo(ts: number): string {
  const diff = Math.max(0, Date.now() - ts);
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(ts).toLocaleDateString();
}

export const EabayNewsView: React.FC = () => {
  const { user, setActiveTab, setAuthModalOpen, currentLocation, isAdminVerified } = useAppStore();
  const uid = auth.currentUser?.uid || user?.uid || '';

  const [tab, setTab] = useState<'feed' | 'profile' | 'moderation'>('feed');
  const [feedScope, setFeedScope] = useState<'all' | 'following' | 'nearby'>('all');
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory | 'ALL'>('ALL');
  const [cityFilter, setCityFilter] = useState<string>(currentLocation?.city || '');
  const [geoLabel, setGeoLabel] = useState<string>('');
  const [geoLoading, setGeoLoading] = useState(false);

  const [posts, setPosts] = useState<NewsPost[]>([]);
  const [followingIds, setFollowingIds] = useState<string[]>([]);
  const [profile, setProfile] = useState<EDigitalUserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Composer state
  const [content, setContent] = useState('');
  const [postCategory, setPostCategory] = useState<NewsCategory>('Community');
  const [postCity, setPostCity] = useState(currentLocation?.city || '');
  const [postCountry, setPostCountry] = useState(currentLocation?.country || '');
  const [postMeetingUrl, setPostMeetingUrl] = useState('');
  const [postMeetingPrivacy, setPostMeetingPrivacy] = useState<MeetingPrivacy>('PUBLIC');
  const [postImageUrl, setPostImageUrl] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [publishing, setPublishing] = useState(false);

  // Profile editor state
  const [profName, setProfName] = useState('');
  const [profBio, setProfBio] = useState('');
  const [profCity, setProfCity] = useState('');
  const [profCountry, setProfCountry] = useState('');
  const [profPhoto, setProfPhoto] = useState('');
  const [profMeetingUrl, setProfMeetingUrl] = useState('');
  const [profMeetingPrivacy, setProfMeetingPrivacy] = useState<MeetingPrivacy>('PUBLIC');
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // Comments drawer state
  const [openCommentsPost, setOpenCommentsPost] = useState<NewsPost | null>(null);
  const [comments, setComments] = useState<NewsComment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [sendingComment, setSendingComment] = useState(false);

  // Report modal state
  const [reportPostTarget, setReportPostTarget] = useState<NewsPost | null>(null);
  const [reportReason, setReportReason] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);

  const loadAll = async (force = false) => {
    setLoading(true);
    try {
      const [loadedPosts, loadedFollows, loadedProfile] = await Promise.all([
        fetchNewsPosts(force),
        uid ? fetchMyFollows(uid) : Promise.resolve([]),
        uid ? fetchEDigitalProfile(uid) : Promise.resolve(null),
      ]);
      setPosts(loadedPosts);
      setFollowingIds(loadedFollows);
      if (loadedProfile) {
        setProfile(loadedProfile);
        setProfName(loadedProfile.fullName || user?.displayName || '');
        setProfBio(loadedProfile.bio || '');
        setProfCity(loadedProfile.city || currentLocation?.city || '');
        setProfCountry(loadedProfile.country || currentLocation?.country || '');
        setProfPhoto(loadedProfile.photoURL || user?.photoURL || '');
        setProfMeetingUrl(loadedProfile.meetingUrl || '');
        setProfMeetingPrivacy(loadedProfile.meetingPrivacy || 'PUBLIC');
        if (!postCity && loadedProfile.city) setPostCity(loadedProfile.city);
        if (!postCountry && loadedProfile.country) setPostCountry(loadedProfile.country);
      } else if (user) {
        setProfName(user.displayName || user.name || '');
        setProfCity(currentLocation?.city || '');
        setProfCountry(currentLocation?.country || '');
        setProfPhoto(user.photoURL || '');
      }
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Unable to load EABAY News feed.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll(false);
  }, [uid]);

  const requireSignedIn = () => {
    if (!auth.currentUser?.uid) {
      setAuthModalOpen(true);
      setFeedback({ type: 'error', text: 'Please sign in with your EABAY account to participate.' });
      return false;
    }
    return true;
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>, target: 'post' | 'avatar') => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !requireSignedIn()) return;
    if (!file.type.startsWith('image/')) {
      setFeedback({ type: 'error', text: 'Please select a JPG, PNG, or WEBP image.' });
      return;
    }
    if (target === 'post') setUploadingImage(true);
    else setUploadingAvatar(true);
    setFeedback(null);
    try {
      const res = await cloudStorageService.uploadFile(
        file,
        file.name,
        target === 'post' ? 'media' : 'profile-images'
      );
      if (!res.success || !res.url) {
        throw new Error(res.error || 'Image upload failed. Please try again.');
      }
      if (target === 'post') setPostImageUrl(res.url);
      else setProfPhoto(res.url);
      setFeedback({ type: 'success', text: 'Image uploaded to EABAY Cloud Storage.' });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Could not upload image.' });
    } finally {
      if (target === 'post') setUploadingImage(false);
      else setUploadingAvatar(false);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireSignedIn()) return;
    if (!content.trim() && !postImageUrl) {
      setFeedback({ type: 'error', text: 'Write a post or attach a photo first.' });
      return;
    }

    let validatedMeetingUrl = '';
    if (postMeetingUrl.trim()) {
      const check = validateMeetingUrl(postMeetingUrl);
      if (!check.valid) {
        setFeedback({ type: 'error', text: check.error || 'Enter a valid https:// meeting URL.' });
        return;
      }
      validatedMeetingUrl = check.url;
    }

    setPublishing(true);
    setFeedback(null);
    try {
      const authorName =
        profile?.fullName || user?.displayName || user?.name || auth.currentUser?.displayName || 'EABAY Member';
      const authorPhotoURL = profile?.photoURL || user?.photoURL || auth.currentUser?.photoURL || '';
      const created = await createNewsPost({
        authorName,
        authorPhotoURL,
        category: postCategory,
        content: content.trim(),
        imageUrl: postImageUrl || '',
        city: postCity.trim() || currentLocation?.city || '',
        country: postCountry.trim() || currentLocation?.country || '',
        meetingUrl: validatedMeetingUrl,
        meetingPrivacy: validatedMeetingUrl ? postMeetingPrivacy : 'PUBLIC',
      });
      setPosts((prev) => [created, ...prev]);
      setContent('');
      setPostImageUrl('');
      setPostMeetingUrl('');
      setFeedback({ type: 'success', text: 'Your post is live on EABAY News.' });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Failed to publish post.' });
    } finally {
      setPublishing(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireSignedIn()) return;

    let validatedMeetingUrl = '';
    if (profMeetingUrl.trim()) {
      const check = validateMeetingUrl(profMeetingUrl);
      if (!check.valid) {
        setFeedback({ type: 'error', text: check.error || 'Enter a valid https:// meeting URL.' });
        return;
      }
      validatedMeetingUrl = check.url;
    }

    setSavingProfile(true);
    setFeedback(null);
    try {
      const saved = await saveEDigitalProfile({
        fullName: profName.trim(),
        bio: profBio.trim(),
        city: profCity.trim(),
        country: profCountry.trim(),
        photoURL: profPhoto.trim(),
        meetingUrl: validatedMeetingUrl,
        meetingPrivacy: profMeetingPrivacy,
      });
      setProfile(saved);
      setFeedback({ type: 'success', text: 'News profile saved to your EABAY account.' });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Failed to save profile.' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleToggleLike = async (post: NewsPost) => {
    if (!requireSignedIn()) return;
    try {
      const updated = await toggleLikeNewsPost(post);
      setPosts((prev) => prev.map((p) => (p.id === post.id ? updated : p)));
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Could not update like.' });
    }
  };

  const handleToggleFollow = async (targetUid: string) => {
    if (!requireSignedIn() || targetUid === uid) return;
    const isFollowing = followingIds.includes(targetUid);
    try {
      const next = await toggleFollowUser(targetUid, isFollowing);
      setFollowingIds((prev) => (next ? [...new Set([...prev, targetUid])] : prev.filter((id) => id !== targetUid)));
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Could not update follow status.' });
    }
  };

  const handleOpenComments = async (post: NewsPost) => {
    setOpenCommentsPost(post);
    setComments([]);
    setCommentsLoading(true);
    try {
      const list = await fetchNewsComments(post.id);
      setComments(list);
    } finally {
      setCommentsLoading(false);
    }
  };

  const handleSendComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!openCommentsPost || !commentText.trim() || !requireSignedIn()) return;
    setSendingComment(true);
    try {
      const created = await addNewsComment({
        post: openCommentsPost,
        authorName: profile?.fullName || user?.displayName || user?.name || 'EABAY Member',
        authorPhotoURL: profile?.photoURL || user?.photoURL || '',
        text: commentText.trim(),
      });
      setComments((prev) => [...prev, created]);
      setCommentText('');
      setPosts((prev) =>
        prev.map((p) =>
          p.id === openCommentsPost.id ? { ...p, commentCount: (p.commentCount || 0) + 1 } : p
        )
      );
      setOpenCommentsPost((prev) => (prev ? { ...prev, commentCount: (prev.commentCount || 0) + 1 } : prev));
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Failed to post comment.' });
    } finally {
      setSendingComment(false);
    }
  };

  const handleShare = async (post: NewsPost) => {
    const shareText = `${post.authorName} on EABAY News: ${post.content.slice(0, 140)}`;
    const shareUrl = `${window.location.origin}/?tab=eabay_news`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'EABAY News', text: shareText, url: shareUrl });
      } else {
        await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
        setFeedback({ type: 'success', text: 'Post link copied to clipboard.' });
      }
    } catch {
      // User dismissed native share sheet
    }
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportPostTarget || !reportReason.trim() || !requireSignedIn()) return;
    setSubmittingReport(true);
    try {
      await reportNewsPost(reportPostTarget.id, reportReason.trim());
      setFeedback({ type: 'success', text: 'Report submitted for administrator review.' });
      setReportPostTarget(null);
      setReportReason('');
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Could not submit report.' });
    } finally {
      setSubmittingReport(false);
    }
  };

  const handleModerate = async (post: NewsPost, status: 'ACTIVE' | 'HIDDEN') => {
    try {
      await updateNewsPostModeration(post.id, status);
      setPosts((prev) => prev.map((p) => (p.id === post.id ? { ...p, status } : p)));
      setFeedback({ type: 'success', text: `Post marked as ${status}.` });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Moderation update failed.' });
    }
  };

  const handleDeletePost = async (post: NewsPost) => {
    try {
      await deleteNewsPost(post.id);
      setPosts((prev) => prev.filter((p) => p.id !== post.id));
      setFeedback({ type: 'success', text: 'Post removed.' });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Could not delete post.' });
    }
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setFeedback({ type: 'error', text: 'Location access is not supported by this browser. Enter your city instead.' });
      return;
    }
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoLabel(`${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)}`);
        if (!cityFilter && currentLocation?.city) {
          setCityFilter(currentLocation.city);
        }
        setFeedScope('nearby');
        setGeoLoading(false);
      },
      () => {
        setGeoLoading(false);
        setFeedback({ type: 'error', text: 'Location permission denied. Filter Nearby News by typing your city.' });
      },
      { timeout: 8000 }
    );
  };

  const visiblePosts = useMemo(() => {
    return posts.filter((p) => {
      if (tab !== 'moderation' && p.status === 'HIDDEN' && p.authorId !== uid && !isAdminVerified) return false;
      if (selectedCategory !== 'ALL' && p.category !== selectedCategory) return false;
      if (feedScope === 'following' && !followingIds.includes(p.authorId) && p.authorId !== uid) return false;
      if (feedScope === 'nearby' && cityFilter.trim()) {
        const needle = cityFilter.trim().toLowerCase();
        const matchesCity = (p.city || '').toLowerCase().includes(needle);
        const matchesCountry = (p.country || '').toLowerCase().includes(needle);
        if (!matchesCity && !matchesCountry) return false;
      }
      return true;
    });
  }, [posts, tab, uid, isAdminVerified, selectedCategory, feedScope, followingIds, cityFilter]);

  const canViewMeetingLink = (post: NewsPost) => {
    if (!post.meetingUrl) return false;
    const privacy = post.meetingPrivacy || 'PUBLIC';
    if (privacy === 'PUBLIC') return true;
    if (post.authorId === uid || isAdminVerified) return true;
    if (privacy === 'FOLLOWERS' && followingIds.includes(post.authorId)) return true;
    return false;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-sm">
        <button
          type="button"
          onClick={() => setActiveTab('e_digital')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white mb-4 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to E-DIGITAL
        </button>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center shrink-0">
              <Newspaper className="w-6 h-6 text-blue-300" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">EABAY News</h1>
              <p className="text-sm text-slate-300 mt-1">
                Community updates, local stories, business posts, and verified Zoom or Google Meet event links.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void loadAll(true)}
            className="self-start sm:self-center inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-6">
          <button
            type="button"
            onClick={() => setTab('feed')}
            className={`px-4 py-2 rounded-xl text-xs font-black cursor-pointer transition-colors ${
              tab === 'feed' ? 'bg-white text-slate-900' : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            News Feed
          </button>
          <button
            type="button"
            onClick={() => setTab('profile')}
            className={`px-4 py-2 rounded-xl text-xs font-black cursor-pointer transition-colors ${
              tab === 'profile' ? 'bg-white text-slate-900' : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            My Profile
          </button>
          {isAdminVerified && (
            <button
              type="button"
              onClick={() => setTab('moderation')}
              className={`px-4 py-2 rounded-xl text-xs font-black cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                tab === 'moderation' ? 'bg-amber-400 text-slate-950' : 'bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" /> Moderation ({posts.length})
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <div
          className={`px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between gap-3 border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <span>{feedback.text}</span>
          <button type="button" onClick={() => setFeedback(null)} className="cursor-pointer opacity-70 hover:opacity-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* PROFILE TAB */}
      {tab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
          <div>
            <h2 className="text-lg font-black text-slate-900">Your EABAY News Profile</h2>
            <p className="text-xs text-slate-500 mt-1">
              Connected to your single EABAY Firebase account. Updates are saved directly to your profile.
            </p>
          </div>

          {!uid ? (
            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 text-center space-y-3">
              <p className="text-sm font-bold text-slate-700">Sign in to manage your EABAY News profile.</p>
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-black cursor-pointer"
              >
                Sign In / Create Account
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                  {profPhoto ? (
                    <img src={profPhoto} alt="Profile avatar" className="w-full h-full object-cover" />
                  ) : (
                    <Camera className="w-6 h-6 text-slate-400" />
                  )}
                </div>
                <div className="space-y-1.5">
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer hover:bg-slate-800">
                    {uploadingAvatar ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
                    {uploadingAvatar ? 'Uploading...' : 'Upload Profile Photo'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => void handleUploadImage(e, 'avatar')}
                    />
                  </label>
                  <p className="text-[11px] text-slate-500">Stored securely in EABAY Cloudflare R2 storage.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Display Name</label>
                  <input
                    type="text"
                    value={profName}
                    onChange={(e) => setProfName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    value={profCity}
                    onChange={(e) => setProfCity(e.target.value)}
                    placeholder="e.g. Johannesburg"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Country</label>
                  <input
                    type="text"
                    value={profCountry}
                    onChange={(e) => setProfCountry(e.target.value)}
                    placeholder="e.g. South Africa"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Default Meeting Link Privacy</label>
                  <select
                    value={profMeetingPrivacy}
                    onChange={(e) => setProfMeetingPrivacy(e.target.value as MeetingPrivacy)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
                  >
                    <option value="PUBLIC">Public (everyone)</option>
                    <option value="FOLLOWERS">Followers only</option>
                    <option value="REQUEST">By request (private)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Bio</label>
                <textarea
                  rows={3}
                  value={profBio}
                  onChange={(e) => setProfBio(e.target.value)}
                  placeholder="Share a short note about what you post or represent."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Optional External Meeting Link (Zoom, Google Meet, Teams, Webex, Jitsi)
                </label>
                <input
                  type="url"
                  value={profMeetingUrl}
                  onChange={(e) => setProfMeetingUrl(e.target.value)}
                  placeholder="https://meet.google.com/..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Must start with https://. Links open directly in your meeting app — EABAY does not host built-in video calls.
                </p>
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer disabled:opacity-50"
              >
                {savingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                Save Profile
              </button>
            </>
          )}
        </form>
      )}

      {/* FEED & MODERATION TABS */}
      {(tab === 'feed' || tab === 'moderation') && (
        <>
          {tab === 'feed' && (
            <>
              {/* Composer */}
              <form onSubmit={handleCreatePost} className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-black text-slate-900">Share a News Update</h2>
                  <select
                    value={postCategory}
                    onChange={(e) => setPostCategory(e.target.value as NewsCategory)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold bg-slate-50 text-slate-800"
                  >
                    {NEWS_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <textarea
                  rows={3}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Post a community announcement, local update, job alert, or event..."
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50/70 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                />

                {postImageUrl && (
                  <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                    <img src={postImageUrl} alt="Post attachment" className="w-full max-h-72 object-cover" />
                    <button
                      type="button"
                      onClick={() => setPostImageUrl('')}
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-slate-900/80 text-white hover:bg-slate-900 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={postCity}
                    onChange={(e) => setPostCity(e.target.value)}
                    placeholder="City (for Nearby News)"
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <input
                    type="text"
                    value={postCountry}
                    onChange={(e) => setPostCountry(e.target.value)}
                    placeholder="Country"
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <input
                    type="url"
                    value={postMeetingUrl}
                    onChange={(e) => setPostMeetingUrl(e.target.value)}
                    placeholder="Optional Zoom / Google Meet https:// link"
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <select
                    value={postMeetingPrivacy}
                    onChange={(e) => setPostMeetingPrivacy(e.target.value as MeetingPrivacy)}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  >
                    <option value="PUBLIC">Meeting link: Public</option>
                    <option value="FOLLOWERS">Meeting link: Followers only</option>
                    <option value="REQUEST">Meeting link: Private / by request</option>
                  </select>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer">
                    {uploadingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImageIcon className="w-4 h-4" />}
                    {uploadingImage ? 'Uploading photo...' : 'Add Photo'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => void handleUploadImage(e, 'post')}
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={publishing || uploadingImage}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black cursor-pointer disabled:opacity-50"
                  >
                    {publishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    Publish Post
                  </button>
                </div>
              </form>

              {/* Scope & Nearby Filter */}
              <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  {(['all', 'following', 'nearby'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setFeedScope(s)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-black cursor-pointer ${
                        feedScope === s ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {s === 'all' ? 'All News' : s === 'following' ? `Following (${followingIds.length})` : 'Nearby News'}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={handleUseMyLocation}
                    disabled={geoLoading}
                    className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-bold cursor-pointer"
                  >
                    {geoLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Navigation className="w-3.5 h-3.5" />}
                    {geoLabel ? `GPS On (${geoLabel})` : 'Use My Location'}
                  </button>
                </div>

                {feedScope === 'nearby' && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                    <input
                      type="text"
                      value={cityFilter}
                      onChange={(e) => setCityFilter(e.target.value)}
                      placeholder="Filter by city or country..."
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>
                )}

                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('ALL')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold shrink-0 cursor-pointer ${
                      selectedCategory === 'ALL' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    All Topics
                  </button>
                  {NEWS_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold shrink-0 cursor-pointer ${
                        selectedCategory === cat ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Posts Feed */}
          {loading ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-10 flex items-center justify-center gap-2 text-sm font-bold text-slate-500">
              <Loader2 className="w-5 h-5 animate-spin" /> Loading EABAY News...
            </div>
          ) : visiblePosts.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-2">
              <Newspaper className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-sm font-black text-slate-800">No news posts match this filter yet.</p>
              <p className="text-xs text-slate-500">Be the first to share a real local update above.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {visiblePosts.map((post) => {
                const liked = Boolean(uid && post.likedBy?.includes(uid));
                const isAuthor = Boolean(uid && post.authorId === uid);
                const isFollowing = followingIds.includes(post.authorId);
                const meetingCheck = post.meetingUrl ? validateMeetingUrl(post.meetingUrl) : null;
                const showMeeting = Boolean(meetingCheck?.valid && canViewMeetingLink(post));

                return (
                  <article
                    key={post.id}
                    className={`bg-white rounded-3xl border p-5 sm:p-6 shadow-sm space-y-4 ${
                      post.status === 'HIDDEN' ? 'border-amber-300 bg-amber-50/40' : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center text-xs font-black text-slate-600">
                          {post.authorPhotoURL ? (
                            <img src={post.authorPhotoURL} alt={post.authorName} className="w-full h-full object-cover" />
                          ) : (
                            (post.authorName || 'E').slice(0, 1).toUpperCase()
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-black text-slate-900 truncate">{post.authorName}</span>
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold">
                              {post.category}
                            </span>
                            {post.status === 'HIDDEN' && (
                              <span className="px-2 py-0.5 rounded-md bg-amber-200 text-amber-900 text-[10px] font-black">
                                HIDDEN
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-[11px] text-slate-500">
                            <span>{formatTimeAgo(post.createdAt)}</span>
                            {(post.city || post.country) && (
                              <span className="inline-flex items-center gap-0.5">
                                • <MapPin className="w-3 h-3" /> {[post.city, post.country].filter(Boolean).join(', ')}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {!isAuthor && uid && (
                          <button
                            type="button"
                            onClick={() => void handleToggleFollow(post.authorId)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                              isFollowing
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            {isFollowing ? <UserCheck className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
                            {isFollowing ? 'Following' : 'Follow'}
                          </button>
                        )}
                        {(isAuthor || isAdminVerified) && (
                          <button
                            type="button"
                            onClick={() => void handleDeletePost(post)}
                            title="Delete post"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {post.content && (
                      <p className="text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">{post.content}</p>
                    )}

                    {post.imageUrl && (
                      <div className="rounded-2xl overflow-hidden border border-slate-100 bg-slate-50">
                        <img
                          src={post.imageUrl}
                          alt={`Photo by ${post.authorName}`}
                          loading="lazy"
                          className="w-full max-h-[460px] object-cover"
                        />
                      </div>
                    )}

                    {post.meetingUrl && meetingCheck?.valid && (
                      <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-blue-900">
                          <Video className="w-4 h-4 text-blue-600" />
                          <span>
                            {meetingCheck.provider || 'Meeting Link'}
                            {post.meetingPrivacy && post.meetingPrivacy !== 'PUBLIC'
                              ? ` (${post.meetingPrivacy.toLowerCase()})`
                              : ''}
                          </span>
                        </div>
                        {showMeeting ? (
                          <a
                            href={meetingCheck.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
                          >
                            Open Meeting <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        ) : (
                          <span className="text-[11px] font-bold text-blue-700">
                            {post.meetingPrivacy === 'FOLLOWERS'
                              ? 'Follow the author to view this link'
                              : 'Shared privately by request'}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Action Bar */}
                    <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleToggleLike(post)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                          liked ? 'bg-rose-50 text-rose-600' : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
                        {post.likeCount || 0}
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleOpenComments(post)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 text-slate-700 hover:bg-slate-100 text-xs font-bold cursor-pointer"
                      >
                        <MessageCircle className="w-4 h-4" />
                        {post.commentCount || 0}
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleShare(post)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 text-slate-700 hover:bg-slate-100 text-xs font-bold cursor-pointer"
                      >
                        <Share2 className="w-4 h-4" /> Share
                      </button>

                      {!isAuthor && (
                        <button
                          type="button"
                          onClick={() => {
                            if (requireSignedIn()) setReportPostTarget(post);
                          }}
                          className="ml-auto inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-slate-400 hover:text-amber-700 hover:bg-amber-50 text-xs font-bold cursor-pointer"
                        >
                          <Flag className="w-3.5 h-3.5" /> Report
                        </button>
                      )}

                      {isAdminVerified && tab === 'moderation' && (
                        <button
                          type="button"
                          onClick={() => void handleModerate(post, post.status === 'HIDDEN' ? 'ACTIVE' : 'HIDDEN')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-500 text-white text-xs font-bold cursor-pointer hover:bg-amber-600"
                        >
                          {post.status === 'HIDDEN' ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                          {post.status === 'HIDDEN' ? 'Restore Post' : 'Hide Post'}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Comments Drawer Modal */}
      {openCommentsPost && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900">Comments on {openCommentsPost.authorName}'s post</h3>
              <button
                type="button"
                onClick={() => setOpenCommentsPost(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-3 flex-1 bg-slate-50/60">
              {commentsLoading ? (
                <p className="text-xs font-bold text-slate-500 text-center py-6">Loading comments...</p>
              ) : comments.length === 0 ? (
                <p className="text-xs font-bold text-slate-500 text-center py-6">No comments yet. Start the conversation.</p>
              ) : (
                comments.map((c) => (
                  <div key={c.id} className="bg-white rounded-2xl p-3 border border-slate-200/80 space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-black text-slate-900">{c.authorName}</span>
                      <span className="text-slate-400">{formatTimeAgo(c.createdAt)}</span>
                    </div>
                    <p className="text-xs text-slate-700">{c.text}</p>
                  </div>
                ))
              )}
            </div>
            <form onSubmit={handleSendComment} className="p-4 border-t border-slate-100 flex items-center gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
              <button
                type="submit"
                disabled={sendingComment || !commentText.trim()}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-black cursor-pointer disabled:opacity-50"
              >
                {sendingComment ? '...' : 'Send'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {reportPostTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitReport}
            className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900">Report Post</h3>
              <button
                type="button"
                onClick={() => setReportPostTarget(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500">Tell our moderators why this post violates community guidelines.</p>
            <textarea
              rows={3}
              required
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="Reason for reporting..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportPostTarget(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingReport}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-black cursor-pointer disabled:opacity-50"
              >
                {submittingReport ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
