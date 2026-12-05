import { Check, MessageSquare, PhoneCall, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FormEvent, useEffect, useState } from 'react';
import { KARIGAR_WORKERS } from '../data/catalog';
import {
  CATEGORY_LABELS,
  CustomJewelryRequest,
  GENDER_LABELS,
  Gender,
  JewelryCategory,
  METAL_LABELS,
  MetalType,
  UserProfile,
} from '../types/jewelry';
import { BengalAlponaDivider } from './BengalAlponaMotif';
import { ScrollReveal, ScrollRevealCard } from './ScrollReveal';

const CUSTOM_REQUESTS_STORAGE_KEY = 'folkery_custom_requests_v1';

const FOLK_TRADITION_OPTIONS = [
  'Bengal Alpona & Kanpasha',
  'Bowbazar Gold Filigree',
  'Bishnupur Terracotta Gold',
  'Shantipur Silver & Nakchabi',
  'Rajasthani Kundan & Jadau',
  'Odisha Cuttack Tarakasi',
  'South Indian Temple Nakshi',
  'Tribal & Banjara Silver',
];

const BUDGET_OPTIONS = [
  '₹15,000 – ₹45,000',
  '₹45,000 – ₹1,25,000',
  '₹1,25,000 – ₹3,00,000',
  '₹3,00,000+ (Reserve Custom)',
];

interface KarigarWorkshopSectionProps {
  userProfile: UserProfile | null;
}

