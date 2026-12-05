import {
  ArrowLeft,
  Box,
  Check,
  ShieldCheck,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { formatInr } from '../data/catalog';
import {
  AGE_GROUP_LABELS,
  CATEGORY_LABELS,
  CustomerReview,
  GENDER_LABELS,
  JewelryProduct,
  METAL_LABELS,
  REGION_LABELS,
  STYLE_LABELS,
} from '../types/jewelry';
import {
  BengalAlponaCornerCrest,
  BengalAlponaDivider,
} from './BengalAlponaMotif';
import { Premium3DShowcase } from './Premium3DShowcase';
import { ProductCard } from './ProductCard';
import { ProductVisual } from './ProductVisual';
import { ScrollReveal, ScrollRevealCard } from './ScrollReveal';

interface ProductDetailPageProps {
  product: JewelryProduct;
  relatedProducts: JewelryProduct[];
  reviews: CustomerReview[];
  onBack: () => void;
  onSelectProduct: (product: JewelryProduct) => void;
  onAddToBag: (product: JewelryProduct, selectedSize: string) => void;
  onBuyNow: (product: JewelryProduct, selectedSize: string) => void;
  onCustomizeWithKarigar: () => void;
  onWriteReview: (productId: string) => void;
}

function getCraftsmanshipDossier(product: JewelryProduct): {
  headline: string;
  technique: string;
  careGuide: string;
  packaging: string;
} {
  if (product.category === 'sacred_statues') {
    return {
      headline: 'Madhuchishta Lost-Wax Casting & Temple Chasing',
      technique:
        'Cast from a single solid beeswax carving in pure 22K BIS-hallmarked gold, followed by months of fine hand-chasing using miniature steel chisels (chheni) to carve lotus petals, silk pleats, and divine facial poise before certified diamond setters calibrate every VVS1 & Polki collet.',
      careGuide:
        'Dust gently with a dry camel-hair brush or soft unbleached muslin cloth. Avoid abrasive liquid polishes around diamond pavé channels; Folkery provides complimentary annual ultrasonic spa restoration at our Kolkata atelier.',
      packaging:
        'Delivered via insured armored white-glove courier inside a velvet-lined seasoned teakwood sanctuary chest with sealed BIS 916 hallmark & IGI/GIA dossiers.',
    };
  }
  if (product.metal === 'diamond' || product.metal === 'platinum') {
    return {
      headline: 'Precision 950 Platinum Forging & Microscope Pavé Setting',
      technique:
        'Cold-forged from high-density 950 platinum billets and paired with hand-carved 18K gold galleries where specified. Each natural diamond is graded for cut symmetry and set under 40x stereoscopic magnification so prongs lie flush and snag-free.',
      careGuide:
        'Soak briefly in lukewarm mild soapy water and brush softly beneath the diamond pavilion twice a month to preserve optical fire. Store wrapped individually in soft acid-free suede.',
      packaging:
        'Includes tamper-evident IGI/GIA diamond dossier, PGI 950 platinum purity certificate, and insured velvet presentation vault.',
    };
  }
  if (product.metal === 'silver') {
    return {
      headline: 'Hand-Twisted Tarakasi & Natural Artisan Oxidation',
      technique:
        'Drawn from pure 925 sterling silver ingots into fine filigree wire and hand-soldered over charcoal by Shantipur and Cuttack silversmiths, then bathed in natural herbal patina to bring sculptural folk motifs into crisp relief.',
      careGuide:
        'Keep in the supplied anti-tarnish airtight pouch away from perfume or direct humidity. Light buffing with a dry cotton flannel keeps raised silver crests luminous while preserving recessed antique shading.',
      packaging:
        'Presented in a Folkery Alpona cotton-lined keepsake box with 925 sterling authenticity card.',
    };
  }
  return {
    headline: 'Bowbazar Rawa Granulation, Pierced Jali & Repoussé Goldwork',
    technique:
      'Forged in 22K BIS-hallmarked gold using hereditary Bengal and pan-Indian bench methods—combining delicate pierced filigree, microscopic rawa gold spheres fused without visible solder seams, and hand-struck brass die floral reliefs.',
    careGuide:
      'Wear after applying fragrances or cosmetics. Wipe gently with a soft dry chamois after each ceremony and store flat in separate velvet compartments to protect fine filigree edges.',
    packaging:
      'Ships insured to your registered home address inside an ivory-and-gold Folkery heirloom box accompanied by the HUID BIS 916 Hallmark certificate.',
  };
}

export function ProductDetailPage({
  product,
  relatedProducts,
  reviews,
  onBack,
  onSelectProduct,
  onAddToBag,
  onBuyNow,
  onCustomizeWithKarigar,
  onWriteReview,
}: ProductDetailPageProps) {
  const [selectedSize, setSelectedSize] = useState<string>(
    product.sizes[0] ?? 'Standard',
  );
  const [viewMode, setViewMode] = useState<'photo' | '3d'>('photo');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    setSelectedSize(product.sizes[0] ?? 'Standard');
    setViewMode('photo');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsSpeaking(false);
    };
  }, [product]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onBack();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onBack]);

  const activeTags = [
    product.isBestSeller && 'Best Seller',
    product.isAdminChoice && 'Admin Choice',
    product.isAntique && 'Antique Collection',
    product.isPremium && 'Premium Reserve',
  ].filter((tag): tag is string => Boolean(tag));

  const dossier = useMemo(() => getCraftsmanshipDossier(product), [product]);

  const matchingReviews = useMemo(() => {
    const specific = reviews.filter((r) => r.productId === product.id);
    return specific.length > 0 ? specific : reviews.slice(0, 2);
  }, [reviews, product.id]);

  const handleToggleVoiceRead = () => {
    if (!speechSupported) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const script = [
      `${product.name}.`,
      `${GENDER_LABELS[product.gender]} ${CATEGORY_LABELS[product.category]} crafted in ${METAL_LABELS[product.metal]}, ${product.purity}, weighing ${product.weightGrams.toFixed(1)} grams, originating from ${product.craftOrigin}.`,
      `Priced at ${product.priceInr.toLocaleString('en-IN')} rupees.`,
      product.description,
      product.royalEra && product.antiqueProvenance
        ? `Royal heritage, ${product.royalEra}: ${product.antiqueProvenance}`
        : '',
      product.uniquenessStory
        ? `What makes this creation unique: ${product.uniquenessStory}`
        : `Atelier note: ${product.adminNote}`,
      `${dossier.headline}: ${dossier.technique}`,
    ]
      .filter(Boolean)
      .join(' ');

    const utterance = new SpeechSynthesisUtterance(script);
    utterance.lang = 'en-IN';
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <motion.div
      key={product.id}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="min-h-screen"
    >
      {/* Top Full-Page Return & Breadcrumb Bar */}
      <div className="border-b border-[#DFD1B4] bg-[#F4EDE0]/90">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-6 py-4 lg:px-10">
          <div className="flex flex-wrap items-center gap-3">
            <motion.button
              type="button"
              whileHover={{ x: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={onBack}
              className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#8C6511] bg-white px-4 py-2 text-xs font-semibold text-[#8C6511] whitespace-nowrap shrink-0 transition-colors hover:bg-[#8C6511] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to All Collections</span>
            </motion.button>

            <p className="text-xs text-[#5C564B]">
              <span>{GENDER_LABELS[product.gender]}</span>
              <span aria-hidden="true"> · </span>
              <span>{CATEGORY_LABELS[product.category]}</span>
              <span aria-hidden="true"> · </span>
              <span className="font-medium text-[#1A1815]">
                {product.subCategory}
              </span>
            </p>
          </div>

          <button
            type="button"
            disabled={!speechSupported}
            onClick={handleToggleVoiceRead}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors disabled:opacity-50 ${
              isSpeaking
                ? 'border-[#8C6511] bg-[#8C6511] text-white'
                : 'border-[#E6DEC8] bg-white text-[#1A1815] hover:border-[#8C6511] hover:text-[#8C6511]'
            }`}
          >
            {speechSupported ? (
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>
              {isSpeaking
                ? 'Stop Audio Description'
                : 'Listen to Full Piece Description'}
            </span>
          </button>
        </div>
      </div>

      {/* Primary Hero Showcase & Purchase Column */}
      <section className="royal-silk-band relative border-b border-[#DFD1B4] py-10 lg:py-14">
        <BengalAlponaCornerCrest className="pointer-events-none absolute top-4 left-4 hidden h-10 w-10 lg:block" />
        <BengalAlponaCornerCrest className="pointer-events-none absolute top-4 right-4 hidden h-10 w-10 rotate-90 lg:block" />

        <div className="mx-auto max-w-[1320px] px-6 lg:px-10">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            {/* Left: Studio Photography & Optional 3D Inspector */}
            <div className="lg:col-span-6">
              {product.model3dId && (
                <div className="mb-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setViewMode('photo')}
                    className={`cursor-pointer rounded-md border px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                      viewMode === 'photo'
                        ? 'border-[#8C6511] bg-[#8C6511] text-white'
                        : 'border-[#E6DEC8] bg-white text-[#5C564B] hover:border-[#8C6511]'
                    }`}
                  >
                    Studio Photography
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('3d')}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                      viewMode === '3d'
                        ? 'border-[#8C6511] bg-[#8C6511] text-white'
                        : 'border-[#E6DEC8] bg-white text-[#8C6511] hover:border-[#8C6511]'
                    }`}
                  >
                    <Box className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Interactive 3D Sculpture View</span>
                  </button>
                </div>
              )}

              {viewMode === '3d' && product.model3dId ? (
                <div className="-mt-10">
                  <Premium3DShowcase
                    activeModel={product.model3dId}
                    onSelectModel={() => {}}
                  />
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden rounded-lg border border-[#E6DEC8] bg-white shadow-[0_18px_46px_-26px_rgba(140,101,17,0.28)]"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#F5F1E8]">
                    <ProductVisual
                      imageUrl={product.imageUrl}
                      alt={product.name}
                      category={product.category}
                      metal={product.metal}
                      focusClass={product.imageFocusClass}
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6DEC8] bg-white px-5 py-3 text-xs text-[#5C564B]">
                    <span>Origin: {product.craftOrigin}</span>
                    <span className="tabular-nums font-medium text-[#1A1815]">
                      {product.weightGrams.toFixed(1)} g · {product.purity}
                    </span>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Right: Full Purchase & Specification Overview */}
            <div className="rounded-lg border border-[#E6DEC8] bg-white p-6 sm:p-8 lg:col-span-6">
              {activeTags.length > 0 && (
                <p className="text-xs font-semibold tracking-wider text-[#8C6511]">
                  {activeTags.join(' · ')}
                </p>
              )}

              <h1 className="mt-2 font-serif-display text-3xl font-semibold leading-tight text-[#1A1815] sm:text-4xl [text-wrap:balance]">
                {product.name}
              </h1>

              <p className="mt-2 text-xs text-[#5C564B]">
                {STYLE_LABELS[product.style]}
                <span aria-hidden="true"> · </span>
                {REGION_LABELS[product.region]}
              </p>

              <div className="mt-5 flex flex-wrap items-baseline justify-between gap-3 border-t border-b border-[#F0EAE0] py-4">
                <div>
                  <span className="font-mono-num text-3xl font-semibold text-[#1A1815]">
                    {formatInr(product.priceInr)}
                  </span>
                  <p className="mt-0.5 text-xs text-[#5C564B]">
                    Inclusive of GST, BIS Hallmark &amp; Insured Vault Transit
                  </p>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C6511]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Certified Authentic</span>
                </div>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-[#1A1815] sm:text-base">
                {product.description}
              </p>

              {/* Complete Specs Matrix */}
              <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 rounded-md border border-[#E6DEC8] bg-[#FAF8F4] p-4 text-xs">
                <div>
                  <dt className="text-[#5C564B]">Purity &amp; Gemstones</dt>
                  <dd className="mt-0.5 font-semibold text-[#1A1815]">
                    {product.purity}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#5C564B]">Net Precious Weight</dt>
                  <dd className="mt-0.5 tabular-nums font-semibold text-[#1A1815]">
                    {product.weightGrams.toFixed(1)} grams
                  </dd>
                </div>
                <div>
                  <dt className="text-[#5C564B]">Atelier Origin</dt>
                  <dd className="mt-0.5 font-semibold text-[#1A1815]">
                    {product.craftOrigin}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#5C564B]">Recommended Age</dt>
                  <dd className="mt-0.5 font-semibold text-[#1A1815]">
                    {product.ageGroups
                      .map((age) => AGE_GROUP_LABELS[age].split('(')[0].trim())
                      .join(', ')}
                  </dd>
                </div>
                {product.artisanHours && (
                  <div>
                    <dt className="text-[#5C564B]">Master Bench Hours</dt>
                    <dd className="mt-0.5 tabular-nums font-semibold text-[#1A1815]">
                      {product.artisanHours} handcrafted hours
                    </dd>
                  </div>
                )}
                <div>
                  <dt className="text-[#5C564B]">Certification</dt>
                  <dd className="mt-0.5 font-semibold text-[#1A1815]">
                    {product.certification || 'BIS HUID Hallmark & Purity Card'}
                  </dd>
                </div>
              </dl>

              {/* Size / Variant Selector */}
              <div className="mt-6">
                <p className="text-xs font-semibold text-[#1A1815]">
                  Select Size / Specification
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {product.sizes.map((size) => {
                    const active = selectedSize === size;
                    return (
                      <motion.button
                        key={size}
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => setSelectedSize(size)}
                        className={`cursor-pointer rounded-md border px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                          active
                            ? 'border-[#8C6511] bg-[#8C6511] text-white'
                            : 'border-[#E6DEC8] bg-white text-[#1A1815] hover:border-[#8C6511]'
                        }`}
                      >
                        {size}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Primary Commerce Actions */}
              <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-[#F0EAE0] pt-6">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() =>
                    onAddToBag(product, selectedSize || product.sizes[0])
                  }
                  className="cursor-pointer rounded-md border border-[#8C6511] bg-[#FAF8F4] px-5 py-3 text-sm font-semibold text-[#8C6511] whitespace-nowrap transition-colors hover:border-[#6E4F0D]"
                >
                  Add to Bag
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() =>
                    onBuyNow(product, selectedSize || product.sizes[0])
                  }
                  className="flex-1 cursor-pointer rounded-md bg-[#8C6511] px-6 py-3 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#6E4F0D]"
                >
                  Buy Now · {formatInr(product.priceInr)}
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={onCustomizeWithKarigar}
                  className="cursor-pointer rounded-md border border-[#E6DEC8] bg-white px-4 py-3 text-xs font-semibold text-[#5C564B] whitespace-nowrap transition-colors hover:border-[#8C6511] hover:text-[#8C6511]"
                >
                  Customize with Karigar
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Deep Craftsmanship, Heritage, Provenance & Care Dossier */}
      <section className="royal-ivory-band py-14 lg:py-20">
        <div className="mx-auto max-w-[1320px] space-y-10 px-6 lg:px-10">
          <ScrollReveal>
            <BengalAlponaDivider className="mb-8" />
            <div className="max-w-3xl">
              <p className="text-xs font-semibold tracking-widest text-[#8C6511]">
                Complete Piece Dossier · Craftsmanship &amp; Provenance
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#1A1815] [text-wrap:balance]">
                Everything About This Creation
              </h2>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <ScrollRevealCard index={0}>
              <div className="h-full rounded-lg border border-[#E6DEC8] bg-[#FAF8F4] p-6">
                <p className="text-xs font-semibold text-[#8C6511]">
                  01. Artisanal Technique
                </p>
                <h3 className="mt-1.5 text-lg font-semibold text-[#1A1815]">
                  {dossier.headline}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#5C564B]">
                  {dossier.technique}
                </p>
              </div>
            </ScrollRevealCard>

            <ScrollRevealCard index={1}>
              <div className="h-full rounded-lg border border-[#E6DEC8] bg-[#FAF8F4] p-6">
                <p className="text-xs font-semibold text-[#8C6511]">
                  02.{' '}
                  {product.isAntique
                    ? 'Royal Lineage & Era'
                    : 'Uniqueness & Curator Note'}
                </p>
                <h3 className="mt-1.5 text-lg font-semibold text-[#1A1815]">
                  {product.royalEra || 'Folkery Reserve Provenance'}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#5C564B]">
                  {product.antiqueProvenance ||
                    product.uniquenessStory ||
                    product.adminNote}
                </p>
                {product.uniquenessStory && product.antiqueProvenance && (
                  <p className="mt-3 border-t border-[#E6DEC8] pt-3 text-xs leading-relaxed text-[#1A1815]">
                    {product.uniquenessStory}
                  </p>
                )}
              </div>
            </ScrollRevealCard>

            <ScrollRevealCard index={2}>
              <div className="h-full rounded-lg border border-[#E6DEC8] bg-[#FAF8F4] p-6">
                <p className="text-xs font-semibold text-[#8C6511]">
                  03. Care, Vault Packaging &amp; Assurance
                </p>
                <h3 className="mt-1.5 text-lg font-semibold text-[#1A1815]">
                  Preservation &amp; Insured Delivery
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#5C564B]">
                  {dossier.careGuide}
                </p>
                <p className="mt-3 border-t border-[#E6DEC8] pt-3 text-xs leading-relaxed text-[#1A1815]">
                  {dossier.packaging}
                </p>
              </div>
            </ScrollRevealCard>
          </div>

          {/* Curator Note & Guarantees Strip */}
          <ScrollReveal>
            <div className="flex flex-col justify-between gap-6 rounded-lg border border-[#C59B27]/50 bg-white p-6 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3.5">
                <Sparkles
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#8C6511]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-semibold text-[#8C6511]">
                    Atelier Curator Note
                  </p>
                  <p className="mt-1 text-sm text-[#1A1815]">
                    {product.adminNote}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-4 text-xs font-medium text-[#5C564B]">
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Check className="h-3.5 w-3.5 text-[#8C6511]" aria-hidden="true" />
                  100% Certified Purity
                </span>
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Check className="h-3.5 w-3.5 text-[#8C6511]" aria-hidden="true" />
                  Direct Karigar Resizing
                </span>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Matching Patron Reviews on Product Page */}
      <section className="royal-silk-band border-t border-[#DFD1B4] py-14">
        <div className="mx-auto max-w-[1320px] px-6 lg:px-10">
          <ScrollReveal>
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6DEC8] pb-6">
              <div>
                <p className="text-xs font-semibold tracking-widest text-[#8C6511]">
                  Patron Voices
                </p>
                <h2 className="mt-1 text-2xl font-semibold text-[#1A1815]">
                  Customer Reviews &amp; Experiences
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onWriteReview(product.id)}
                className="cursor-pointer rounded-md border border-[#8C6511] bg-white px-4 py-2 text-xs font-semibold text-[#8C6511] whitespace-nowrap transition-colors hover:bg-[#8C6511] hover:text-white"
              >
                Write a Star Review for This Piece
              </button>
            </div>
          </ScrollReveal>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            {matchingReviews.map((review, index) => (
              <ScrollRevealCard key={review.id} index={index}>
                <div className="h-full rounded-lg border border-[#E6DEC8] bg-white p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`h-3.5 w-3.5 ${
                            s <= review.rating
                              ? 'fill-[#C59B27] text-[#C59B27]'
                              : 'text-[#E6DEC8]'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <span className="tabular-nums text-xs text-[#5C564B]">
                      {review.createdAtLabel}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-sm font-semibold text-[#1A1815]">
                    {review.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5C564B]">
                    &ldquo;{review.experience}&rdquo;
                  </p>
                  <p className="mt-3 text-xs font-medium text-[#1A1815]">
                    {review.reviewerName} · {review.city}
                  </p>
                </div>
              </ScrollRevealCard>
            ))}
          </div>
        </div>
      </section>

      {/* Related Creations */}
      {relatedProducts.length > 0 && (
        <section className="royal-ivory-band border-t border-[#DFD1B4] py-14 lg:py-18">
          <div className="mx-auto max-w-[1320px] px-6 lg:px-10">
            <ScrollReveal>
              <h2 className="text-2xl font-semibold text-[#1A1815]">
                Explore Similar Heirloom Creations
              </h2>
            </ScrollReveal>
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
              {relatedProducts.map((item, idx) => (
                <ScrollRevealCard key={item.id} index={idx}>
                  <ProductCard
                    product={item}
                    onInspect={onSelectProduct}
                    onQuickAdd={(p) => onAddToBag(p, p.sizes[0] || 'Standard')}
                    onBuyNow={(p) => onBuyNow(p, p.sizes[0] || 'Standard')}
                  />
                </ScrollRevealCard>
              ))}
            </div>
          </div>
        </section>
      )}
    </motion.div>
  );
}
