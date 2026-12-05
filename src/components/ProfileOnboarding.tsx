import { Check, MapPin, Phone, User, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FormEvent, useEffect, useState } from 'react';
import { UserProfile } from '../types/jewelry';
import {
  BengalAlponaCornerCrest,
  BengalAlponaDivider,
  RajaKrishnachandraRoyalIcon,
} from './BengalAlponaMotif';

interface ProfileOnboardingProps {
  onComplete: (profile: UserProfile) => void;
}

export function ProfileOnboarding({ onComplete }: ProfileOnboardingProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [homeAddress, setHomeAddress] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanPhone = phone.replace(/\D/g, '');
    if (!name.trim() || name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (cleanPhone.length !== 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!homeAddress.trim() || homeAddress.trim().length < 6) {
      setError('Please enter your complete home address for insured delivery.');
      return;
    }

    onComplete({
      name: name.trim(),
      phone: cleanPhone,
      homeAddress: homeAddress.trim(),
      createdAtLabel: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    });
  };

  return (
    <div className="royal-silk-band relative flex min-h-screen flex-col justify-center px-6 py-12 text-[#1A1815]">
      <BengalAlponaCornerCrest className="pointer-events-none fixed top-5 left-5 hidden h-14 w-14 md:block" />
      <BengalAlponaCornerCrest className="pointer-events-none fixed top-5 right-5 hidden h-14 w-14 rotate-90 md:block" />

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto w-full max-w-5xl overflow-hidden rounded-lg border border-[#C59B27]/55 bg-[#FFFDF9] shadow-[0_20px_50px_-24px_rgba(140,101,17,0.24)]"
      >
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          {/* Left Editorial Welcome & Studio Visual */}
          <div className="flex flex-col justify-between border-b border-[#DFD1B4] bg-[#FAF6EC] p-8 lg:col-span-5 lg:border-r lg:border-b-0 lg:p-10">
            <div>
              <div className="flex items-center gap-3">
                <RajaKrishnachandraRoyalIcon className="h-12 w-12 shrink-0" />
                <div>
                  <p className="font-serif-display text-3xl font-semibold text-[#1A1815]">
                    Folkery
                  </p>
                  <p className="text-xs font-semibold tracking-widest text-[#8C6511]">
                    Shubho Swagatom · Bengal Folk &amp; Royal Jewelry House
                  </p>
                </div>
              </div>

              <BengalAlponaDivider className="my-6" />

              <h1 className="text-2xl font-semibold leading-snug text-[#1A1815] sm:text-3xl [text-wrap:balance]">
                Create Your Personal Atelier Profile First
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#5C564B]">
                Begin by registering your name, mobile number, and home address.
                Your profile enables instant one-click buying on every Gold,
                Silver, Platinum, and Diamond piece and direct custom requests
                with our Bengal karigars.
              </p>
            </div>

            <div className="mt-8 flex items-center gap-3 pt-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#C59B27] bg-white">
                <User className="h-5 w-5 text-[#C59B27]" aria-hidden="true" />
              </div>
              <span className="text-xs font-medium text-[#8C6511]">
                Personal Atelier Profile
              </span>
            </div>
          </div>

          {/* Right Create Profile Form */}
          <div className="flex flex-col justify-center p-8 lg:col-span-7 lg:p-12">
            <p className="text-xs font-semibold tracking-widest text-[#8C6511]">
              Step 01 · Member Registration
            </p>
            <h2 className="mt-2 text-3xl font-semibold text-[#1A1815]">
              Create Profile
            </h2>
            <p className="mt-1.5 text-sm text-[#5C564B]">
              Saved securely in your browser for seamless purchasing and insured
              doorstep delivery across India.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              {error && (
                <div
                  role="alert"
                  className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800"
                >
                  {error}
                </div>
              )}

              <div>
                <label
                  htmlFor="onboard-name"
                  className="block text-xs font-semibold text-[#1A1815]"
                >
                  Full Name
                </label>
                <div className="relative mt-1.5">
                  <User
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8C6511]"
                    aria-hidden="true"
                  />
                  <input
                    id="onboard-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Sohini Chatterjee"
                    className="w-full rounded-md border border-[#E6DEC8] bg-[#FAF8F4] py-3 pr-4 pl-10 text-sm text-[#1A1815] focus:border-[#8C6511] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="onboard-phone"
                  className="block text-xs font-semibold text-[#1A1815]"
                >
                  Phone Number (10-Digit Mobile)
                </label>
                <div className="relative mt-1.5">
                  <Phone
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8C6511]"
                    aria-hidden="true"
                  />
                  <input
                    id="onboard-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 9830123456"
                    className="w-full rounded-md border border-[#E6DEC8] bg-[#FAF8F4] py-3 pr-4 pl-10 text-sm text-[#1A1815] focus:border-[#8C6511] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="onboard-address"
                  className="block text-xs font-semibold text-[#1A1815]"
                >
                  Home Address
                </label>
                <div className="relative mt-1.5">
                  <MapPin
                    className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#8C6511]"
                    aria-hidden="true"
                  />
                  <textarea
                    id="onboard-address"
                    rows={3}
                    required
                    value={homeAddress}
                    onChange={(e) => setHomeAddress(e.target.value)}
                    placeholder="House / Flat No., Street, Locality, City & PIN Code"
                    className="w-full rounded-md border border-[#E6DEC8] bg-[#FAF8F4] py-3 pr-4 pl-10 text-sm text-[#1A1815] focus:border-[#8C6511] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <motion.button
                type="submit"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className="w-full cursor-pointer rounded-md bg-[#8C6511] px-6 py-3.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#6E4F0D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6511]"
              >
                Create Profile &amp; Enter Folkery
              </motion.button>
            </form>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

interface ProfileModalProps {
  isOpen: boolean;
  profile: UserProfile | null;
  onClose: () => void;
  onSaveProfile: (profile: UserProfile) => void;
  onResetProfile: () => void;
}

export function ProfileModal({
  isOpen,
  profile,
  onClose,
  onSaveProfile,
  onResetProfile,
}: ProfileModalProps) {
  const [name, setName] = useState(profile?.name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [homeAddress, setHomeAddress] = useState(profile?.homeAddress || '');
  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (isOpen && profile) {
      setName(profile.name);
      setPhone(profile.phone);
      setHomeAddress(profile.homeAddress);
      setError('');
      setSavedNotice(false);
    }
  }, [isOpen, profile]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSavedNotice(false);

    const cleanPhone = phone.replace(/\D/g, '');
    if (!name.trim() || name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (cleanPhone.length !== 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!homeAddress.trim() || homeAddress.trim().length < 6) {
      setError('Please enter your complete home address.');
      return;
    }

    onSaveProfile({
      name: name.trim(),
      phone: cleanPhone,
      homeAddress: homeAddress.trim(),
      createdAtLabel:
        profile?.createdAtLabel ||
        new Date().toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
    });
    setSavedNotice(true);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1815]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Your Folkery Profile"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-lg rounded-lg border border-[#E6DEC8] bg-white p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
        <div className="flex items-start justify-between border-b border-[#E6DEC8] pb-4">
          <div>
            <p className="text-xs font-semibold tracking-widest text-[#8C6511]">
              Member Profile
            </p>
            <h2 className="mt-1 font-serif-display text-2xl font-semibold text-[#1A1815]">
              {profile ? 'Manage Your Profile' : 'Create Profile'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile dialog"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#E6DEC8] text-[#1A1815] hover:border-[#8C6511] hover:text-[#8C6511]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
            >
              {error}
            </div>
          )}

          {savedNotice && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-md border border-[#8C6511]/40 bg-[#FAF8F4] px-3.5 py-2.5 text-xs font-medium text-[#1A1815]"
            >
              <Check className="h-4 w-4 text-[#8C6511]" aria-hidden="true" />
              <span>Profile updated for quick Buy Now checkout.</span>
            </div>
          )}

          <div>
            <label
              htmlFor="modal-profile-name"
              className="block text-xs font-semibold text-[#1A1815]"
            >
              Full Name
            </label>
            <input
              id="modal-profile-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-[#E6DEC8] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#1A1815] focus:border-[#8C6511] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="modal-profile-phone"
              className="block text-xs font-semibold text-[#1A1815]"
            >
              Phone Number (10-Digit Mobile)
            </label>
            <input
              id="modal-profile-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-[#E6DEC8] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#1A1815] focus:border-[#8C6511] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="modal-profile-address"
              className="block text-xs font-semibold text-[#1A1815]"
            >
              Home Address
            </label>
            <textarea
              id="modal-profile-address"
              rows={3}
              required
              value={homeAddress}
              onChange={(e) => setHomeAddress(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-[#E6DEC8] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#1A1815] focus:border-[#8C6511] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E6DEC8] pt-4">
            <button
              type="button"
              onClick={() => {
                onResetProfile();
                onClose();
              }}
              className="cursor-pointer text-xs font-semibold text-[#5C564B] hover:text-[#1A1815] hover:underline"
            >
              Create New Profile
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-md border border-[#E6DEC8] bg-white px-4 py-2 text-xs font-semibold text-[#5C564B] hover:text-[#1A1815]"
              >
                Close
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-md bg-[#8C6511] px-5 py-2 text-xs font-semibold text-white hover:bg-[#6E4F0D]"
              >
                Save Profile
              </button>
            </div>
          </div>
        </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
