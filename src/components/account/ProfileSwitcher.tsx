import React, { useMemo, useState } from 'react';
import {
  User,
  UtensilsCrossed,
  Store,
  Building2,
  Truck,
  Briefcase,
  Printer,
  Wrench,
  ShieldCheck,
  ChevronDown,
  Check,
  Plus,
  BadgeCheck,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { db, auth, doc, setDoc } from '../../lib/firebase';
import {
  deriveActiveProfiles,
  mergeRolesArray,
  type ProfileSummary,
  type SupportedProfileRole,
} from '../../lib/accountRoles';

interface ProfileSwitcherProps {
  variant?: 'compact' | 'panel';
  onAfterSwitch?: (role: SupportedProfileRole, tab: string) => void;
}

const ROLE_ICONS: Record<SupportedProfileRole, React.ComponentType<{ className?: string }>> = {
  customer: User,
  restaurant: UtensilsCrossed,
  seller: Store,
  hotel: Building2,
  rider: Truck,
  service: Wrench,
  employer: Briefcase,
  printing: Printer,
  admin: ShieldCheck,
};

const ACTIVATABLE_ROLES: Array<{ role: SupportedProfileRole; label: string; desc: string; setupTab: string }> = [
  { role: 'restaurant', label: 'Restaurant Owner', desc: 'Open a restaurant & menu', setupTab: 'business_setup' },
  { role: 'seller', label: 'Shop Owner', desc: 'Sell products & groceries', setupTab: 'business_setup' },
  { role: 'hotel', label: 'Hotel Owner', desc: 'List rooms & hospitality', setupTab: 'hotel_dashboard' },
  { role: 'rider', label: 'Delivery Driver', desc: 'Deliver orders & packages', setupTab: 'rider_dashboard' },
];

export const ProfileSwitcher: React.FC<ProfileSwitcherProps> = ({
  variant = 'compact',
  onAfterSwitch,
}) => {
  const {
    user,
    setUser,
    restaurants,
    shops,
    hotels,
    setActiveTab,
    isAdminVerified,
  } = useAppStore();

  const [open, setOpen] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [busyRole, setBusyRole] = useState<string | null>(null);

  const profiles = useMemo<ProfileSummary[]>(
    () =>
      deriveActiveProfiles({
        user,
        restaurants: restaurants || [],
        shops: shops || [],
        hotels: hotels || [],
        isAdminVerified,
      }),
    [user, restaurants, shops, hotels, isAdminVerified]
  );

  if (!user) return null;

  const activeProfile = profiles.find((p) => p.isActive) || profiles[0];
  if (!activeProfile) return null;
  const ActiveIcon = ROLE_ICONS[activeProfile.role] || User;
  const existingRoleSet = new Set(profiles.map((p) => p.role));
  const addable = ACTIVATABLE_ROLES.filter((r) => !existingRoleSet.has(r.role));

  const switchToProfile = async (profile: ProfileSummary) => {
    setOpen(false);
    setShowAdd(false);
    const updatedRoles = mergeRolesArray(user.roles, profile.role);
    const nextUser = {
      ...user,
      activeRole: profile.role,
      roles: updatedRoles,
      ...(profile.businessId ? { businessId: profile.businessId } : {}),
    };
    setUser(nextUser);
    if (auth.currentUser?.uid === user.uid && profile.role !== 'admin') {
      const safeClientRoles = updatedRoles.filter((r) => r !== 'admin');
      setDoc(
        doc(db, 'users', user.uid),
        {
          activeRole: profile.role,
          roles: safeClientRoles,
        },
        { merge: true }
      ).catch(() => {});
    }
    setActiveTab(profile.dashboardTab);
    onAfterSwitch?.(profile.role, profile.dashboardTab);
  };

  const activateAdditionalRole = async (target: (typeof ACTIVATABLE_ROLES)[number]) => {
    setBusyRole(target.role);
    try {
      const updatedRoles = mergeRolesArray(user.roles, target.role);
      const nextUser = {
        ...user,
        activeRole: target.role,
        roles: updatedRoles,
        accountType: 'business',
      };
      setUser(nextUser);
      if (auth.currentUser?.uid === user.uid) {
        await setDoc(
          doc(db, 'users', user.uid),
          {
            activeRole: target.role,
            roles: updatedRoles,
            accountType: 'business',
          },
          { merge: true }
        ).catch(() => {});
      }
      setOpen(false);
      setShowAdd(false);
      setActiveTab(target.setupTab);
      onAfterSwitch?.(target.role, target.setupTab);
    } finally {
      setBusyRole(null);
    }
  };

  if (variant === 'panel') {
    return (
      <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-black text-slate-900">Your Profiles (Single Sign-In)</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Switch between your independent profiles under this account without signing out.
            </p>
          </div>
          {addable.length > 0 && (
            <button
              type="button"
              onClick={() => setShowAdd((v) => !v)}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Profile
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {profiles.map((profile) => {
            const Icon = ROLE_ICONS[profile.role] || User;
            return (
              <button
                key={profile.role}
                type="button"
                onClick={() => void switchToProfile(profile)}
                className={`p-3.5 rounded-2xl border text-left transition-all flex items-start gap-3 cursor-pointer ${
                  profile.isActive
                    ? 'bg-emerald-50 border-emerald-500 ring-1 ring-emerald-500/30'
                    : 'bg-slate-50 border-slate-200 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    profile.isActive ? 'bg-emerald-600 text-white' : 'bg-white text-slate-600 border border-slate-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-slate-900 truncate flex items-center gap-1">
                      <span className="truncate">{profile.label}</span>
                      {profile.isVerified && (
                        <BadgeCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" aria-label="Verified profile" />
                      )}
                    </span>
                    {profile.isActive && <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">
                    {profile.businessName || profile.description}
                  </p>
                  {profile.isVerified ? (
                    <span className="inline-block mt-1 text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      VERIFIED
                    </span>
                  ) : profile.status ? (
                    <span className={`inline-block mt-1 text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      profile.status === 'REJECTED' || profile.status === 'SUSPENDED'
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {profile.status.replace(/_/g, ' ')}
                    </span>
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>

        {showAdd && addable.length > 0 && (
          <div className="pt-3 border-t border-slate-100 space-y-2">
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Activate Another Role Under This Same Account
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {addable.map((item) => {
                const Icon = ROLE_ICONS[item.role] || Plus;
                return (
                  <button
                    key={item.role}
                    type="button"
                    disabled={busyRole === item.role}
                    onClick={() => void activateAdditionalRole(item)}
                    className="p-3 rounded-xl border border-dashed border-slate-300 hover:border-emerald-500 hover:bg-emerald-50/40 text-left flex items-center gap-2.5 cursor-pointer disabled:opacity-50"
                  >
                    <Icon className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900">{item.label}</p>
                      <p className="text-[10px] text-slate-500 truncate">{item.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
        aria-label="Switch active profile"
      >
        <ActiveIcon className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
        <span className="truncate max-w-[110px]">{activeProfile.shortLabel}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl border border-slate-200 shadow-xl z-50 p-2 space-y-1">
            <div className="px-2.5 py-1.5 text-[10px] font-black uppercase tracking-wider text-slate-400">
              Switch Profile
            </div>
            {profiles.map((profile) => {
              const Icon = ROLE_ICONS[profile.role] || User;
              return (
                <button
                  key={profile.role}
                  type="button"
                  onClick={() => void switchToProfile(profile)}
                  className={`w-full px-2.5 py-2 rounded-xl text-left flex items-center gap-2.5 cursor-pointer transition-colors ${
                    profile.isActive ? 'bg-emerald-50 text-emerald-900' : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${profile.isActive ? 'text-emerald-600' : 'text-slate-400'}`} />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold truncate flex items-center gap-1">
                      <span className="truncate">{profile.label}</span>
                      {profile.isVerified && (
                        <BadgeCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" aria-label="Verified profile" />
                      )}
                    </p>
                    {profile.businessName && (
                      <p className="text-[10px] text-slate-500 truncate">{profile.businessName}</p>
                    )}
                  </div>
                  {profile.isActive && <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                </button>
              );
            })}

            {addable.length > 0 && (
              <>
                <div className="border-t border-slate-100 my-1.5" />
                <div className="px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-slate-400">
                  Add Role
                </div>
                {addable.map((item) => {
                  const Icon = ROLE_ICONS[item.role] || Plus;
                  return (
                    <button
                      key={item.role}
                      type="button"
                      disabled={busyRole === item.role}
                      onClick={() => void activateAdditionalRole(item)}
                      className="w-full px-2.5 py-2 rounded-xl text-left flex items-center gap-2.5 hover:bg-slate-50 text-slate-700 cursor-pointer disabled:opacity-50"
                    >
                      <Icon className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="text-xs font-semibold truncate">+ {item.label}</span>
                    </button>
                  );
                })}
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
};