export function KarigarWorkshopSection({
  userProfile,
}: KarigarWorkshopSectionProps) {
  const [selectedWorkerId, setSelectedWorkerId] = useState<string>(
    KARIGAR_WORKERS[0].id,
  );
  const [category, setCategory] = useState<JewelryCategory>('rings');
  const [forGender, setForGender] = useState<Gender>('women');
  const [metal, setMetal] = useState<MetalType>('gold');
  const [folkTradition, setFolkTradition] = useState<string>(
    FOLK_TRADITION_OPTIONS[0],
  );
  const [budgetInr, setBudgetInr] = useState<string>(BUDGET_OPTIONS[1]);
  const [contactMethod, setContactMethod] =
    useState<CustomJewelryRequest['contactMethod']>('Workshop Call');
  const [customerName, setCustomerName] = useState(userProfile?.name || '');
  const [customerPhone, setCustomerPhone] = useState(userProfile?.phone || '');
  const [designBrief, setDesignBrief] = useState('');
  const [formError, setFormError] = useState('');
  const [latestTicket, setLatestTicket] =
    useState<CustomJewelryRequest | null>(null);

  useEffect(() => {
    if (userProfile) {
      setCustomerName((prev) => prev || userProfile.name);
      setCustomerPhone((prev) => prev || userProfile.phone);
    }
  }, [userProfile]);

  const [savedRequests, setSavedRequests] = useState<CustomJewelryRequest[]>(
    () => {
      try {
        const raw = localStorage.getItem(CUSTOM_REQUESTS_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch {
        // Ignore storage error
      }
      return [];
    },
  );

  const activeWorker =
    KARIGAR_WORKERS.find((w) => w.id === selectedWorkerId) ??
    KARIGAR_WORKERS[0];

  const handleSelectWorker = (workerId: string) => {
    setSelectedWorkerId(workerId);
    const formEl = document.getElementById('custom-commission-form');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanPhone = customerPhone.replace(/\D/g, '');
    if (!customerName.trim() || customerName.trim().length < 2) {
      setFormError('Please enter your name so our karigar knows who to address.');
      return;
    }
    if (cleanPhone.length !== 10) {
      setFormError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!designBrief.trim() || designBrief.trim().length < 10) {
      setFormError(
        'Please describe your custom jewelry idea, motif, or size requirement.',
      );
      return;
    }

    const newRequest: CustomJewelryRequest = {
      ticketId: `FK-CUST-${Math.floor(1000 + Math.random() * 9000)}`,
      workerId: activeWorker.id,
      workerName: activeWorker.name,
      category,
      forGender,
      metal,
      folkTradition,
      budgetInr,
      contactMethod,
      customerName: customerName.trim(),
      customerPhone: cleanPhone,
      designBrief: designBrief.trim(),
      createdAtLabel: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };

    const nextRequests = [newRequest, ...savedRequests].slice(0, 6);
    setSavedRequests(nextRequests);
    try {
      localStorage.setItem(
        CUSTOM_REQUESTS_STORAGE_KEY,
        JSON.stringify(nextRequests),
      );
    } catch {
      // Ignore storage error
    }

    setLatestTicket(newRequest);
    setDesignBrief('');
  };

  return (
    <section
      id="karigar-workshop"
      className="royal-ivory-band border-t border-[#DFD1B4] py-16 lg:py-24"
    >
      <div className="mx-auto max-w-[1320px] px-6 lg:px-10">
        <ScrollReveal>
          <BengalAlponaDivider className="mb-10" />

          <div className="flex flex-col justify-between gap-6 border-b border-[#E6DEC8] pb-8 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-widest text-[#8C6511]">
                Direct Karigar Studio · Bespoke Folk Craftsmanship
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#1A1815] sm:text-4xl [text-wrap:balance]">
                Speak Directly with Our Artisans to Craft Custom Jewelry
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#5C564B]">
              Skip middlemen and collaborate directly with Folkery&apos;s master
              Bengal and pan-Indian karigars in Gold, Silver, Platinum, or Diamond.
              Re-set family heirlooms or commission an original motif.
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: Master Workers Directory */}
          <div className="space-y-4 lg:col-span-6">
            <ScrollReveal yOffset={22}>
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-[#1A1815]">
                  Choose a Master Karigar
                </h3>
                <span className="tabular-nums text-xs text-[#5C564B]">
                  4 Active Workshop Benches
                </span>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 gap-4">
              {KARIGAR_WORKERS.map((worker, index) => {
                const isSelected = worker.id === selectedWorkerId;
                return (
                  <ScrollRevealCard key={worker.id} index={index} yOffset={24}>
                    <motion.article
                      whileHover={{ y: -2 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className={`rounded-lg border p-5 transition-colors duration-150 ${
                        isSelected
                          ? 'border-[#8C6511] bg-[#FAF6EC] shadow-[0_8px_24px_-12px_rgba(140,101,17,0.22)]'
                          : 'border-[#DFD1B4] bg-[#FFFDF9] hover:border-[#C59B27]'
                      }`}
                    >
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                        <div>
                          <p className="text-xs font-medium text-[#8C6511]">
                            {worker.directLineLabel}
                            <span aria-hidden="true"> · </span>
                            <span className="tabular-nums">
                              {worker.experienceYears} yrs experience
                            </span>
                          </p>
                          <h4 className="mt-1 text-lg font-semibold text-[#1A1815]">
                            {worker.name}
                          </h4>
                          <p className="text-xs text-[#5C564B]">
                            {worker.craftTitle} · {worker.workshopLocation}
                          </p>
                        </div>

                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => handleSelectWorker(worker.id)}
                          className={`cursor-pointer rounded-md border px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                            isSelected
                              ? 'border-[#8C6511] bg-[#8C6511] text-white'
                              : 'border-[#8C6511] bg-white text-[#8C6511] hover:bg-[#8C6511] hover:text-white'
                          }`}
                        >
                          {isSelected ? 'Selected for Chat' : 'Consult Directly'}
                        </motion.button>
                      </div>

                      <div className="mt-3.5 border-t border-[#E6DEC8]/80 pt-3 text-xs text-[#5C564B]">
                        <p>
                          <span className="font-semibold text-[#1A1815]">
                            Specialties:
                          </span>{' '}
                          {worker.specialties.join(' · ')}
                        </p>
                        <p className="mt-1">
                          <span className="font-semibold text-[#1A1815]">
                            Metals:
                          </span>{' '}
                          {worker.metals}
                          <span aria-hidden="true"> · </span>
                          <span>Speaks {worker.languages}</span>
                        </p>
                        <p className="mt-1 font-medium text-[#8C6511]">
                          {worker.responseWindow}
                        </p>
                      </div>
                    </motion.article>
                  </ScrollRevealCard>
                );
              })}
            </div>
          </div>

          {/* Right: Direct Custom Commission Request Form */}
          <ScrollReveal className="lg:col-span-6" yOffset={28}>
            <div
              id="custom-commission-form"
              className="rounded-lg border border-[#E6DEC8] bg-[#FAF8F4] p-6 sm:p-8"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#E6DEC8] pb-4">
                <div>
                  <p className="text-xs font-semibold text-[#8C6511]">
                    Direct Commission Desk
                  </p>
                  <h3 className="mt-1 text-2xl font-semibold text-[#1A1815]">
                    Custom Briefing with {activeWorker.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#5C564B]">
                    {activeWorker.workshopLocation} · {activeWorker.directLineLabel}
                  </p>
                </div>
                <Sparkles
                  className="h-5 w-5 shrink-0 text-[#8C6511]"
                  aria-hidden="true"
                />
              </div>

              <AnimatePresence>
                {latestTicket && (
                  <motion.div
                    key={latestTicket.ticketId}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    role="status"
                    className="mt-5 rounded-md border border-[#8C6511]/40 bg-white p-4"
                  >
                    <div className="flex items-start gap-3">
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#8C6511] text-white">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[#1A1815]">
                          Direct Commission Sent · #{latestTicket.ticketId}
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#5C564B]">
                          {latestTicket.workerName} has received your{' '}
                          {METAL_LABELS[latestTicket.metal]}{' '}
                          {CATEGORY_LABELS[latestTicket.category]} brief and will
                          reach you via{' '}
                          <span className="font-medium text-[#1A1815]">
                            {latestTicket.contactMethod}
                          </span>{' '}
                          at +91 {latestTicket.customerPhone}.
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                {formError && (
                  <div
                    role="alert"
                    className="rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
                  >
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="custom-category"
                      className="block text-xs font-semibold text-[#1A1815]"
                    >
                      Jewelry Piece
                    </label>
                    <select
                      id="custom-category"
                      value={category}
                      onChange={(e) =>
                        setCategory(e.target.value as JewelryCategory)
                      }
                      className="mt-1.5 w-full rounded-md border border-[#E6DEC8] bg-white px-3 py-2 text-xs text-[#1A1815] focus:border-[#8C6511] focus:outline-none"
                    >
                      {(
                        [
                          'rings',
                          'chains',
                          'bracelets',
                          'earrings_nose_rings',
                          'sacred_statues',
                        ] as JewelryCategory[]
                      ).map((cat) => (
                        <option key={cat} value={cat}>
                          {CATEGORY_LABELS[cat]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="custom-gender"
                      className="block text-xs font-semibold text-[#1A1815]"
                    >
                      Crafted For
                    </label>
                    <select
                      id="custom-gender"
                      value={forGender}
                      onChange={(e) => setForGender(e.target.value as Gender)}
                      className="mt-1.5 w-full rounded-md border border-[#E6DEC8] bg-white px-3 py-2 text-xs text-[#1A1815] focus:border-[#8C6511] focus:outline-none"
                    >
                      {(['women', 'men'] as Gender[]).map((g) => (
                        <option key={g} value={g}>
                          {GENDER_LABELS[g]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="custom-metal"
                      className="block text-xs font-semibold text-[#1A1815]"
                    >
                      Metal &amp; Diamonds
                    </label>
                    <select
                      id="custom-metal"
                      value={metal}
                      onChange={(e) => setMetal(e.target.value as MetalType)}
                      className="mt-1.5 w-full rounded-md border border-[#E6DEC8] bg-white px-3 py-2 text-xs text-[#1A1815] focus:border-[#8C6511] focus:outline-none"
                    >
                      {(['gold', 'silver', 'platinum', 'diamond'] as MetalType[]).map(
                        (m) => (
                          <option key={m} value={m}>
                            {METAL_LABELS[m]}
                          </option>
                        ),
                      )}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="custom-tradition"
                      className="block text-xs font-semibold text-[#1A1815]"
                    >
                      Indian Folk Craft Style
                    </label>
                    <select
                      id="custom-tradition"
                      value={folkTradition}
                      onChange={(e) => setFolkTradition(e.target.value)}
                      className="mt-1.5 w-full rounded-md border border-[#E6DEC8] bg-white px-3 py-2 text-xs text-[#1A1815] focus:border-[#8C6511] focus:outline-none"
                    >
                      {FOLK_TRADITION_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="custom-budget"
                      className="block text-xs font-semibold text-[#1A1815]"
                    >
                      Estimated Budget (INR)
                    </label>
                    <select
                      id="custom-budget"
                      value={budgetInr}
                      onChange={(e) => setBudgetInr(e.target.value)}
                      className="mt-1.5 w-full rounded-md border border-[#E6DEC8] bg-white px-3 py-2 text-xs text-[#1A1815] focus:border-[#8C6511] focus:outline-none"
                    >
                      {BUDGET_OPTIONS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#1A1815]">
                    How Should {activeWorker.name.split(' ')[0]} Contact You?
                  </p>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {(
                      [
                        'Workshop Call',
                        'WhatsApp Video',
                        'Kolkata Atelier Visit',
                      ] as const
                    ).map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setContactMethod(method)}
                        className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                          contactMethod === method
                            ? 'border-[#8C6511] bg-[#8C6511] text-white'
                            : 'border-[#E6DEC8] bg-white text-[#5C564B] hover:border-[#8C6511]'
                        }`}
                      >
                        {method === 'Workshop Call' ? (
                          <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <MessageSquare
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        )}
                        <span>{method}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="custom-name"
                      className="block text-xs font-semibold text-[#1A1815]"
                    >
                      Your Name
                    </label>
                    <input
                      id="custom-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Rituparna Sen"
                      className="mt-1.5 w-full rounded-md border border-[#E6DEC8] bg-white px-3.5 py-2 text-xs text-[#1A1815] focus:border-[#8C6511] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="custom-phone"
                      className="block text-xs font-semibold text-[#1A1815]"
                    >
                      10-Digit Mobile Number
                    </label>
                    <input
                      id="custom-phone"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="9830123456"
                      className="mt-1.5 w-full rounded-md border border-[#E6DEC8] bg-white px-3.5 py-2 text-xs text-[#1A1815] focus:border-[#8C6511] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="custom-brief"
                    className="block text-xs font-semibold text-[#1A1815]"
                  >
                    Custom Design Idea, Motif, or Stone Details
                  </label>
                  <textarea
                    id="custom-brief"
                    rows={3}
                    required
                    value={designBrief}
                    onChange={(e) => setDesignBrief(e.target.value)}
                    placeholder="E.g. Custom 22K gold Bengal Alpona bridal nath with pearl sahara, or resetting a family solitaire diamond into a filigree ring..."
                    className="mt-1.5 w-full rounded-md border border-[#E6DEC8] bg-white px-3.5 py-2.5 text-xs text-[#1A1815] focus:border-[#8C6511] focus:outline-none"
                  />
                </div>

                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full cursor-pointer rounded-md bg-[#8C6511] px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#6E4F0D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6511]"
                >
                  Send Direct Request to {activeWorker.name}
                </motion.button>
              </form>

              {savedRequests.length > 0 && (
                <div className="mt-6 border-t border-[#E6DEC8] pt-5">
                  <p className="text-xs font-semibold text-[#1A1815]">
                    Recent Custom Workshop Requests ({savedRequests.length})
                  </p>
                  <ul className="mt-3 space-y-2.5">
                    {savedRequests.slice(0, 3).map((req) => (
                      <li
                        key={req.ticketId}
                        className="rounded-md border border-[#E6DEC8] bg-white px-3.5 py-2.5 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#8C6511]">
                            #{req.ticketId} · {req.workerName}
                          </span>
                          <span className="tabular-nums text-[#5C564B]">
                            {req.createdAtLabel}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[#1A1815]">
                          {GENDER_LABELS[req.forGender]}{' '}
                          {CATEGORY_LABELS[req.category]} in{' '}
                          {METAL_LABELS[req.metal]} ({req.folkTradition}) ·{' '}
                          {req.budgetInr}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
