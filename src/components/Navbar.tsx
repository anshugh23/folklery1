import { Menu, ShoppingBag, User, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { RajaKrishnachandraRoyalIcon } from './BengalAlponaMotif';

interface NavbarProps {
  bagCount: number;
  profileName?: string;
  onOpenBag: () => void;
  onOpenProfile: () => void;
  onGoHome?: () => void;
  onSelectDepartment: (
    department: 'women' | 'men' | 'premium' | 'karigar',
  ) => void;
}

export function Navbar({
  bagCount,
  profileName,
  onOpenBag,
  onOpenProfile,
  onGoHome,
  onSelectDepartment,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (
    target: 'women' | 'men' | 'premium' | 'karigar',
  ) => {
    setMobileOpen(false);
    onSelectDepartment(target);
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="sticky top-0 z-40 border-t-2 border-t-[#C59B27]/75 border-b border-[#DFD1B4] bg-[#FAF6EC]/95 backdrop-blur-sm"
    >
      <div className="mx-auto flex h-16 w-full items-center justify-between gap-6 px-3 sm:px-5 lg:px-6">
        {/* Zone 1: Raja Krishnachandra Royal Icon + Brand Wordmark at Leftmost Corner */}
        <a
          href="#top"
          onClick={(e) => {
            if (onGoHome) {
              e.preventDefault();
              setMobileOpen(false);
              onGoHome();
            }
          }}
          className="inline-flex items-center gap-2.5 font-serif-display text-2xl font-semibold tracking-tight text-[#1A1815] whitespace-nowrap shrink-0 transition-colors hover:text-[#8C6511]"
        >
          <RajaKrishnachandraRoyalIcon className="h-9 w-9 shrink-0" />
          <span>Folkery</span>
        </a>

        {/* Zone 2: 4 Concise Single-Line Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C564B]"
        >
          <button
            type="button"
            onClick={() => handleNavClick('women')}
            className="cursor-pointer py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#8C6511] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8C6511]"
          >
            Women
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('men')}
            className="cursor-pointer py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#8C6511] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8C6511]"
          >
            Men
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('premium')}
            className="cursor-pointer py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#8C6511] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8C6511]"
          >
            Premium
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('karigar')}
            className="cursor-pointer py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#8C6511] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8C6511]"
          >
            Custom Craft
          </button>
        </nav>

        {/* Zone 3: Bag + Profile Name Pinned at the Rightest Corner */}
        <div className="flex items-center gap-2.5 shrink-0">
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={onOpenBag}
            className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#8C6511] bg-[#FAF8F4] px-3.5 py-2 text-xs font-semibold tracking-wide text-[#1A1815] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#8C6511] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6511]"
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            <motion.span
              key={bagCount}
              initial={{ scale: 0.85, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.2 }}
              className="tabular-nums"
            >
              Bag ({bagCount})
            </motion.span>
          </motion.button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#E6DEC8] text-[#1A1815] md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              setMobileOpen(false);
              onOpenProfile();
            }}
            aria-label={
              profileName ? `Profile: ${profileName}` : 'Create Profile'
            }
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#E6DEC8] bg-white px-3 py-2 text-xs font-semibold text-[#1A1815] whitespace-nowrap shrink-0 transition-colors hover:border-[#8C6511] hover:text-[#8C6511] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6511]"
          >
            <User className="h-3.5 w-3.5 text-[#8C6511]" aria-hidden="true" />
            <span className="max-w-[130px] truncate">
              {profileName || 'Create Profile'}
            </span>
          </motion.button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="border-t border-[#E6DEC8] bg-[#FAF8F4] px-6 py-4 md:hidden"
          >
            <div className="flex flex-col gap-3 text-sm font-medium text-[#1A1815]">
              <button
                type="button"
                onClick={() => handleNavClick('women')}
                className="py-1.5 text-left hover:text-[#8C6511]"
              >
                Women Folk Collection
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('men')}
                className="py-1.5 text-left hover:text-[#8C6511]"
              >
                Men Folk Collection
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('premium')}
                className="py-1.5 text-left hover:text-[#8C6511]"
              >
                Premium Royal Vault &amp; 3D
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('karigar')}
                className="py-1.5 text-left hover:text-[#8C6511]"
              >
                Direct Karigar Custom Craft
              </button>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
