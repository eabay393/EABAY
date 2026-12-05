import React, { useState, useMemo } from 'react';
import { 
  Award, Sparkles, Heart, GraduationCap, Church, Trophy, 
  Share2, Download, Printer, CheckCircle2, MessageSquare, 
  Send, Phone, Mail, User, MapPin, Image as ImageIcon, 
  Palette, Sliders, ExternalLink, ShieldCheck, ArrowRight, 
  Gift, Copy, Check, Clock, RefreshCw, Star, CreditCard, Lock, 
  Shield, Newspaper, Users, Briefcase, PlusCircle, ThumbsUp,
  Share, Bookmark, Eye, Flame, Filter, ChevronRight, BookOpen,
  Languages, Volume2, UserPlus, UserCheck, MessageCircle, Search,
  Compass, HelpCircle
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useTranslation } from '../lib/i18n';
import { auth, db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { DigitalCardCheckoutModal } from '../components/printing/DigitalCardCheckoutModal';
import { CardDoerBuyerModal } from '../components/printing/CardDoerBuyerModal';
import { AuthorProfileModal } from '../components/printing/AuthorProfileModal';
import { SchoolRegistrationModal } from '../components/printing/SchoolRegistrationModal';
import { 
  SEVEN_CARD_CREATORS, 
  INITIAL_EDIGITAL_NEWS, 
  CardCreator, 
  EDigitalNewsPost,
  PostComment 
} from '../data/edigitalData';
import { 
  VERIFIED_LANGUAGE_TEACHERS, 
  LANGUAGE_COURSES, 
  LanguageTeacher, 
  LanguageCourse 
} from '../data/edigitalSchoolData';

// The 3 Distinct Pages inside E-Digital
type EDigitalPage = 'news' | 'cards' | 'school';

type CardCategory = 'graduation' | 'wedding' | 'church' | 'honor' | 'birthday' | 'memorial';

interface CardTemplate {
  id: string;
  name: string;
  category: CardCategory;
  tagline: string;
  defaultTitle: string;
  defaultSubtitle: string;
  defaultMessage: string;
  gradientClass: string;
  borderClass: string;
  accentColor: string;
  icon: React.ElementType;
}

const CARD_TEMPLATES: CardTemplate[] = [
  {
    id: 'grad-laurel',
    name: 'Academic Excellence & Graduation',
    category: 'graduation',
    tagline: 'Degrees, Diplomas & Academic Honors',
    defaultTitle: 'CONGRATULATIONS GRADUATE!',
    defaultSubtitle: 'Class of 2026 • Highest Honors & Distinction',
    defaultMessage: 'In recognition of your relentless perseverance, wisdom, and triumphant academic achievement. The future belongs to those who prepare for it today.',
    gradientClass: 'from-amber-950 via-slate-900 to-slate-950',
    borderClass: 'border-amber-400/40',
    accentColor: '#F59E0B',
    icon: GraduationCap
  },
  {
    id: 'wedding-royal',
    name: 'Holy Matrimony & Wedding Bliss',
    category: 'wedding',
    tagline: 'Weddings, Engagements & Anniversaries',
    defaultTitle: 'A CELEBRATION OF SACRED LOVE',
    defaultSubtitle: 'United in Love & Blessed by Faith',
    defaultMessage: 'May the peace of God and the joy of enduring devotion guide your journey together as one heart, one soul, and one lifelong covenant.',
    gradientClass: 'from-rose-950 via-slate-900 to-slate-950',
    borderClass: 'border-rose-400/40',
    accentColor: '#FB7185',
    icon: Heart
  },
  {
    id: 'church-divine',
    name: 'Church Blessings & Spiritual Faith',
    category: 'church',
    tagline: 'Baptisms, Ordinations, Choir & Ministry',
    defaultTitle: 'DIVINE GRACE & HEAVENLY BLESSINGS',
    defaultSubtitle: 'Consecrated Service & Faith Fellowship',
    defaultMessage: '“The Lord bless you and keep you; the Lord make His face shine upon you and be gracious to you.” — Numbers 6:24-25',
    gradientClass: 'from-indigo-950 via-slate-900 to-slate-950',
    borderClass: 'border-indigo-400/40',
    accentColor: '#818CF8',
    icon: Church
  },
  {
    id: 'honor-prestige',
    name: 'Honor, Tribute & Lifetime Achievements',
    category: 'honor',
    tagline: 'Community Leaders, Elders & Prestigious Service',
    defaultTitle: 'ORDER OF MERIT & DISTINGUISHED HONOR',
    defaultSubtitle: 'Celebrating Exemplary Leadership & Integrity',
    defaultMessage: 'Awarded with deepest gratitude for visionary guidance, selfless dedication, and lasting contributions to our community and people.',
    gradientClass: 'from-emerald-950 via-slate-900 to-slate-950',
    borderClass: 'border-emerald-400/40',
    accentColor: '#34D399',
    icon: Trophy
  },
  {
    id: 'birthday-jubilee',
    name: 'Milestone Birthday & Golden Jubilee',
    category: 'birthday',
    tagline: 'Celebrations of Life, Youth & Golden Years',
    defaultTitle: 'JOYOUS BIRTHDAY CELEBRATION',
    defaultSubtitle: 'Celebrating Another Blessed Year of Life',
    defaultMessage: 'May this special year overflow with robust health, soaring joy, laughter, and abundance in all that you put your hands to do.',
    gradientClass: 'from-purple-950 via-slate-900 to-slate-950',
    borderClass: 'border-purple-400/40',
    accentColor: '#C084FC',
    icon: Gift
  },
  {
    id: 'memorial-peace',
    name: 'In Loving Remembrance & Condolence',
    category: 'memorial',
    tagline: 'Celebration of Life & Solemn Tribute',
    defaultTitle: 'IN LOVING & ETERNAL MEMORY',
    defaultSubtitle: 'A Life of Grace, Honor & Sweet Remembrance',
    defaultMessage: 'Forever treasured in our hearts. Their noble legacy lives on through every life touched, loved, and inspired.',
    gradientClass: 'from-slate-900 via-slate-950 to-black',
    borderClass: 'border-slate-500/40',
    accentColor: '#94A3B8',
    icon: Sparkles
  }
];

export const DigitalCardsView: React.FC = () => {
  const { user, currentLocation, language } = useAppStore();
  const { t } = useTranslation(language);

  // The 3 Distinct Pages: 'news' | 'cards' | 'school'
  const [activePage, setActivePage] = useState<EDigitalPage>('news');

  // ==========================================
  // 1. E-DIGITAL NEWS STATE
  // ==========================================
  const [newsFeed, setNewsFeed] = useState<EDigitalNewsPost[]>(INITIAL_EDIGITAL_NEWS);
  const [selectedNewsCategory, setSelectedNewsCategory] = useState<string>('ALL');
  const [isPostComposerOpen, setIsPostComposerOpen] = useState<boolean>(false);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostCategory, setNewPostCategory] = useState<EDigitalNewsPost['category']>('LEGAL_TECH');
  
  // Interactive Comment Thread State
  const [expandedCommentPostId, setExpandedCommentPostId] = useState<string | null>(null);
  const [commentInputText, setCommentInputText] = useState<{ [postId: string]: string }>({});

  // ==========================================
  // 2. CONGRESS CARDS STATE
  // ==========================================
  const [selectedCategory, setSelectedCategory] = useState<CardCategory>('graduation');
  const [selectedTemplate, setSelectedTemplate] = useState<CardTemplate>(CARD_TEMPLATES[0]);
  const [activeDesigner, setActiveDesigner] = useState<CardCreator | null>(null);

  const [honoreeName, setHonoreeName] = useState<string>('Dr. Samuel Abebe');
  const [customTitle, setCustomTitle] = useState<string>(CARD_TEMPLATES[0].defaultTitle);
  const [customSubtitle, setCustomSubtitle] = useState<string>(CARD_TEMPLATES[0].defaultSubtitle);
  const [customMessage, setCustomMessage] = useState<string>(CARD_TEMPLATES[0].defaultMessage);
  const [eventDate, setEventDate] = useState<string>('November 28, 2026');
  const [eventVenue, setEventVenue] = useState<string>('Grand Millennium Cathedral & Hall');
  const [senderSignature, setSenderSignature] = useState<string>('With Love & High Regard, The Family');

  const [cardType, setCardType] = useState<'DIGITAL_FREE' | 'PHYSICAL_PRINT'>('DIGITAL_FREE');
  const [needLogoAssistance, setNeedLogoAssistance] = useState<boolean>(true);
  const [printQuantity, setPrintQuantity] = useState<number>(100);
  const [paperFinish, setPaperFinish] = useState<'SILK_MATTE' | 'GOLD_FOIL' | 'GLOSS_UV'>('GOLD_FOIL');

  const [contactName, setContactName] = useState<string>(user?.displayName || '');
  const [contactPhone, setContactPhone] = useState<string>(user?.phone || '');
  const [contactEmail, setContactEmail] = useState<string>(user?.email || '');
  const [contactWhatsapp, setContactWhatsapp] = useState<string>(user?.phone || '');
  const [deliveryAddress, setDeliveryAddress] = useState<string>(currentLocation?.address || currentLocation?.city || 'Addis Ababa / Johannesburg');
  const [logoNotes, setLogoNotes] = useState<string>('Please design a gold embossed emblem with our family crest & university graduation laurels.');

  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [isDoerBuyerModalOpen, setIsDoerBuyerModalOpen] = useState<boolean>(false);
  const [doerBuyerModalInitialRole, setDoerBuyerModalInitialRole] = useState<'DOER' | 'BUYER'>('DOER');
  const [selectedProfileCreator, setSelectedProfileCreator] = useState<CardCreator | null>(null);
  const [orderConfirmation, setOrderConfirmation] = useState<{ id: string; trackingCode: string } | null>(null);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // ==========================================
  // 3. SCHOOL & TEACHERS STATE
  // ==========================================
  const [teachersList, setTeachersList] = useState<LanguageTeacher[]>(VERIFIED_LANGUAGE_TEACHERS);
  const [selectedLanguageFilter, setSelectedLanguageFilter] = useState<string>('ALL');
  const [schoolSearchQuery, setSchoolSearchQuery] = useState<string>('');
  const [isSchoolRegModalOpen, setIsSchoolRegModalOpen] = useState<boolean>(false);
  const [schoolRegMode, setSchoolRegMode] = useState<'TEACHER' | 'STUDENT'>('TEACHER');
  const [schoolRegPreSelectedLang, setSchoolRegPreSelectedLang] = useState<string>('Amharic');

  // Follow / Unfollow Creator
  const handleToggleFollow = (creatorId: string) => {
    setNewsFeed(prev => prev.map(post => {
      if (post.authorId === creatorId) {
        return {
          ...post,
          isFollowingAuthor: !post.isFollowingAuthor
        };
      }
      return post;
    }));
  };

  // Like News Post
  const handleToggleLikeNews = (id: string) => {
    setNewsFeed(prev => prev.map(post => {
      if (post.id === id) {
        const isLiked = !post.isLiked;
        return {
          ...post,
          isLiked,
          likes: isLiked ? post.likes + 1 : post.likes - 1
        };
      }
      return post;
    }));
  };

  // Add Comment to Post
  const handleAddComment = (postId: string) => {
    const text = commentInputText[postId];
    if (!text || !text.trim()) return;

    const newComment: PostComment = {
      id: `comm-${Date.now()}`,
      authorName: user?.displayName || 'Community Member',
      authorAvatar: user?.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      text: text.trim(),
      timestamp: 'Just now'
    };

    setNewsFeed(prev => prev.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          comments: [...(post.comments || []), newComment]
        };
      }
      return post;
    }));

    setCommentInputText(prev => ({ ...prev, [postId]: '' }));
  };

  // Share News Post to WhatsApp
  const handleShareNewsWhatsApp = (post: EDigitalNewsPost) => {
    const text = `📰 *${post.title}*
By ${post.authorName} (${post.authorTitle})
━━━━━━━━━━━━━━━━━━━━
${post.content.slice(0, 240)}...

Read & engage on EABAY E-Digital: https://eabay.com/edigital/news`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  // Publish New Post to E-Digital News
  const handlePublishNews = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostTitle.trim() || !newPostContent.trim()) return;

    const newPost: EDigitalNewsPost = {
      id: `news-${Date.now()}`,
      authorId: user?.uid || 'current-user',
      authorName: user?.displayName || 'Community Member',
      authorTitle: 'E-Digital Citizen & Advocate',
      authorAvatar: user?.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
      authorVerified: true,
      category: newPostCategory,
      categoryLabel: newPostCategory === 'LEGAL_TECH' 
        ? 'Legal Tech & Rights' 
        : newPostCategory === 'DIGITAL_LIFE' 
        ? 'Living The Digital Life' 
        : newPostCategory === 'LANGUAGE_SCHOOL'
        ? 'Language School & Heritage'
        : 'Creator Story',
      title: newPostTitle,
      content: newPostContent,
      timestamp: 'Just now',
      likes: 1,
      isLiked: true,
      isFollowingAuthor: true,
      shares: 0,
      readTime: '2 min read',
      tags: ['EDigital', 'CommunityNews', 'DigitalLife'],
      whatsappText: newPostTitle,
      comments: []
    };

    setNewsFeed([newPost, ...newsFeed]);
    setNewPostTitle('');
    setNewPostContent('');
    setIsPostComposerOpen(false);

    if (auth.currentUser) {
      try {
        addDoc(collection(db, 'edigital_news'), {
          ...newPost,
          authorId: auth.currentUser.uid,
          createdAt: serverTimestamp()
        }).catch(() => {});
      } catch (err) {
        console.warn('Persist news fallback:', err);
      }
    }
  };

  // Handle template selection in Cards
  const handleSelectTemplate = (template: CardTemplate) => {
    setSelectedTemplate(template);
    setSelectedCategory(template.category);
    setCustomTitle(template.defaultTitle);
    setCustomSubtitle(template.defaultSubtitle);
    setCustomMessage(template.defaultMessage);
  };

  // WhatsApp Connect Builder for Cards
  const handleConnectWhatsapp = () => {
    const text = `Hello EABAY Congress Cards Studio! 👋
I would like to order or customize this card:
• Title: ${customTitle}
• Honoree / Name: ${honoreeName}
• Event / Venue: ${eventDate} | ${eventVenue}
• Format: ${cardType === 'DIGITAL_FREE' ? 'Free Digital E-Card' : `Physical Print Run (${printQuantity} cards, ${paperFinish})`}
• Logo Assistance: ${needLogoAssistance ? 'YES' : 'Standard'}
• Customer: ${contactName} (${contactWhatsapp || contactPhone})
Please send our preview proof to this chat!`;

    const url = `https://wa.me/27732154120?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const handleCopyCardText = () => {
    const cardData = `🎓 ${customTitle}
${customSubtitle}
Honoring: ${honoreeName}
Date: ${eventDate} | Venue: ${eventVenue}
"${customMessage}"
${senderSignature}

Created with EABAY E-Digital Congress Cards`;
    navigator.clipboard.writeText(cardData);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  // Filtered News
  const filteredNews = useMemo(() => {
    if (selectedNewsCategory === 'ALL') return newsFeed;
    return newsFeed.filter(p => p.category === selectedNewsCategory);
  }, [newsFeed, selectedNewsCategory]);

  // Filtered Teachers
  const filteredTeachers = useMemo(() => {
    return teachersList.filter(teacher => {
      const matchesLang = selectedLanguageFilter === 'ALL' || 
        teacher.languagesTaught.some(l => l.toLowerCase().includes(selectedLanguageFilter.toLowerCase())) ||
        teacher.nativeLanguage.toLowerCase().includes(selectedLanguageFilter.toLowerCase());
      
      const q = schoolSearchQuery.toLowerCase().trim();
      const matchesSearch = !q ||
        teacher.name.toLowerCase().includes(q) ||
        teacher.title.toLowerCase().includes(q) ||
        teacher.languagesTaught.some(l => l.toLowerCase().includes(q)) ||
        (teacher.specialties && teacher.specialties.some(s => s.toLowerCase().includes(q))) ||
        (teacher.bio && teacher.bio.toLowerCase().includes(q)) ||
        teacher.location.toLowerCase().includes(q);

      return matchesLang && matchesSearch;
    });
  }, [teachersList, selectedLanguageFilter, schoolSearchQuery]);

  return (
    <div className="min-h-screen bg-slate-50 pb-24 font-sans text-slate-900 animate-in fade-in duration-300">
      
      {/* ============================================================== */}
      {/* HERO HEADER: E-DIGITAL 3-PAGE PILL NAVIGATION */}
      {/* ============================================================== */}
      <div className="bg-[#0B0F19] text-white pt-10 pb-16 px-4 sm:px-6 lg:px-8 relative overflow-hidden border-b border-slate-800">
        <div className="max-w-7xl mx-auto relative z-10 space-y-5">
          
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-400 animate-pulse"></span>
              <span className="text-xs font-black uppercase tracking-wider text-purple-400">
                EABAY E-Digital Hub
              </span>
            </div>

            {/* Quick Context Action based on current page */}
            <div className="flex items-center gap-2">
              {activePage === 'news' && (
                <button
                  onClick={() => setIsPostComposerOpen(true)}
                  className="text-xs bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/30 px-3.5 py-1.5 rounded-full font-bold transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <PlusCircle className="w-3.5 h-3.5 text-purple-400" />
                  <span>Create Social Post</span>
                </button>
              )}

              {activePage === 'cards' && (
                <button
                  onClick={() => {
                    setDoerBuyerModalInitialRole('DOER');
                    setIsDoerBuyerModalOpen(true);
                  }}
                  className="text-xs bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 px-3.5 py-1.5 rounded-full font-bold transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Palette className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Register as Card Doer</span>
                </button>
              )}

              {activePage === 'school' && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setSchoolRegMode('TEACHER');
                      setIsSchoolRegModalOpen(true);
                    }}
                    className="text-xs bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 px-3.5 py-1.5 rounded-full font-bold transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <GraduationCap className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Teacher Sign-Up</span>
                  </button>

                  <button
                    onClick={() => {
                      setSchoolRegMode('STUDENT');
                      setIsSchoolRegModalOpen(true);
                    }}
                    className="text-xs bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/30 px-3.5 py-1.5 rounded-full font-bold transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-purple-400" />
                    <span>Student Enroll</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="max-w-3xl space-y-2">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black font-display tracking-tight text-white leading-tight">
              E-Digital Platform
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 font-medium leading-relaxed">
              Three sovereign digital environments in one place: our interactive community social feed for news and creator rights, bespoke congress and milestone cards, and the pan-African language school with direct WhatsApp teacher bookings.
            </p>
          </div>

          {/* THE 3 DISTINCT PAGES NAVIGATION BAR */}
          <div className="pt-2 flex overflow-x-auto hide-scrollbar gap-2.5">
            {/* PAGE 1: NEWS */}
            <button
              onClick={() => setActivePage('news')}
              className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                activePage === 'news'
                  ? 'bg-white text-slate-900 shadow-xl scale-102 ring-2 ring-purple-400'
                  : 'bg-white/10 hover:bg-white/20 text-slate-200 border border-white/10'
              }`}
            >
              <Newspaper className={`w-4 h-4 ${activePage === 'news' ? 'text-purple-600' : 'text-slate-400'}`} />
              <span>1. E-Digital News (Social Feed)</span>
              <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-purple-100 text-purple-900 font-bold">
                Live
              </span>
            </button>

            {/* PAGE 2: CONGRESS CARDS */}
            <button
              onClick={() => setActivePage('cards')}
              className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                activePage === 'cards'
                  ? 'bg-white text-slate-900 shadow-xl scale-102 ring-2 ring-purple-400'
                  : 'bg-white/10 hover:bg-white/20 text-slate-200 border border-white/10'
              }`}
            >
              <Award className={`w-4 h-4 ${activePage === 'cards' ? 'text-amber-500' : 'text-slate-400'}`} />
              <span>2. Congress Cards</span>
              <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-amber-100 text-amber-900 font-bold">
                Custom
              </span>
            </button>

            {/* PAGE 3: SCHOOL */}
            <button
              onClick={() => setActivePage('school')}
              className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                activePage === 'school'
                  ? 'bg-white text-slate-900 shadow-xl scale-102 ring-2 ring-emerald-400'
                  : 'bg-white/10 hover:bg-white/20 text-slate-200 border border-white/10'
              }`}
            >
              <GraduationCap className={`w-4 h-4 ${activePage === 'school' ? 'text-emerald-600' : 'text-slate-400'}`} />
              <span>3. Language School & Teachers</span>
              <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-900 font-bold">
                WhatsApp
              </span>
            </button>
          </div>

        </div>
      </div>

      {/* ============================================================== */}
      {/* MAIN CONTAINER: 3 DIFFERENT PAGES */}
      {/* ============================================================== */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-20 space-y-8">
        
        {/* ============================================================ */}
        {/* PAGE 1: E-DIGITAL NEWS (SOCIAL FEED)                         */}
        {/* ============================================================ */}
        {activePage === 'news' && (
          <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-200">
            
            {/* Social Feed Creator Story Tray (Follow creators directly) */}
            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-purple-600" />
                  Follow Verified E-Digital Creators
                </span>
                <span className="text-[11px] text-slate-400 font-bold">
                  Tap avatar to view profile & WhatsApp
                </span>
              </div>

              <div className="flex items-center gap-3 overflow-x-auto hide-scrollbar pb-1">
                {SEVEN_CARD_CREATORS.map((creator) => (
                  <div
                    key={creator.id}
                    onClick={() => setSelectedProfileCreator(creator)}
                    className="flex flex-col items-center gap-1 shrink-0 cursor-pointer group p-1.5 rounded-2xl hover:bg-slate-50 transition-colors"
                  >
                    <div className="relative">
                      <img
                        src={creator.avatarUrl}
                        alt={creator.name}
                        className="w-14 h-14 rounded-2xl object-cover border-2 border-purple-500/40 group-hover:border-purple-600 transition-all shadow-xs"
                      />
                      {creator.verified && (
                        <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center border border-white">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                        </div>
                      )}
                    </div>
                    <span className="text-[11px] font-bold text-slate-800 max-w-[70px] truncate text-center">
                      {creator.name.split(' ')[0]}
                    </span>
                    <span className="text-[9px] text-purple-700 font-extrabold bg-purple-50 px-1.5 py-0.2 rounded-md">
                      Follow
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Create Post Banner & Inline Composer */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
                    {user?.displayName?.charAt(0) || 'U'}
                  </div>
                  <div>
                    <h3 className="font-black text-slate-900 text-sm">
                      Share an E-Digital Update or Legal News
                    </h3>
                    <p className="text-xs text-slate-500">
                      Post to the community feed: tech rights, card milestones, language learning, or digital life stories.
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setIsPostComposerOpen(!isPostComposerOpen)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black shadow-sm transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
                >
                  <PlusCircle className="w-4 h-4 text-purple-400" />
                  <span>{isPostComposerOpen ? 'Close Composer' : 'Write Post'}</span>
                </button>
              </div>

              {/* Composer Form */}
              {isPostComposerOpen && (
                <form onSubmit={handlePublishNews} className="pt-3 border-t border-slate-100 space-y-3 text-xs animate-in slide-in-from-top-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Post Category</label>
                      <select
                        value={newPostCategory}
                        onChange={(e) => setNewPostCategory(e.target.value as any)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold"
                      >
                        <option value="LEGAL_TECH">Legal Tech & Creator Rights</option>
                        <option value="DIGITAL_LIFE">Living The Digital Life</option>
                        <option value="CREATOR_STORY">Creator Showcase & Milestones</option>
                        <option value="LANGUAGE_SCHOOL">Language School & Heritage</option>
                        <option value="PRINT_CRAFT">Print Craft & Tactile Paper</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Post Title / Headline *</label>
                      <input
                        type="text"
                        required
                        value={newPostTitle}
                        onChange={(e) => setNewPostTitle(e.target.value)}
                        placeholder="e.g. Legal Protection for African Custom Typography on WhatsApp..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-bold outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Message Body *</label>
                    <textarea
                      required
                      rows={3}
                      value={newPostContent}
                      onChange={(e) => setNewPostContent(e.target.value)}
                      placeholder="Share your thoughts, milestone celebration, or advice with the E-Digital community..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-medium outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsPostComposerOpen(false)}
                      className="px-4 py-2 text-slate-500 hover:text-slate-800 font-bold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="py-2.5 px-6 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-black shadow-md flex items-center gap-1.5"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Publish to Feed</span>
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-1 text-xs">
              <span className="text-slate-400 font-bold shrink-0">Filter:</span>
              {[
                { id: 'ALL', label: 'All News & Stories' },
                { id: 'LEGAL_TECH', label: 'Legal Tech & Rights' },
                { id: 'DIGITAL_LIFE', label: 'Living Digital Life' },
                { id: 'CREATOR_STORY', label: 'Creator Milestones' },
                { id: 'LANGUAGE_SCHOOL', label: 'Language School' }
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedNewsCategory(cat.id)}
                  className={`px-3.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer ${
                    selectedNewsCategory === cat.id
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* News Posts Feed */}
            <div className="space-y-5">
              {filteredNews.map((post) => (
                <div
                  key={post.id}
                  className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-4 hover:shadow-md transition-shadow"
                >
                  {/* Author Header */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div 
                        onClick={() => {
                          const matchedCreator = SEVEN_CARD_CREATORS.find(c => c.name.toLowerCase() === post.authorName.toLowerCase());
                          if (matchedCreator) {
                            setSelectedProfileCreator(matchedCreator);
                          }
                        }}
                        className="relative cursor-pointer group"
                      >
                        <img
                          src={post.authorAvatar}
                          alt={post.authorName}
                          className="w-12 h-12 rounded-full object-cover bg-slate-100 border-2 border-slate-200 group-hover:scale-105 transition-transform"
                        />
                        {post.authorVerified && (
                          <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center border border-white">
                            <CheckCircle2 className="w-2.5 h-2.5" />
                          </div>
                        )}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <span 
                            onClick={() => {
                              const matchedCreator = SEVEN_CARD_CREATORS.find(c => c.name.toLowerCase() === post.authorName.toLowerCase());
                              if (matchedCreator) setSelectedProfileCreator(matchedCreator);
                            }}
                            className="font-black text-slate-900 text-sm hover:text-purple-600 transition-colors cursor-pointer"
                          >
                            {post.authorName}
                          </span>
                          <span className="text-[11px] text-slate-400">• {post.timestamp}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 font-medium">
                          {post.authorTitle}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleFollow(post.authorId)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1 cursor-pointer ${
                          post.isFollowingAuthor
                            ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            : 'bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200'
                        }`}
                      >
                        {post.isFollowingAuthor ? (
                          <>
                            <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Following</span>
                          </>
                        ) : (
                          <>
                            <UserPlus className="w-3.5 h-3.5" />
                            <span>+ Follow</span>
                          </>
                        )}
                      </button>

                      <span className="px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 font-bold text-[10px] border border-purple-200 hidden sm:inline-block">
                        {post.categoryLabel}
                      </span>
                    </div>
                  </div>

                  {/* Post Content */}
                  <div className="space-y-2">
                    <h3 className="text-base sm:text-lg font-black text-slate-900 font-display leading-snug">
                      {post.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {post.content}
                    </p>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {post.tags.map(tag => (
                      <span key={tag} className="text-[11px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">
                        #{tag}
                      </span>
                    ))}
                  </div>

                  {/* Interaction Toolbar */}
                  <div className="border-t border-slate-100 pt-3 flex items-center justify-between text-xs text-slate-500">
                    <div className="flex items-center gap-4">
                      {/* Like Button */}
                      <button
                        onClick={() => handleToggleLikeNews(post.id)}
                        className={`flex items-center gap-1.5 font-bold transition-all cursor-pointer ${
                          post.isLiked ? 'text-rose-600 scale-105' : 'hover:text-slate-800'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${post.isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
                        <span>{post.likes}</span>
                      </button>

                      {/* Comment Toggle */}
                      <button
                        onClick={() => setExpandedCommentPostId(expandedCommentPostId === post.id ? null : post.id)}
                        className="flex items-center gap-1.5 font-bold hover:text-slate-800 transition-colors cursor-pointer"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>{post.comments?.length || 0} Comments</span>
                      </button>

                      {/* WhatsApp Share */}
                      <button
                        onClick={() => handleShareNewsWhatsApp(post)}
                        className="flex items-center gap-1.5 font-bold hover:text-emerald-600 transition-colors cursor-pointer"
                      >
                        <MessageSquare className="w-4 h-4 text-emerald-600" />
                        <span>Share to WhatsApp</span>
                      </button>
                    </div>

                    <span className="text-[11px] text-slate-400">
                      {post.readTime}
                    </span>
                  </div>

                  {/* Interactive Comments Thread */}
                  {expandedCommentPostId === post.id && (
                    <div className="pt-3 border-t border-slate-100 space-y-3 bg-slate-50/70 p-4 rounded-2xl animate-in fade-in">
                      <span className="text-[11px] font-black uppercase text-slate-500 block">
                        Discussion ({post.comments?.length || 0})
                      </span>

                      {/* Comments List */}
                      {post.comments && post.comments.length > 0 ? (
                        <div className="space-y-2.5">
                          {post.comments.map(c => (
                            <div key={c.id} className="flex items-start gap-2.5 text-xs bg-white p-3 rounded-xl border border-slate-100 shadow-2xs">
                              <img src={c.authorAvatar} alt={c.authorName} className="w-7 h-7 rounded-full object-cover shrink-0" />
                              <div className="flex-1 space-y-0.5">
                                <div className="flex items-center justify-between">
                                  <span className="font-black text-slate-900">{c.authorName}</span>
                                  <span className="text-[10px] text-slate-400">{c.timestamp}</span>
                                </div>
                                <p className="text-slate-700 leading-relaxed font-medium">{c.text}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400 italic">No comments yet. Start the conversation!</p>
                      )}

                      {/* Comment Input Box */}
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="text"
                          value={commentInputText[post.id] || ''}
                          onChange={(e) => setCommentInputText({ ...commentInputText, [post.id]: e.target.value })}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddComment(post.id);
                            }
                          }}
                          placeholder="Write a comment..."
                          className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium outline-none focus:ring-2 focus:ring-purple-500"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddComment(post.id)}
                          className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
                        >
                          Send
                        </button>
                      </div>
                    </div>
                  )}

                </div>
              ))}
            </div>

          </div>
        )}

        {/* ============================================================ */}
        {/* PAGE 2: CONGRESS CARDS (CREATION, LIVE MOCKUP & PRINT RUNS)  */}
        {/* ============================================================ */}
        {activePage === 'cards' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            
            {/* Category Selector Tabs */}
            <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-200 flex overflow-x-auto hide-scrollbar gap-2">
              {CARD_TEMPLATES.map((tmpl) => {
                const Icon = tmpl.icon;
                const isSelected = selectedTemplate.id === tmpl.id;
                return (
                  <button
                    key={tmpl.id}
                    onClick={() => handleSelectTemplate(tmpl)}
                    className={`flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-black transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 text-white shadow-md'
                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isSelected ? 'text-amber-400' : 'text-slate-500'}`} />
                    <span>{tmpl.name.split('&')[0].trim()}</span>
                  </button>
                );
              })}
            </div>

            {/* 2-Column Studio: Left = Live Visual Card Preview, Right = Customizer & Registration Form */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* LEFT: Live Interactive Card Canvas (5 Cols) */}
              <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    Live Congress Card Mockup Preview
                  </span>
                  <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                    Instant Ready
                  </span>
                </div>

                {/* The Physical / Digital Card Canvas */}
                <div className={`relative overflow-hidden rounded-[28px] bg-gradient-to-br ${selectedTemplate.gradientClass} text-white p-8 sm:p-10 border-2 ${selectedTemplate.borderClass} shadow-2xl transition-all duration-300 min-h-[460px] flex flex-col justify-between`}>
                  
                  {/* Card Corner Accents & Watermark */}
                  <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-amber-400/40 pointer-events-none" />
                  <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-amber-400/40 pointer-events-none" />
                  <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-amber-400/40 pointer-events-none" />
                  <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-amber-400/40 pointer-events-none" />

                  {/* Watermark Logo */}
                  <div className="absolute right-6 bottom-6 opacity-10 pointer-events-none">
                    <Award className="w-44 h-44 text-white" />
                  </div>

                  {/* Card Header */}
                  <div className="relative z-10 text-center space-y-2 border-b border-white/10 pb-6">
                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-md mb-2 shadow-inner">
                      <selectedTemplate.icon className="w-7 h-7 text-amber-400" />
                    </div>
                    <h3 className="text-sm font-black uppercase tracking-widest text-amber-300">
                      {customTitle || 'HONOR & CELEBRATION'}
                    </h3>
                    <p className="text-xs text-slate-300 font-medium tracking-wide">
                      {customSubtitle}
                    </p>
                  </div>

                  {/* Card Body & Honoree */}
                  <div className="relative z-10 text-center py-6 space-y-4">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                        Presented with Great Honor To
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-black font-display tracking-tight text-white drop-shadow-md">
                        {honoreeName || 'Honoree Name'}
                      </h2>
                    </div>

                    <div className="max-w-md mx-auto">
                      <p className="text-xs sm:text-[13px] text-slate-200 leading-relaxed font-serif italic bg-black/25 p-4 rounded-xl border border-white/10">
                        "{customMessage}"
                      </p>
                    </div>
                  </div>

                  {/* Card Footer: Date, Venue, Signature */}
                  <div className="relative z-10 border-t border-white/10 pt-5 flex items-end justify-between text-xs text-slate-300">
                    <div className="text-left space-y-0.5">
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Event & Date</span>
                      <p className="font-bold text-white text-[11px]">{eventDate}</p>
                      <p className="text-[10px] text-slate-300 truncate max-w-[150px]">{eventVenue}</p>
                    </div>

                    <div className="text-right space-y-0.5">
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Attestation</span>
                      <p className="font-bold text-amber-300 text-[11px]">{senderSignature}</p>
                      <span className="text-[9px] text-slate-400">EABAY Congress Verified Seal</span>
                    </div>
                  </div>

                </div>

                {/* Quick Checkout & Share Toolbar */}
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-2.5">
                  <button
                    type="button"
                    onClick={() => setIsCheckoutOpen(true)}
                    className="w-full py-3.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer active:scale-98"
                  >
                    <CreditCard className="w-4 h-4 text-emerald-400" />
                    <span>Order Custom Card (USD / ZAR Checkout)</span>
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleConnectWhatsapp}
                      className="flex-1 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp Share</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCopyCardText}
                      className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedLink ? 'Copied!' : 'Copy'}</span>
                    </button>
                  </div>
                </div>

              </div>

              {/* RIGHT: Customizer & Registration Form (7 Cols) */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* Step 1: Customize Card Text */}
                <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200 shadow-sm space-y-5">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                    <Sliders className="w-5 h-5 text-amber-500" />
                    <h3 className="text-base font-black text-slate-900 font-display">
                      1. Customize Card Text & Details
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Honoree / Graduate / Couple Name *
                      </label>
                      <input
                        type="text"
                        value={honoreeName}
                        onChange={(e) => setHonoreeName(e.target.value)}
                        placeholder="e.g. Dr. Samuel Abebe, Helen & Dawit"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 font-bold outline-none focus:border-emerald-500 focus:bg-white transition-all"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Card Title / Heading
                      </label>
                      <input
                        type="text"
                        value={customTitle}
                        onChange={(e) => setCustomTitle(e.target.value)}
                        placeholder="e.g. CONGRATULATIONS GRADUATE!"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 font-bold outline-none focus:border-emerald-500 focus:bg-white transition-all"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Sub-heading / Achievement Subtitle
                      </label>
                      <input
                        type="text"
                        value={customSubtitle}
                        onChange={(e) => setCustomSubtitle(e.target.value)}
                        placeholder="e.g. Class of 2026 • Magna Cum Laude"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 font-bold outline-none focus:border-emerald-500 focus:bg-white transition-all"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Signature / From (Family, Church, Team)
                      </label>
                      <input
                        type="text"
                        value={senderSignature}
                        onChange={(e) => setSenderSignature(e.target.value)}
                        placeholder="e.g. With Love, The Abera Family"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 font-bold outline-none focus:border-emerald-500 focus:bg-white transition-all"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Date of Celebration
                      </label>
                      <input
                        type="text"
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        placeholder="e.g. November 28, 2026"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 font-bold outline-none focus:border-emerald-500 focus:bg-white transition-all"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Venue / Church / City
                      </label>
                      <input
                        type="text"
                        value={eventVenue}
                        onChange={(e) => setEventVenue(e.target.value)}
                        placeholder="e.g. Saint George Cathedral & Hall"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 font-bold outline-none focus:border-emerald-500 focus:bg-white transition-all"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block font-bold text-slate-700 mb-1">
                        Congratulation Message / Scripture / Dedication
                      </label>
                      <textarea
                        rows={3}
                        value={customMessage}
                        onChange={(e) => setCustomMessage(e.target.value)}
                        placeholder="Enter your heartfelt message, scripture quote, or words of encouragement..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 font-medium outline-none focus:border-emerald-500 focus:bg-white transition-all resize-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Step 2: Choose Format (Free Digital or Physical Print) & Logo Assistance */}
                <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200 shadow-sm space-y-5">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                    <Printer className="w-5 h-5 text-indigo-500" />
                    <h3 className="text-base font-black text-slate-900 font-display">
                      2. Card Production Format & Logo Assistance
                    </h3>
                  </div>

                  {/* Format Radio Selection */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div 
                      onClick={() => setCardType('DIGITAL_FREE')}
                      className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                        cardType === 'DIGITAL_FREE'
                          ? 'border-emerald-500 bg-emerald-50/50 shadow-xs'
                          : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-black text-sm text-slate-900">Free Digital E-Card</span>
                        <span className="px-2 py-0.5 bg-emerald-600 text-white font-black text-[10px] rounded-full">
                          100% FREE
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Instant high-resolution digital card for WhatsApp sharing, SMS, email invitations, and social announcements.
                      </p>
                    </div>

                    <div 
                      onClick={() => setCardType('PHYSICAL_PRINT')}
                      className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                        cardType === 'PHYSICAL_PRINT'
                          ? 'border-indigo-500 bg-indigo-50/50 shadow-xs'
                          : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-black text-sm text-slate-900">Physical Luxury Print Run</span>
                        <span className="px-2 py-0.5 bg-indigo-600 text-white font-black text-[10px] rounded-full">
                          DOORSTEP DELIVERY
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Premium heavy cardstock (350gsm) printed, embossed, trimmed, packaged with luxury envelopes, and shipped to your location.
                      </p>
                    </div>
                  </div>

                  {/* Physical Print Configuration */}
                  {cardType === 'PHYSICAL_PRINT' && (
                    <div className="p-4 bg-indigo-50/60 rounded-2xl border border-indigo-100 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs animate-in fade-in">
                      <div>
                        <label className="block font-bold text-slate-800 mb-1">
                          Print Quantity (Cards + Envelopes)
                        </label>
                        <select
                          value={printQuantity}
                          onChange={(e) => setPrintQuantity(Number(e.target.value))}
                          className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-bold"
                        >
                          <option value={25}>Pack of 25 Cards</option>
                          <option value={50}>Pack of 50 Cards</option>
                          <option value={100}>Pack of 100 Cards (Recommended)</option>
                          <option value={250}>Pack of 250 Cards</option>
                          <option value={500}>Pack of 500 Cards</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-800 mb-1">
                          Cardstock Paper Finish
                        </label>
                        <select
                          value={paperFinish}
                          onChange={(e) => setPaperFinish(e.target.value as any)}
                          className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-bold"
                        >
                          <option value="GOLD_FOIL">Gold Foil Embossed Luxury</option>
                          <option value="SILK_MATTE">350gsm Silk Matte Velvet</option>
                          <option value="GLOSS_UV">High Gloss UV Coated</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {/* Logo Assistance Option */}
                  <div className="p-4 bg-amber-50/70 rounded-2xl border border-amber-200/80 flex items-start gap-3">
                    <input
                      type="checkbox"
                      id="logo-check"
                      checked={needLogoAssistance}
                      onChange={(e) => setNeedLogoAssistance(e.target.checked)}
                      className="w-4 h-4 text-amber-600 rounded mt-0.5 cursor-pointer"
                    />
                    <label htmlFor="logo-check" className="text-xs text-slate-800 cursor-pointer">
                      <strong className="block font-black text-slate-900 mb-0.5">
                        Include Logo & Custom Artwork Design Assistance
                      </strong>
                      Our expert Card Doers will assist you in creating a custom monogram, church crest, graduation laurel badge, or company emblem to place on the card.
                    </label>
                  </div>

                  {needLogoAssistance && (
                    <div className="text-xs space-y-1">
                      <label className="block font-bold text-slate-700">
                        Logo / Artwork Request Details
                      </label>
                      <input
                        type="text"
                        value={logoNotes}
                        onChange={(e) => setLogoNotes(e.target.value)}
                        placeholder="Describe your logo ideas, symbols, colors or mention you have existing files to email"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 font-medium outline-none focus:border-amber-500 focus:bg-white transition-all"
                      />
                    </div>
                  )}
                </div>

                {/* Step 3: Registration & Contact Form (Phone, Email, WhatsApp Connect) */}
                <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200 shadow-sm space-y-5">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                    <User className="w-5 h-5 text-emerald-600" />
                    <h3 className="text-base font-black text-slate-900 font-display">
                      3. Recipient & Order Contact Details
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-slate-400" /> Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Your Full Name"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 font-bold outline-none focus:border-emerald-500 focus:bg-white transition-all"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-slate-400" /> Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={contactPhone}
                        onChange={(e) => setContactPhone(e.target.value)}
                        placeholder="+27... or +251..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 font-bold outline-none focus:border-emerald-500 focus:bg-white transition-all"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1">
                        <Mail className="w-3.5 h-3.5 text-slate-400" /> Email Address
                      </label>
                      <input
                        type="email"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 font-medium outline-none focus:border-emerald-500 focus:bg-white transition-all"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1">
                        <MessageSquare className="w-3.5 h-3.5 text-emerald-500" /> WhatsApp Number (Order Confirmation) *
                      </label>
                      <input
                        type="tel"
                        required
                        value={contactWhatsapp}
                        onChange={(e) => setContactWhatsapp(e.target.value)}
                        placeholder="+27 82 555 0192"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 font-bold outline-none focus:border-emerald-500 focus:bg-white transition-all"
                      />
                    </div>

                    {cardType === 'PHYSICAL_PRINT' && (
                      <div className="sm:col-span-2">
                        <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" /> Delivery Address for Physical Cards
                        </label>
                        <input
                          type="text"
                          value={deliveryAddress}
                          onChange={(e) => setDeliveryAddress(e.target.value)}
                          placeholder="Street address, suburb, city, country"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 font-medium outline-none focus:border-emerald-500 focus:bg-white transition-all"
                        />
                      </div>
                    )}
                  </div>

                  {/* Action Buttons: Checkout & WhatsApp Confirmation */}
                  <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setIsCheckoutOpen(true)}
                      className="w-full sm:flex-1 py-4 px-6 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-black text-xs sm:text-sm shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
                    >
                      <CreditCard className="w-4 h-4 text-emerald-400" />
                      <span>Proceed to Secure Checkout (USD / ZAR)</span>
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </button>

                    <button
                      type="button"
                      onClick={handleConnectWhatsapp}
                      className="w-full sm:w-auto py-4 px-6 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-black text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>WhatsApp Inquiry</span>
                    </button>
                  </div>

                  {/* Confirmation Alert */}
                  {orderConfirmation && (
                    <div className="p-4 bg-emerald-50 border-2 border-emerald-300 rounded-2xl text-xs text-emerald-900 space-y-2 animate-in slide-in-from-top-2">
                      <div className="flex items-center gap-2 font-black text-sm text-emerald-950">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                        <span>Congress Card Order Confirmed!</span>
                      </div>
                      <p>
                        Your order tracking reference is <strong className="font-mono text-emerald-900 font-black">{orderConfirmation.trackingCode}</strong>.
                        Our design desk has dispatched order confirmation & proof details to your WhatsApp (<span className="font-bold">{contactWhatsapp || contactPhone}</span>).
                      </p>
                    </div>
                  )}
                </div>

              </div>

            </div>

            {/* Sub-section: Card Doers (Artisans Directory) */}
            <div className="pt-6 border-t border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-black text-slate-900 font-display">
                    Need Custom Design? Hire a Verified Card Doer
                  </h3>
                  <p className="text-xs text-slate-500">
                    Connect directly on WhatsApp with our 7 verified card makers for bespoke emblems and calligraphy.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setDoerBuyerModalInitialRole('DOER');
                    setIsDoerBuyerModalOpen(true);
                  }}
                  className="px-4 py-2 bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Join as Card Doer
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {SEVEN_CARD_CREATORS.slice(0, 4).map(creator => (
                  <div key={creator.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                    <div className="flex items-center gap-2.5">
                      <img src={creator.avatarUrl} alt={creator.name} className="w-10 h-10 rounded-xl object-cover" />
                      <div>
                        <h4 className="font-black text-slate-900 text-xs">{creator.name}</h4>
                        <span className="text-[10px] text-purple-700 font-bold block">{creator.specialties[0]}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-amber-500 font-bold text-[11px]">★ {creator.rating}</span>
                      <span className="font-black text-slate-900 text-xs">R {creator.priceZAR} / ${creator.priceUSD}</span>
                    </div>
                    <button
                      onClick={() => {
                        const text = `Hello ${creator.name}! 👋 I would like to order a card via E-Digital Congress Cards.`;
                        window.open(`https://wa.me/${creator.whatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(text)}`, '_blank');
                      }}
                      className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp Hire</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ============================================================ */}
        {/* PAGE 3: LANGUAGE SCHOOL & TEACHERS (SELF-REGISTRATION)       */}
        {/* ============================================================ */}
        {activePage === 'school' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            
            {/* School Hero Banner with Self-Registration CTAs */}
            <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 rounded-3xl p-6 sm:p-8 text-white border border-emerald-800/40 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="max-w-xl space-y-2">
                <span className="px-3 py-1 rounded-full bg-emerald-500/30 text-emerald-200 text-xs font-black uppercase tracking-wider inline-flex items-center gap-1.5 border border-emerald-400/30">
                  <GraduationCap className="w-3.5 h-3.5 text-emerald-400" />
                  E-Digital Pan-African Language School
                </span>
                <h2 className="text-2xl sm:text-3xl font-black font-display tracking-tight text-white">
                  Learn African Languages with Verified Tutors on WhatsApp
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Amharic, isiZulu, Kiswahili, Afaan Oromoo, isiXhosa, Tigrinya, French, and Arabic. Self-register as a language teacher to set your hourly rates, or enroll as a student to book 1-on-1 voice lessons directly on WhatsApp.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                <button
                  onClick={() => {
                    setSchoolRegMode('TEACHER');
                    setIsSchoolRegModalOpen(true);
                  }}
                  className="px-5 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>Teacher Sign-Up (Earn on WhatsApp)</span>
                </button>

                <button
                  onClick={() => {
                    setSchoolRegMode('STUDENT');
                    setIsSchoolRegModalOpen(true);
                  }}
                  className="px-5 py-3.5 bg-white text-slate-900 hover:bg-slate-100 rounded-xl text-xs font-black shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-purple-600" />
                  <span>Student Registration</span>
                </button>
              </div>
            </div>

            {/* Popular Language Courses Strip */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-black text-slate-900 font-display flex items-center gap-2">
                  <Languages className="w-5 h-5 text-emerald-600" />
                  <span>Available Language Teaching Places</span>
                </h3>
                <span className="text-xs text-slate-400 font-bold">
                  {LANGUAGE_COURSES.length} Core African & Global Languages
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-3">
                {LANGUAGE_COURSES.map(course => (
                  <div
                    key={course.id}
                    onClick={() => {
                      setSelectedLanguageFilter(course.name);
                    }}
                    className={`p-4 rounded-2xl border-2 transition-all cursor-pointer space-y-1.5 ${
                      selectedLanguageFilter.toLowerCase() === course.name.toLowerCase()
                        ? 'border-emerald-600 bg-emerald-50 shadow-xs'
                        : 'border-slate-200 bg-white hover:border-slate-300 shadow-2xs'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{course.flag}</span>
                      <span className="text-[10px] font-black uppercase text-emerald-700 bg-emerald-100/60 px-2 py-0.5 rounded-md">
                        {course.speakerCount}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-black text-slate-900 text-sm">{course.name}</h4>
                      <p className="text-[11px] font-bold text-slate-400 font-serif">{course.nativeScript}</p>
                    </div>
                    <div className="pt-1 text-[11px] text-slate-600">
                      <strong className="text-slate-900 block font-semibold">{course.greeting}</strong>
                      <span className="text-[10px] text-slate-400 italic">"{course.meaning}"</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Search & Language Filter Controls */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
              {/* Search input */}
              <div className="relative w-full sm:w-80">
                <input
                  type="text"
                  value={schoolSearchQuery}
                  onChange={(e) => setSchoolSearchQuery(e.target.value)}
                  placeholder="Search by language expertise, script, dialect, or teacher name..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-xs font-medium outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              </div>

              {/* Language Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar w-full sm:w-auto pb-1 text-xs">
                <button
                  onClick={() => setSelectedLanguageFilter('ALL')}
                  className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer ${
                    selectedLanguageFilter === 'ALL'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  All Teachers ({teachersList.length})
                </button>
                {['Amharic', 'isiZulu', 'Kiswahili', 'Afaan Oromoo', 'isiXhosa', 'French'].map(lang => (
                  <button
                    key={lang}
                    onClick={() => setSelectedLanguageFilter(lang)}
                    className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer ${
                      selectedLanguageFilter.toLowerCase() === lang.toLowerCase()
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            {/* Verified Teachers Directory Grid */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-black text-slate-900 text-base font-display">
                  Verified Language Teachers ({filteredTeachers.length})
                </h3>
                <span className="text-xs text-slate-500">
                  Direct 1-on-1 WhatsApp lessons & voice feedback
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTeachers.map(teacher => (
                  <div
                    key={teacher.id}
                    className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-4">
                      {/* Teacher Profile Top Row */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <img
                              src={teacher.avatarUrl}
                              alt={teacher.name}
                              className="w-14 h-14 rounded-2xl object-cover bg-slate-100 border-2 border-emerald-500/30"
                            />
                            {teacher.verified && (
                              <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center border-2 border-white">
                                <CheckCircle2 className="w-3 h-3" />
                              </div>
                            )}
                          </div>

                          <div>
                            <h4 className="font-black text-slate-900 text-base leading-tight">
                              {teacher.name}
                            </h4>
                            <p className="text-[11px] font-bold text-emerald-700 leading-tight mt-0.5">
                              {teacher.title}
                            </p>
                            <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-1">
                              <MapPin className="w-3 h-3 text-slate-400" />
                              <span className="truncate max-w-[150px]">{teacher.location}</span>
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-xs font-black text-amber-500 flex items-center justify-end gap-0.5">
                            ★ {teacher.rating}
                          </span>
                          <span className="text-[10px] text-slate-400 font-bold block">
                            {teacher.lessonsTaught}+ lessons
                          </span>
                        </div>
                      </div>

                      {/* Bio */}
                      <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                        "{teacher.bio}"
                      </p>

                      {/* Sample Phrase Box */}
                      <div className="bg-emerald-50/70 p-3 rounded-2xl border border-emerald-200/70 text-xs space-y-0.5">
                        <span className="text-[10px] font-bold text-emerald-800 uppercase flex items-center gap-1">
                          <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
                          Sample {teacher.samplePhrase.language} Greeting:
                        </span>
                        <p className="font-black text-emerald-950 font-serif text-sm">
                          {teacher.samplePhrase.phrase}
                        </p>
                        <p className="text-[11px] text-emerald-700 italic">
                          "{teacher.samplePhrase.translation}"
                        </p>
                      </div>

                      {/* Languages Taught */}
                      <div className="flex flex-wrap gap-1.5">
                        {teacher.languagesTaught.map(lang => (
                          <span
                            key={lang}
                            className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 font-bold text-[10px]"
                          >
                            ✓ {lang}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Pricing & WhatsApp Booking */}
                    <div className="pt-3 border-t border-slate-100 space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase font-bold block">Hourly Rate</span>
                          <strong className="text-slate-900 font-black text-sm">
                            R {teacher.rateZAR} <span className="text-slate-400 text-xs font-normal">(${teacher.rateUSD}/hr)</span>
                          </strong>
                        </div>

                        <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-1 rounded-md">
                          WhatsApp Audio/Video
                        </span>
                      </div>

                      <button
                        onClick={() => {
                          const text = `Hello Teacher ${teacher.name}! 🎓
I saw your profile on EABAY E-Digital Language School.
I would like to book language lessons with you:
• Language: ${teacher.nativeLanguage}
• Rate: R ${teacher.rateZAR} / $ ${teacher.rateUSD} per hr
Please let me know your availability for a lesson!`;
                          window.open(`https://wa.me/${teacher.whatsapp.replace(/[^0-9]/g, '') || '27732154120'}?text=${encodeURIComponent(text)}`, '_blank');
                        }}
                        className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <MessageSquare className="w-4 h-4" />
                        <span>Book Lesson on WhatsApp</span>
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

      </div>

      {/* ============================================================== */}
      {/* MODALS: CHECKOUT, CARD DOERS & SCHOOL REGISTRATION            */}
      {/* ============================================================== */}
      
      {/* 1. Multi-Currency Congress Cards Checkout Modal */}
      <DigitalCardCheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cardData={{
          category: selectedTemplate.category,
          templateName: selectedTemplate.name,
          honoreeName,
          customTitle,
          customSubtitle,
          customMessage,
          eventDate,
          eventVenue,
          senderSignature,
          cardType,
          needLogoAssistance,
          printQuantity,
          paperFinish,
          contactName,
          contactPhone,
          contactEmail,
          contactWhatsapp,
          deliveryAddress,
          logoNotes
        }}
        onSuccess={(orderId, trackingCode) => {
          setOrderConfirmation({ id: orderId, trackingCode });
        }}
      />

      {/* 2. Card Doer & Buyer Marketplace Registration Modal */}
      <CardDoerBuyerModal
        isOpen={isDoerBuyerModalOpen}
        onClose={() => setIsDoerBuyerModalOpen(false)}
        initialRole={doerBuyerModalInitialRole}
        onSuccess={(role, name) => {
          setActivePage('cards');
        }}
      />

      {/* 3. School Self-Registration Modal for Teachers & Students */}
      <SchoolRegistrationModal
        isOpen={isSchoolRegModalOpen}
        onClose={() => setIsSchoolRegModalOpen(false)}
        initialMode={schoolRegMode}
        preSelectedLanguage={schoolRegPreSelectedLang}
        onSuccess={(mode, name) => {
          setActivePage('school');
        }}
      />

      {/* 4. Author & Creator Profile Modal */}
      <AuthorProfileModal
        isOpen={!!selectedProfileCreator}
        onClose={() => setSelectedProfileCreator(null)}
        creator={selectedProfileCreator}
        onOrderWithCreator={(creator) => {
          setActiveDesigner(creator);
          setActivePage('cards');
        }}
      />

    </div>
  );
};
