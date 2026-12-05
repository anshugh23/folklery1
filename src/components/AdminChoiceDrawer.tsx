import { RotateCcw, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { formatInr } from '../data/catalog';
import {
  CATEGORY_LABELS,
  GENDER_LABELS,
  JewelryProduct,
} from '../types/jewelry';

interface AdminChoiceDrawerProps {
  isOpen: boolean;
  catalog: JewelryProduct[];
  onClose: () => void;
  onUpdateProduct: (
    productId: string,
    patch: Partial<
      Pick<
        JewelryProduct,
        | 'isAdminChoice'
        | 'isBestSeller'
        | 'isAntique'
        | 'isPremium'
        | 'adminNote'
        | 'uniquenessStory'
        | 'antiqueProvenance'
      >
    >,
  ) => void;
  onResetCatalog: () => void;
}

export function AdminChoiceDrawer({
  isOpen,
  catalog,
  onClose,
  onUpdateProduct,
  onResetCatalog,
}: AdminChoiceDrawerProps) {
  const [query, setQuery] = useState('');
  const [genderFilter, setGenderFilter] = useState<'all' | 'women' | 'men'>(
    'all',
  );

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const filtered = catalog.filter((item) => {
    const matchesGender =
      genderFilter === 'all' || item.gender === genderFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.craftOrigin.toLowerCase().includes(q) ||
      item.metal.toLowerCase().includes(q);
    return matchesGender && matchesQuery;
  });

  const adminChoiceCount = catalog.filter((p) => p.isAdminChoice).length;
  const bestSellerCount = catalog.filter((p) => p.isBestSeller).length;
  const antiqueCount = catalog.filter((p) => p.isAntique).length;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex justify-end bg-[#1A1815]/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Admin Choice Curator Manager"
          onClick={onClose}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="flex h-full w-full max-w-xl flex-col border-l border-[#E6DEC8] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
        <div className="flex items-center justify-between border-b border-[#E6DEC8] px-6 py-4">
          <div>
            <h2 className="font-serif-display text-2xl font-semibold text-[#1A1815]">
              Folkery Curation Manager
            </h2>
            <p className="tabular-nums text-xs text-[#5C564B]">
              {adminChoiceCount} Admin Choice · {bestSellerCount} Best Sellers ·{' '}
              {antiqueCount} Antique Pieces
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onResetCatalog}
              title="Reset curation to default selections"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#E6DEC8] px-3 py-2 text-xs font-medium text-[#5C564B] hover:border-[#8C6511] hover:text-[#1A1815]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close curation manager"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#E6DEC8] text-[#1A1815] hover:border-[#8C6511] hover:text-[#8C6511]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Search & Department Filter */}
        <div className="flex flex-col gap-3 border-b border-[#E6DEC8] bg-[#FAF8F4] px-6 py-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#5C564B]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search piece, craft origin, or metal..."
              className="w-full rounded-md border border-[#E6DEC8] bg-white py-2 pr-3 pl-8 text-xs text-[#1A1815] focus:border-[#8C6511] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1 rounded-md border border-[#E6DEC8] bg-white p-1">
            {(['all', 'women', 'men'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGenderFilter(g)}
                className={`cursor-pointer rounded px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                  genderFilter === g
                    ? 'bg-[#8C6511] text-white'
                    : 'text-[#5C564B] hover:text-[#1A1815]'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        {/* Product Curation List */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="space-y-4">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-[#E6DEC8] bg-white p-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#5C564B]">
                      {GENDER_LABELS[item.gender]} ·{' '}
                      {CATEGORY_LABELS[item.category]} · {item.craftOrigin}
                    </p>
                    <h3 className="mt-0.5 text-sm font-semibold text-[#1A1815]">
                      {item.name}
                    </h3>
                  </div>
                  <span className="font-mono-num text-xs font-medium text-[#1A1815]">
                    {formatInr(item.priceInr)}
                  </span>
                </div>

                {/* Curation Toggles */}
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProduct(item.id, {
                        isAdminChoice: !item.isAdminChoice,
                      })
                    }
                    className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                      item.isAdminChoice
                        ? 'border-[#8C6511] bg-[#8C6511] text-white'
                        : 'border-[#E6DEC8] bg-[#FAF8F4] text-[#5C564B] hover:border-[#8C6511]'
                    }`}
                  >
                    Admin Choice
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProduct(item.id, {
                        isBestSeller: !item.isBestSeller,
                      })
                    }
                    className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                      item.isBestSeller
                        ? 'border-[#8C6511] bg-[#8C6511] text-white'
                        : 'border-[#E6DEC8] bg-[#FAF8F4] text-[#5C564B] hover:border-[#8C6511]'
                    }`}
                  >
                    Best Seller
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProduct(item.id, {
                        isAntique: !item.isAntique,
                        antiqueProvenance:
                          item.antiqueProvenance ||
                          `Commissioned by royal lineages in ${item.craftOrigin} centuries ago and preserved as an ancestral heirloom.`,
                      })
                    }
                    className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                      item.isAntique
                        ? 'border-[#8C6511] bg-[#8C6511] text-white'
                        : 'border-[#E6DEC8] bg-[#FAF8F4] text-[#5C564B] hover:border-[#8C6511]'
                    }`}
                  >
                    Antique Collection
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProduct(item.id, {
                        isPremium: !item.isPremium,
                        uniquenessStory:
                          item.uniquenessStory ||
                          `${item.purity} handcrafted in ${item.craftOrigin}; individually inspected for the Folkery Reserve Vault.`,
                      })
                    }
                    className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                      item.isPremium
                        ? 'border-[#1A1815] bg-[#1A1815] text-white'
                        : 'border-[#E6DEC8] bg-[#FAF8F4] text-[#5C564B] hover:border-[#1A1815]'
                    }`}
                  >
                    Premium Vault
                  </button>
                </div>

                {/* Editable Curator Note */}
                <div className="mt-3">
                  <label
                    htmlFor={`note-${item.id}`}
                    className="block text-[11px] font-medium text-[#5C564B]"
                  >
                    Curator Note
                  </label>
                  <input
                    id={`note-${item.id}`}
                    type="text"
                    value={item.adminNote}
                    onChange={(e) =>
                      onUpdateProduct(item.id, { adminNote: e.target.value })
                    }
                    className="mt-1 w-full rounded border border-[#E6DEC8] bg-[#FAF8F4] px-2.5 py-1.5 text-xs text-[#1A1815] focus:border-[#8C6511] focus:bg-white focus:outline-none"
                  />
                </div>

                {item.isAntique && (
                  <div className="mt-2.5">
                    <label
                      htmlFor={`antique-${item.id}`}
                      className="block text-[11px] font-medium text-[#8C6511]"
                    >
                      Royal Lineage &amp; Era Description
                    </label>
                    <textarea
                      id={`antique-${item.id}`}
                      rows={2}
                      value={item.antiqueProvenance || ''}
                      onChange={(e) =>
                        onUpdateProduct(item.id, {
                          antiqueProvenance: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded border border-[#E6DEC8] bg-[#FAF8F4] px-2.5 py-1.5 text-xs text-[#1A1815] focus:border-[#8C6511] focus:bg-white focus:outline-none"
                    />
                  </div>
                )}

                {item.isPremium && (
                  <div className="mt-2.5">
                    <label
                      htmlFor={`unique-${item.id}`}
                      className="block text-[11px] font-medium text-[#8C6511]"
                    >
                      Premium Uniqueness Explanation
                    </label>
                    <textarea
                      id={`unique-${item.id}`}
                      rows={2}
                      value={item.uniquenessStory || ''}
                      onChange={(e) =>
                        onUpdateProduct(item.id, {
                          uniquenessStory: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded border border-[#E6DEC8] bg-[#FAF8F4] px-2.5 py-1.5 text-xs text-[#1A1815] focus:border-[#8C6511] focus:bg-white focus:outline-none"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
