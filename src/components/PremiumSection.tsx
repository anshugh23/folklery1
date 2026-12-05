import {
  ArrowRight,
  Box,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { formatInr } from '../data/catalog';
import {
  CATEGORY_LABELS,
  GENDER_LABELS,
  JewelryProduct,
  METAL_LABELS,
  Premium3DModelId,
} from '../types/jewelry';
import {
  BengalAlponaCornerCrest,
  BengalAlponaDivider,
  BengalRoyalCrownCrest,
} from './BengalAlponaMotif';
import { Premium3DShowcase } from './Premium3DShowcase';
import { ProductVisual } from './ProductVisual';
import { ScrollReveal, ScrollRevealCard } from './ScrollReveal';

interface PremiumSectionProps {
  products: JewelryProduct[];
  patronName?: string;
  onInspect: (product: JewelryProduct) => void;
  onAddToBag: (product: JewelryProduct) => void;
  onBuyNow: (product: JewelryProduct) => void;
}

interface NarrationSegment {
  id: string;
  productId: string | null;
  label: string;
  text: string;
}

function formatInrForSpeech(amount: number): string {
  const crores = Math.floor(amount / 10000000);
  const lakhs = Math.floor((amount % 10000000) / 100000);
  const thousands = Math.floor((amount % 100000) / 1000);
  const remainder = amount % 1000;

  const parts: string[] = [];
  if (crores > 0) parts.push(`${crores} crore`);
  if (lakhs > 0) parts.push(`${lakhs} lakh`);
  if (thousands > 0) parts.push(`${thousands} thousand`);
  if (remainder > 0) parts.push(`${remainder}`);

  return `${parts.join(' ')} Indian rupees`;
}

function buildPieceNarration(
  product: JewelryProduct,
  index: number,
  total: number,
): string {
  const isStatue = product.category === 'sacred_statues';
  const parts: string[] = [
    `${isStatue ? 'Sacred Statue' : 'Creation'} ${index + 1} of ${total}: ${product.name}.`,
    isStatue
      ? `Hand-sculpted Hindu cultural deity statue crafted from ${product.purity}.`
      : `Crafted for ${GENDER_LABELS[product.gender]} in our ${CATEGORY_LABELS[product.category]} vault using ${METAL_LABELS[product.metal]}.`,
    `Specifications: ${product.purity}, weighing ${product.weightGrams.toFixed(1)} grams, originating from ${product.craftOrigin}.`,
  ];

  if (product.artisanHours) {
    parts.push(
      `This creation required ${product.artisanHours} dedicated artisan hours to complete.`,
    );
  }

  parts.push(`Priced at ${formatInrForSpeech(product.priceInr)}.`);
  parts.push(product.description);

  if (product.royalEra && product.antiqueProvenance) {
    parts.push(
      `Royal lineage, ${product.royalEra}: ${product.antiqueProvenance}`,
    );
  }

  if (product.uniquenessStory) {
    parts.push(`Why this piece is unique: ${product.uniquenessStory}`);
  }

  if (product.certification) {
    parts.push(`Accompanied by ${product.certification}.`);
  }

  return parts.join(' ');
}

export function PremiumSection({
  products,
  patronName,
  onInspect,
  onAddToBag,
  onBuyNow,
}: PremiumSectionProps) {
  const speechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceUri, setSelectedVoiceUri] = useState<string>('');
  const [speechRate, setSpeechRate] = useState<number>(1);
  const [playbackState, setPlaybackState] = useState<
    'idle' | 'playing' | 'paused'
  >('idle');
  const [activeSegmentIndex, setActiveSegmentIndex] = useState<number>(0);
  const [singlePieceMode, setSinglePieceMode] = useState<boolean>(false);
  const [active3DModel, setActive3DModel] =
    useState<Premium3DModelId>('ganesha');

  const sessionRef = useRef<number>(0);

  const statueProducts = useMemo(
    () => products.filter((item) => item.category === 'sacred_statues'),
    [products],
  );
  const jewelryProducts = useMemo(
    () => products.filter((item) => item.category !== 'sacred_statues'),
    [products],
  );

  const orderedProducts = useMemo(
    () => [...statueProducts, ...jewelryProducts],
    [statueProducts, jewelryProducts],
  );

  const segments = useMemo<NarrationSegment[]>(() => {
    const intro: NarrationSegment = {
      id: 'vault-intro',
      productId: null,
      label: 'Royal Reserve Vault Overview',
      text: `Welcome to Folkery's Royal Premium Vault. This sanctuary unites ${statueProducts.length} handcrafted golden and diamond Hindu cultural deity statues alongside ${jewelryProducts.length} heirloom diamond, platinum, and royal gold creations. You can also explore our sculptures and solitaires interactively in the 3D Studio.`,
    };

    const pieceSegments = orderedProducts.map((product, index) => ({
      id: product.id,
      productId: product.id,
      label: `${index + 1}. ${product.name}`,
      text: buildPieceNarration(product, index, orderedProducts.length),
    }));

    return [intro, ...pieceSegments];
  }, [orderedProducts, statueProducts.length, jewelryProducts.length]);

  useEffect(() => {
    if (!speechSupported) return;

    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices();
      if (available.length === 0) return;

      const englishVoices = available.filter((v) =>
        v.lang.toLowerCase().startsWith('en'),
      );
      const list = englishVoices.length > 0 ? englishVoices : available;
      setVoices(list);

      setSelectedVoiceUri((prev) => {
        if (prev && list.some((v) => v.voiceURI === prev)) return prev;
        const preferred =
          list.find((v) => v.lang.toLowerCase() === 'en-in') ||
          list.find((v) => v.lang.toLowerCase().startsWith('en-gb')) ||
          list[0];
        return preferred?.voiceURI || '';
      });
    };

    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
    };
  }, [speechSupported]);

  const stopVoice = useCallback(() => {
    sessionRef.current += 1;
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    setPlaybackState('idle');
    setSinglePieceMode(false);
  }, [speechSupported]);

  useEffect(() => {
    return () => {
      sessionRef.current += 1;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakSegmentAt = useCallback(
    (index: number, singleOnly: boolean) => {
      if (!speechSupported || index < 0 || index >= segments.length) {
        stopVoice();
        return;
      }

      const currentSession = sessionRef.current + 1;
      sessionRef.current = currentSession;

      window.speechSynthesis.cancel();

      const segment = segments[index];
      const utterance = new SpeechSynthesisUtterance(segment.text);
      const chosenVoice = voices.find((v) => v.voiceURI === selectedVoiceUri);
      if (chosenVoice) {
        utterance.voice = chosenVoice;
        utterance.lang = chosenVoice.lang;
      } else {
        utterance.lang = 'en-IN';
      }
      utterance.rate = speechRate;
      utterance.pitch = 1;

      utterance.onend = () => {
        if (sessionRef.current !== currentSession) return;
        if (!singleOnly && index + 1 < segments.length) {
          setActiveSegmentIndex(index + 1);
          speakSegmentAt(index + 1, false);
        } else {
          setPlaybackState('idle');
          setSinglePieceMode(false);
        }
      };

      utterance.onerror = (event) => {
        if (sessionRef.current !== currentSession) return;
        if (event.error === 'canceled' || event.error === 'interrupted') return;
        setPlaybackState('idle');
        setSinglePieceMode(false);
      };

      setActiveSegmentIndex(index);
      setSinglePieceMode(singleOnly);
      setPlaybackState('playing');
      window.speechSynthesis.speak(utterance);
    },
    [speechSupported, segments, voices, selectedVoiceUri, speechRate, stopVoice],
  );

  const handleToggleFullTour = () => {
    if (!speechSupported) return;
    if (playbackState === 'playing' && !singlePieceMode) {
      window.speechSynthesis.pause();
      setPlaybackState('paused');
      return;
    }
    if (playbackState === 'paused' && !singlePieceMode) {
      window.speechSynthesis.resume();
      setPlaybackState('playing');
      return;
    }
    speakSegmentAt(0, false);
  };

  const handleDescribePiece = (productId: string) => {
    if (!speechSupported) return;
    const segmentIdx = segments.findIndex((s) => s.productId === productId);
    if (segmentIdx < 0) return;

    const isSamePieceActive =
      activeSegmentIndex === segmentIdx && playbackState !== 'idle';

    if (isSamePieceActive && playbackState === 'playing') {
      stopVoice();
      return;
    }
    speakSegmentAt(segmentIdx, true);
  };

  const handleStepSegment = (delta: number) => {
    const nextIdx = Math.max(
      0,
      Math.min(segments.length - 1, activeSegmentIndex + delta),
    );
    speakSegmentAt(nextIdx, false);
  };

  const handleInspectIn3D = (modelId: Premium3DModelId) => {
    setActive3DModel(modelId);
    const el = document.getElementById('premium-3d-studio');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const activeSegment = segments[activeSegmentIndex] || segments[0];

  return (
    <section
      id="premium-section"
      className="royal-silk-band border-t border-b border-[#DFD1B4] py-16 lg:py-24"
    >
      <div className="mx-auto max-w-[1320px] px-6 lg:px-10">
        {/* Royal Welcome Banner with Bidirectional Fade Animation */}
        <ScrollReveal yOffset={24} className="mb-12">
          <div className="relative overflow-hidden rounded-lg border border-[#C59B27]/70 bg-[#FFFDF9] p-3 shadow-[0_18px_46px_-26px_rgba(140,101,17,0.34)] sm:p-4">
            <div className="relative rounded-md border border-[#DFD1B4] bg-[radial-gradient(ellipse_at_top,_rgba(197,155,39,0.14),_#FAF6EC_68%,_#FFFDF9_100%)] px-6 py-10 text-center sm:px-12 sm:py-14">
              <BengalAlponaCornerCrest className="pointer-events-none absolute top-3 left-3 h-10 w-10 sm:h-12 sm:w-12" />
              <BengalAlponaCornerCrest className="pointer-events-none absolute top-3 right-3 h-10 w-10 rotate-90 sm:h-12 sm:w-12" />
              <BengalAlponaCornerCrest className="pointer-events-none absolute bottom-3 left-3 h-10 w-10 -rotate-90 sm:h-12 sm:w-12" />
              <BengalAlponaCornerCrest className="pointer-events-none absolute right-3 bottom-3 h-10 w-10 rotate-180 sm:h-12 sm:w-12" />

              <div className="flex flex-col items-center">
                <BengalRoyalCrownCrest className="h-12 w-28 sm:h-14 sm:w-32" />
                <p className="mt-3 text-xs font-semibold tracking-[0.22em] text-[#8C6511] uppercase">
                  Sovereign Sanctuary · Banglar Rajbari &amp; Folkery Royal Reserve
                </p>
              </div>

              <h2 className="mx-auto mt-4 max-w-4xl font-serif-display text-4xl font-semibold leading-[1.05] tracking-tight text-[#1A1815] sm:text-5xl lg:text-[4rem] [text-wrap:balance]">
                Welcome to the Premium Royal Vault
              </h2>

              <div className="mx-auto mt-5 max-w-2xl">
                <BengalAlponaDivider className="mx-auto mb-4 max-w-sm" />
                <p className="text-sm leading-relaxed text-[#5C564B] sm:text-base">
                  {patronName
                    ? `Honored ${patronName} — enter our royal gallery of golden Hindu deity statues, VVS diamonds, dense 950 platinum, and sovereign 22K gold heirlooms, each forged in singular editions.`
                    : 'Enter our royal gallery of golden Hindu deity statues, VVS diamonds, dense 950 platinum, and sovereign 22K gold heirlooms, each forged in singular editions.'}
                </p>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Premium Reserve Voice Assistant Panel */}
        <ScrollReveal yOffset={26}>
          <div
            aria-label="Premium Vault Voice Assistant"
            className="rounded-lg border border-[#C59B27]/60 bg-[#FFFDF9] p-5 sm:p-6"
          >
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-[#E6DEC8] bg-[#FAF8F4] text-[#8C6511]">
                {speechSupported ? (
                  <Volume2 className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-5 w-5" aria-hidden="true" />
                )}
              </div>
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#8C6511]">
                  Atelier Voice Curator · Audio Guide
                </p>
                <h3 className="mt-0.5 text-xl font-semibold text-[#1A1815]">
                  Hear Every Sacred Statue &amp; Heirloom Jewel Described Aloud
                </h3>
                <p className="mt-1 text-xs text-[#5C564B]">
                  {speechSupported
                    ? 'Start a complete guided voice tour of the Royal Vault or tap "Describe in Voice" on any statue or jewel below.'
                    : 'Your current browser does not support voice synthesis; you can still read the full curator narration transcript below.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                disabled={!speechSupported}
                onClick={handleToggleFullTour}
                className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#8C6511] px-4 py-2.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#6E4F0D] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {playbackState === 'playing' && !singlePieceMode ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Pause Voice Tour</span>
                  </>
                ) : playbackState === 'paused' && !singlePieceMode ? (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Resume Voice Tour</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Listen to Full Reserve Tour</span>
                  </>
                )}
              </motion.button>

              {playbackState !== 'idle' && (
                <>
                  <button
                    type="button"
                    onClick={() => handleStepSegment(-1)}
                    disabled={activeSegmentIndex <= 0}
                    aria-label="Previous spoken section"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#E6DEC8] bg-[#FAF8F4] text-[#1A1815] transition-colors hover:border-[#8C6511] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepSegment(1)}
                    disabled={activeSegmentIndex >= segments.length - 1}
                    aria-label="Next spoken section"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#E6DEC8] bg-[#FAF8F4] text-[#1A1815] transition-colors hover:border-[#8C6511] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={stopVoice}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#E6DEC8] bg-white px-3 py-2 text-xs font-semibold text-[#5C564B] whitespace-nowrap shrink-0 transition-colors hover:border-[#8C6511] hover:text-[#1A1815]"
                  >
                    <Square className="h-3 w-3" aria-hidden="true" />
                    <span>Stop</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Voice Settings & Live Spoken Transcript */}
          <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#F0EAE0] pt-4 lg:grid-cols-12 lg:items-center">
            <div className="flex flex-wrap items-center gap-3 lg:col-span-5">
              {voices.length > 0 && (
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="premium-voice-select"
                    className="text-[11px] font-semibold text-[#5C564B] whitespace-nowrap"
                  >
                    Narrator Voice
                  </label>
                  <select
                    id="premium-voice-select"
                    value={selectedVoiceUri}
                    onChange={(e) => {
                      setSelectedVoiceUri(e.target.value);
                      if (playbackState === 'playing') {
                        stopVoice();
                      }
                    }}
                    className="max-w-[200px] truncate rounded-md border border-[#E6DEC8] bg-[#FAF8F4] px-2.5 py-1.5 text-xs text-[#1A1815] focus:border-[#8C6511] focus:outline-none"
                  >
                    {voices.map((v) => (
                      <option key={v.voiceURI} value={v.voiceURI}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex items-center gap-1 rounded-md border border-[#E6DEC8] bg-[#FAF8F4] p-0.5">
                {[0.9, 1, 1.15].map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => {
                      setSpeechRate(rate);
                      if (playbackState === 'playing') {
                        stopVoice();
                      }
                    }}
                    className={`cursor-pointer rounded px-2 py-1 text-[11px] font-medium tabular-nums transition-colors ${
                      speechRate === rate
                        ? 'bg-[#8C6511] text-white'
                        : 'text-[#5C564B] hover:text-[#1A1815]'
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-md border border-[#E6DEC8] bg-[#FAF8F4] px-4 py-3 lg:col-span-7">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="inline-flex items-center gap-2 font-semibold text-[#8C6511]">
                  {playbackState === 'playing' && (
                    <span className="inline-flex items-end gap-0.5 h-3" aria-hidden="true">
                      {[0, 0.15, 0.3].map((delay) => (
                        <motion.span
                          key={delay}
                          animate={{ scaleY: [0.35, 1, 0.45] }}
                          transition={{
                            duration: 0.7,
                            repeat: Infinity,
                            delay,
                            ease: 'easeInOut',
                          }}
                          className="w-0.5 h-3 origin-bottom bg-[#8C6511]"
                        />
                      ))}
                    </span>
                  )}
                  <span>
                    {playbackState === 'playing'
                      ? `Speaking Now · ${activeSegment.label}`
                      : playbackState === 'paused'
                        ? `Paused · ${activeSegment.label}`
                        : `Transcript Preview · ${activeSegment.label}`}
                  </span>
                </span>
                <span className="tabular-nums text-[#5C564B]">
                  Chapter {activeSegmentIndex + 1} of {segments.length}
                </span>
              </div>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#5C564B]">
                {activeSegment.text}
              </p>
            </div>
          </div>
          </div>
        </ScrollReveal>

        {/* Interactive 3D Reserve Studio */}
        <ScrollReveal>
          <Premium3DShowcase
            activeModel={active3DModel}
            onSelectModel={setActive3DModel}
          />
        </ScrollReveal>

        {/* Sacred Golden & Diamond Hindu Deity Statues Gallery */}
        {statueProducts.length > 0 && (
          <div className="mt-16">
            <ScrollReveal>
              <div className="flex flex-col justify-between gap-6 border-b border-[#E6DEC8] pb-7 md:flex-row md:items-end">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold tracking-widest text-[#8C6511]">
                    Sacred Sanctum · 22K Solid Gold &amp; VVS Diamond Murtis
                  </p>
                  <h3 className="mt-2 text-3xl font-semibold tracking-tight text-[#1A1815] sm:text-4xl [text-wrap:balance]">
                    Golden Hindu Deity Statues in Gold &amp; Diamonds
                  </h3>
                </div>
                <p className="max-w-md text-sm leading-relaxed text-[#5C564B]">
                  Hand-sculpted by hereditary temple sthapatis and Bowbazar
                  diamond setters in solid 22K gold encrusted with VVS1 and Polki
                  diamonds—created for private mandirs and heirloom devotion.
                </p>
              </div>
            </ScrollReveal>

            <div className="mt-8 grid grid-cols-1 gap-7 lg:grid-cols-3">
              {statueProducts.map((product, index) => {
                const isSpeakingThisPiece =
                  playbackState !== 'idle' &&
                  activeSegment.productId === product.id;

                return (
                  <ScrollRevealCard key={product.id} index={index}>
                    <motion.article
                      whileHover={{ y: -4 }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      className={`flex h-full flex-col justify-between overflow-hidden rounded-lg border bg-white transition-shadow duration-200 hover:border-[#C59B27] hover:shadow-[0_16px_36px_-18px_rgba(140,101,17,0.28)] ${
                        isSpeakingThisPiece
                          ? 'border-[#8C6511] shadow-[0_12px_30px_-14px_rgba(140,101,17,0.28)]'
                          : 'border-[#E6DEC8]'
                      }`}
                    >
                      <div>
                        <button
                          type="button"
                          onClick={() => onInspect(product)}
                          className="relative block aspect-[4/3] w-full cursor-pointer overflow-hidden bg-[#F5F1E8] text-left"
                        >
                          <ProductVisual
                            imageUrl={product.imageUrl}
                            alt={product.name}
                            category={product.category}
                            metal={product.metal}
                            focusClass={product.imageFocusClass}
                            className="transition-transform duration-300 hover:scale-[1.04]"
                          />
                        </button>

                        <div className="p-6">
                          <div className="flex items-center justify-between gap-2 text-xs text-[#5C564B]">
                            <span>Sacred Gold &amp; Diamond Statue</span>
                            <span className="font-semibold text-[#8C6511]">
                              {isSpeakingThisPiece
                                ? 'Narrating'
                                : 'Sanctum Edition'}
                            </span>
                          </div>

                          <h4 className="mt-2 text-xl font-semibold text-[#1A1815] [text-wrap:balance]">
                            <button
                              type="button"
                              onClick={() => onInspect(product)}
                              className="cursor-pointer text-left transition-colors hover:text-[#8C6511]"
                            >
                              {product.name}
                            </button>
                          </h4>

                          <p className="mt-1 text-xs text-[#5C564B]">
                            {product.purity}
                            {product.artisanHours ? (
                              <>
                                <span aria-hidden="true"> · </span>
                                <span className="tabular-nums">
                                  {product.artisanHours} Artisan Hours
                                </span>
                              </>
                            ) : null}
                          </p>

                          <div className="mt-3.5 rounded-md border border-[#E6DEC8] bg-[#FAF8F4] p-3.5">
                            <p className="text-[11px] font-semibold text-[#8C6511]">
                              Why This Sculpture Is Unique
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-[#1A1815]">
                              {product.uniquenessStory || product.description}
                            </p>
                            {product.royalEra && (
                              <p className="mt-2 border-t border-[#E6DEC8] pt-2 text-[11px] text-[#5C564B]">
                                {product.royalEra}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="border-t border-[#F0EAE0] px-6 py-4">
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="font-mono-num text-lg font-semibold text-[#1A1815]">
                            {formatInr(product.priceInr)}
                          </p>
                          <p className="tabular-nums text-xs text-[#5C564B]">
                            {product.weightGrams.toFixed(1)} g · {product.craftOrigin}
                          </p>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          {product.model3dId && (
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              onClick={() =>
                                handleInspectIn3D(product.model3dId!)
                              }
                              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#E6DEC8] bg-[#FAF8F4] px-2.5 py-2 text-[11px] font-semibold text-[#1A1815] whitespace-nowrap transition-colors hover:border-[#8C6511] hover:text-[#8C6511]"
                            >
                              <Box className="h-3.5 w-3.5 text-[#8C6511]" aria-hidden="true" />
                              <span>View 3D</span>
                            </motion.button>
                          )}
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            disabled={!speechSupported}
                            onClick={() => handleDescribePiece(product.id)}
                            className={`inline-flex cursor-pointer items-center gap-1 rounded-md border px-2.5 py-2 text-[11px] font-semibold whitespace-nowrap transition-colors disabled:opacity-50 ${
                              isSpeakingThisPiece && playbackState === 'playing'
                                ? 'border-[#8C6511] bg-[#8C6511] text-white'
                                : 'border-[#E6DEC8] bg-white text-[#8C6511] hover:border-[#8C6511]'
                            }`}
                          >
                            {isSpeakingThisPiece && playbackState === 'playing' ? (
                              <>
                                <Square className="h-3 w-3" aria-hidden="true" />
                                <span>Stop</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Voice</span>
                              </>
                            )}
                          </motion.button>
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            onClick={() => onAddToBag(product)}
                            className="flex-1 cursor-pointer rounded-md border border-[#8C6511] bg-[#FAF8F4] px-3 py-2 text-xs font-semibold text-[#8C6511] whitespace-nowrap transition-colors hover:border-[#6E4F0D]"
                          >
                            Add to Bag
                          </motion.button>
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            onClick={() => onBuyNow(product)}
                            className="flex-1 cursor-pointer rounded-md bg-[#8C6511] px-3 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#6E4F0D]"
                          >
                            Buy Now
                          </motion.button>
                        </div>
                      </div>
                    </motion.article>
                  </ScrollRevealCard>
                );
              })}
            </div>
          </div>
        )}

        {/* Premium Reserve Fine Jewelry */}
        <div className="mt-16">
          <ScrollReveal>
            <div className="flex flex-col justify-between gap-6 border-b border-[#E6DEC8] pb-8 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-widest text-[#8C6511]">
                  Reserve Vault · Diamond, Platinum &amp; Royal Gold
                </p>
                <h3 className="mt-2 text-3xl font-semibold tracking-tight text-[#1A1815] sm:text-4xl [text-wrap:balance]">
                  The Premium Heirloom Jewelry Collection
                </h3>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-[#5C564B]">
                Each reserve jewel unites certified VVS diamonds, 950 platinum,
                and hand-worked 22K folk gold. Every piece below documents why its
                craft and gemstone provenance cannot be replicated.
              </p>
            </div>
          </ScrollReveal>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
            {jewelryProducts.map((product, index) => {
              const isSpeakingThisPiece =
                playbackState !== 'idle' &&
                activeSegment.productId === product.id;

              return (
                <ScrollRevealCard
                  key={product.id}
                  index={index}
                  className={index === 0 ? 'lg:col-span-2' : ''}
                >
                  <motion.article
                    whileHover={{ y: -3 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className={`flex h-full flex-col overflow-hidden rounded-lg border bg-white transition-shadow duration-200 hover:border-[#C59B27] hover:shadow-[0_14px_34px_-16px_rgba(140,101,17,0.22)] ${
                      isSpeakingThisPiece
                        ? 'border-[#8C6511] shadow-[0_12px_30px_-14px_rgba(140,101,17,0.28)]'
                        : 'border-[#E6DEC8]'
                    } ${index === 0 ? 'lg:grid lg:grid-cols-12' : ''}`}
                  >
                    <button
                      type="button"
                      onClick={() => onInspect(product)}
                      className={`relative block w-full cursor-pointer overflow-hidden bg-[#F5F1E8] text-left ${
                        index === 0
                          ? 'aspect-[4/3] lg:col-span-6 lg:aspect-auto lg:h-full'
                          : 'aspect-[4/3]'
                      }`}
                    >
                      <ProductVisual
                        imageUrl={product.imageUrl}
                        alt={product.name}
                        category={product.category}
                        metal={product.metal}
                        focusClass={product.imageFocusClass}
                        className="transition-transform duration-300 hover:scale-[1.03]"
                      />
                    </button>

                    <div
                      className={`flex flex-1 flex-col justify-between p-6 sm:p-7 ${
                        index === 0 ? 'lg:col-span-6' : ''
                      }`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C564B]">
                          <span>
                            {GENDER_LABELS[product.gender]}
                            <span aria-hidden="true"> · </span>
                            {CATEGORY_LABELS[product.category]}
                            <span aria-hidden="true"> · </span>
                            {METAL_LABELS[product.metal]}
                          </span>
                          <span className="font-semibold text-[#8C6511]">
                            {isSpeakingThisPiece
                              ? 'Narrating in Voice'
                              : 'Premium Reserve'}
                          </span>
                        </div>

                        <div className="mt-2.5 flex flex-wrap items-start justify-between gap-3">
                          <h4 className="text-2xl font-semibold text-[#1A1815] [text-wrap:balance]">
                            <button
                              type="button"
                              onClick={() => onInspect(product)}
                              className="cursor-pointer text-left transition-colors hover:text-[#8C6511]"
                            >
                              {product.name}
                            </button>
                          </h4>

                          <div className="flex items-center gap-2">
                            {product.model3dId && (
                              <motion.button
                                type="button"
                                whileTap={{ scale: 0.96 }}
                                onClick={() =>
                                  handleInspectIn3D(product.model3dId!)
                                }
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#E6DEC8] bg-[#FAF8F4] px-3 py-1.5 text-xs font-semibold text-[#1A1815] whitespace-nowrap shrink-0 transition-colors hover:border-[#8C6511] hover:text-[#8C6511]"
                              >
                                <Box
                                  className="h-3.5 w-3.5 text-[#8C6511]"
                                  aria-hidden="true"
                                />
                                <span>View in 3D</span>
                              </motion.button>
                            )}

                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              disabled={!speechSupported}
                              onClick={() => handleDescribePiece(product.id)}
                              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                                isSpeakingThisPiece &&
                                playbackState === 'playing'
                                  ? 'border-[#8C6511] bg-[#8C6511] text-white'
                                  : 'border-[#E6DEC8] bg-[#FAF8F4] text-[#8C6511] hover:border-[#8C6511]'
                              }`}
                            >
                              {isSpeakingThisPiece &&
                              playbackState === 'playing' ? (
                                <>
                                  <Square
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                  />
                                  <span>Stop Voice</span>
                                </>
                              ) : (
                                <>
                                  <Volume2
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                  <span>Describe in Voice</span>
                                </>
                              )}
                            </motion.button>
                          </div>
                        </div>

                        <p className="mt-1 text-xs text-[#5C564B]">
                          {product.purity}
                          {product.artisanHours ? (
                            <>
                              <span aria-hidden="true"> · </span>
                              <span className="tabular-nums">
                                {product.artisanHours} Artisan Hours
                              </span>
                            </>
                          ) : null}
                        </p>

                        {/* Explicit Uniqueness Explanation required for every Premium piece */}
                        <div className="mt-4 rounded-md border border-[#E6DEC8] bg-[#FAF8F4] p-4">
                          <p className="text-xs font-semibold text-[#8C6511]">
                            Why This Piece Is Unique
                          </p>
                          <p className="mt-1.5 text-sm leading-relaxed text-[#1A1815]">
                            {product.uniquenessStory || product.description}
                          </p>
                          {product.royalEra && product.antiqueProvenance && (
                            <p className="mt-2 border-t border-[#E6DEC8] pt-2 text-xs leading-relaxed text-[#5C564B]">
                              <span className="font-semibold text-[#1A1815]">
                                Royal Lineage ({product.royalEra}):
                              </span>{' '}
                              {product.antiqueProvenance}
                            </p>
                          )}
                          {product.certification && (
                            <p className="mt-2 text-xs text-[#5C564B]">
                              Certification: {product.certification}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#F0EAE0] pt-4">
                        <div>
                          <p className="font-mono-num text-lg font-medium text-[#1A1815]">
                            {formatInr(product.priceInr)}
                          </p>
                          <p className="tabular-nums text-xs text-[#5C564B]">
                            {product.weightGrams.toFixed(1)} g ·{' '}
                            {product.craftOrigin}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => onInspect(product)}
                            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#5C564B] whitespace-nowrap shrink-0 transition-colors hover:text-[#1A1815]"
                          >
                            <span>Details</span>
                            <ArrowRight
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </button>
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            onClick={() => onAddToBag(product)}
                            className="cursor-pointer rounded-md border border-[#8C6511] bg-[#FAF8F4] px-3.5 py-2 text-xs font-semibold text-[#8C6511] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#6E4F0D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6511]"
                          >
                            Add to Bag
                          </motion.button>
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            onClick={() => onBuyNow(product)}
                            className="cursor-pointer rounded-md bg-[#8C6511] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#6E4F0D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6511]"
                          >
                            Buy Now
                          </motion.button>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                </ScrollRevealCard>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
