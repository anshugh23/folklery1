import { Check, MessageSquarePlus, Star } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { CustomerReview, JewelryProduct, UserProfile } from '../types/jewelry';
import { BengalAlponaDivider } from './BengalAlponaMotif';
import { ScrollReveal, ScrollRevealCard } from './ScrollReveal';

interface ReviewsSectionProps {
  reviews: CustomerReview[];
  catalog: JewelryProduct[];
  userProfile: UserProfile | null;
  preselectedProductId?: string;
  onAddReview: (review: Omit<CustomerReview, 'id' | 'createdAtLabel'>) => void;
}

const RATING_LABELS: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: 'Needs Attention',
  2: 'Fair Experience',
  3: 'Good Craft',
  4: 'Very Good Quality',
  5: 'Sovereign Heirloom Craft',
};

export function ReviewsSection({
  reviews,
  catalog,
  userProfile,
  preselectedProductId,
  onAddReview,
}: ReviewsSectionProps) {
  const [selectedStarFilter, setSelectedStarFilter] = useState<number | 'all'>(
    'all',
  );
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [reviewerName, setReviewerName] = useState(userProfile?.name || '');
  const [city, setCity] = useState('Kolkata');
  const [productId, setProductId] = useState(
    preselectedProductId || catalog[0]?.id || 'overall',
  );
  const [title, setTitle] = useState('');
  const [experience, setExperience] = useState('');
  const [formError, setFormError] = useState('');
  const [justSubmitted, setJustSubmitted] = useState(false);

  useEffect(() => {
    if (userProfile?.name) {
      setReviewerName((prev) => prev || userProfile.name);
    }
  }, [userProfile]);

  useEffect(() => {
    if (preselectedProductId) {
      setProductId(preselectedProductId);
    }
  }, [preselectedProductId]);

  useEffect(() => {
    if (!justSubmitted) return;
    const t = window.setTimeout(() => setJustSubmitted(false), 4000);
    return () => window.clearTimeout(t);
  }, [justSubmitted]);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return 5.0;
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return sum / reviews.length;
  }, [reviews]);

  const starCounts = useMemo(() => {
    const counts: Record<1 | 2 | 3 | 4 | 5, number> = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    };
    reviews.forEach((r) => {
      counts[r.rating] += 1;
    });
    return counts;
  }, [reviews]);

  const visibleReviews = useMemo(() => {
    if (selectedStarFilter === 'all') return reviews;
    return reviews.filter((r) => r.rating === selectedStarFilter);
  }, [reviews, selectedStarFilter]);

  const activeStarDisplay = hoverRating ?? rating;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!reviewerName.trim() || reviewerName.trim().length < 2) {
      setFormError('Please enter your name before posting your review.');
      return;
    }
    if (!title.trim() || title.trim().length < 4) {
      setFormError('Please add a short headline summarizing your experience.');
      return;
    }
    if (!experience.trim() || experience.trim().length < 12) {
      setFormError(
        'Please share a few more words about the craftsmanship, fit, or delivery.',
      );
      return;
    }

    const chosenProduct = catalog.find((p) => p.id === productId);
    onAddReview({
      reviewerName: reviewerName.trim(),
      city: city.trim() || 'India',
      rating,
      productId: chosenProduct ? chosenProduct.id : 'overall',
      productName: chosenProduct
        ? chosenProduct.name
        : 'Folkery Atelier Experience',
      title: title.trim(),
      experience: experience.trim(),
    });

    setTitle('');
    setExperience('');
    setRating(5);
    setSelectedStarFilter('all');
    setJustSubmitted(true);
  };

  return (
    <section
      id="reviews-section"
      className="royal-silk-band border-t border-[#DFD1B4] py-16 lg:py-24"
    >
      <div className="mx-auto max-w-[1320px] px-6 lg:px-10">
        <ScrollReveal>
          <BengalAlponaDivider className="mb-10" />
          <div className="flex flex-col justify-between gap-6 border-b border-[#E6DEC8] pb-8 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-widest text-[#8C6511]">
                Patron Experiences · Verified Star Reviews
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#1A1815] sm:text-4xl [text-wrap:balance]">
                Share Your Folkery Story &amp; Craft Experience
              </h2>
            </div>

            <div className="flex items-center gap-5 rounded-lg border border-[#E6DEC8] bg-white px-5 py-3.5">
              <div>
                <p className="font-mono-num text-3xl font-semibold text-[#1A1815]">
                  {averageRating.toFixed(1)}
                </p>
                <p className="text-[11px] text-[#5C564B]">out of 5.0</p>
              </div>
              <div className="border-l border-[#E6DEC8] pl-5">
                <div className="flex items-center gap-1 text-[#C59B27]">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-4 w-4 ${
                        star <= Math.round(averageRating)
                          ? 'fill-[#C59B27] text-[#C59B27]'
                          : 'text-[#E6DEC8]'
                      }`}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <p className="mt-1 tabular-nums text-xs font-medium text-[#1A1815]">
                  Based on {reviews.length} patron{' '}
                  {reviews.length === 1 ? 'review' : 'reviews'}
                </p>
              </div>
            </div>
          </div>
        </ScrollReveal>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: Interactive Star Rating & Review Submission Form */}
          <ScrollReveal className="lg:col-span-5" yOffset={28}>
            <div className="rounded-lg border border-[#C59B27]/50 bg-white p-6 sm:p-7">
              <div className="flex items-start justify-between gap-3 border-b border-[#E6DEC8] pb-4">
                <div>
                  <p className="text-xs font-semibold text-[#8C6511]">
                    Write a Review
                  </p>
                  <h3 className="mt-0.5 text-xl font-semibold text-[#1A1815]">
                    Rate Your Jewelry or Statue
                  </h3>
                </div>
                <MessageSquarePlus
                  className="h-5 w-5 shrink-0 text-[#8C6511]"
                  aria-hidden="true"
                />
              </div>

              <AnimatePresence>
                {justSubmitted && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.25 }}
                    role="status"
                    className="mt-4 flex items-center gap-2.5 rounded-md border border-[#8C6511]/40 bg-[#FAF8F4] px-3.5 py-2.5 text-xs font-medium text-[#1A1815]"
                  >
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#8C6511] text-white">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                    <span>
                      Thank you! Your star rating and experience have been added.
                    </span>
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

                {/* Interactive Star Selector */}
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#1A1815]">
                      Your Star Rating
                    </span>
                    <span className="tabular-nums text-xs font-semibold text-[#8C6511]">
                      {activeStarDisplay}/5 ·{' '}
                      {
                        RATING_LABELS[
                          activeStarDisplay as 1 | 2 | 3 | 4 | 5
                        ]
                      }
                    </span>
                  </div>
                  <div
                    className="mt-2 flex items-center gap-2"
                    role="radiogroup"
                    aria-label="Choose star rating"
                  >
                    {([1, 2, 3, 4, 5] as const).map((starVal) => {
                      const filled = starVal <= activeStarDisplay;
                      return (
                        <motion.button
                          key={starVal}
                          type="button"
                          role="radio"
                          aria-checked={rating === starVal}
                          aria-label={`Rate ${starVal} out of 5 stars`}
                          whileHover={{ scale: 1.14 }}
                          whileTap={{ scale: 0.92 }}
                          onMouseEnter={() => setHoverRating(starVal)}
                          onMouseLeave={() => setHoverRating(null)}
                          onClick={() => setRating(starVal)}
                          className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border transition-colors ${
                            filled
                              ? 'border-[#C59B27] bg-[#FAF8F4]'
                              : 'border-[#E6DEC8] bg-white'
                          }`}
                        >
                          <Star
                            className={`h-5 w-5 transition-colors ${
                              filled
                                ? 'fill-[#C59B27] text-[#C59B27]'
                                : 'text-[#D6CCB4]'
                            }`}
                            aria-hidden="true"
                          />
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="review-product"
                    className="block text-xs font-semibold text-[#1A1815]"
                  >
                    Piece or Experience Reviewed
                  </label>
                  <select
                    id="review-product"
                    value={productId}
                    onChange={(e) => setProductId(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-[#E6DEC8] bg-[#FAF8F4] px-3 py-2 text-xs text-[#1A1815] focus:border-[#8C6511] focus:bg-white focus:outline-none"
                  >
                    <option value="overall">
                      Overall Folkery Atelier &amp; Delivery Experience
                    </option>
                    {catalog.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="review-name"
                      className="block text-xs font-semibold text-[#1A1815]"
                    >
                      Your Name
                    </label>
                    <input
                      id="review-name"
                      type="text"
                      required
                      value={reviewerName}
                      onChange={(e) => setReviewerName(e.target.value)}
                      placeholder="Sohini Chatterjee"
                      className="mt-1.5 w-full rounded-md border border-[#E6DEC8] bg-[#FAF8F4] px-3 py-2 text-xs text-[#1A1815] focus:border-[#8C6511] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="review-city"
                      className="block text-xs font-semibold text-[#1A1815]"
                    >
                      City
                    </label>
                    <input
                      id="review-city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Kolkata"
                      className="mt-1.5 w-full rounded-md border border-[#E6DEC8] bg-[#FAF8F4] px-3 py-2 text-xs text-[#1A1815] focus:border-[#8C6511] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="review-title"
                    className="block text-xs font-semibold text-[#1A1815]"
                  >
                    Review Headline
                  </label>
                  <input
                    id="review-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="E.g. Intricate gold chasing & prompt white-glove delivery"
                    className="mt-1.5 w-full rounded-md border border-[#E6DEC8] bg-[#FAF8F4] px-3 py-2 text-xs text-[#1A1815] focus:border-[#8C6511] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="review-experience"
                    className="block text-xs font-semibold text-[#1A1815]"
                  >
                    Share Your Experience
                  </label>
                  <textarea
                    id="review-experience"
                    rows={3}
                    required
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    placeholder="Tell fellow patrons about the craftsmanship, gold purity, 3D preview accuracy, or unboxing..."
                    className="mt-1.5 w-full rounded-md border border-[#E6DEC8] bg-[#FAF8F4] px-3 py-2.5 text-xs text-[#1A1815] focus:border-[#8C6511] focus:bg-white focus:outline-none"
                  />
                </div>

                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full cursor-pointer rounded-md bg-[#8C6511] px-5 py-3 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#6E4F0D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6511]"
                >
                  Publish Patron Review
                </motion.button>
              </form>
            </div>
          </ScrollReveal>

          {/* Right: Filterable Patron Reviews List */}
          <div className="lg:col-span-7">
            <ScrollReveal
              yOffset={22}
              className="flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedStarFilter('all')}
                  className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    selectedStarFilter === 'all'
                      ? 'border-[#8C6511] bg-[#8C6511] text-white'
                      : 'border-[#E6DEC8] bg-white text-[#5C564B] hover:border-[#8C6511]'
                  }`}
                >
                  All ({reviews.length})
                </button>
                {([5, 4, 3, 2, 1] as const).map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setSelectedStarFilter(star)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-md border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                      selectedStarFilter === star
                        ? 'border-[#8C6511] bg-[#8C6511] text-white'
                        : 'border-[#E6DEC8] bg-white text-[#5C564B] hover:border-[#8C6511]'
                    }`}
                  >
                    <span>{star}</span>
                    <Star
                      className={`h-3 w-3 ${
                        selectedStarFilter === star
                          ? 'fill-white text-white'
                          : 'fill-[#C59B27] text-[#C59B27]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="tabular-nums opacity-80">
                      ({starCounts[star]})
                    </span>
                  </button>
                ))}
              </div>
            </ScrollReveal>

            <div className="mt-5 space-y-4">
              {visibleReviews.length === 0 ? (
                <div className="rounded-lg border border-[#E6DEC8] bg-white p-8 text-center">
                  <p className="text-sm font-medium text-[#1A1815]">
                    No {selectedStarFilter}-star reviews yet.
                  </p>
                  <p className="mt-1 text-xs text-[#5C564B]">
                    Be the first patron to share a {selectedStarFilter}-star
                    experience using the form on the left.
                  </p>
                </div>
              ) : (
                visibleReviews.map((review, index) => (
                  <ScrollRevealCard key={review.id} index={index}>
                    <motion.article
                      whileHover={{ y: -2 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="rounded-lg border border-[#E6DEC8] bg-white p-5 sm:p-6 transition-shadow hover:border-[#C59B27] hover:shadow-[0_10px_28px_-14px_rgba(140,101,17,0.2)]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1 text-[#C59B27]">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`h-3.5 w-3.5 ${
                                star <= review.rating
                                  ? 'fill-[#C59B27] text-[#C59B27]'
                                  : 'text-[#E6DEC8]'
                              }`}
                              aria-hidden="true"
                            />
                          ))}
                          <span className="ml-1.5 tabular-nums text-xs font-semibold text-[#1A1815]">
                            {review.rating}.0
                          </span>
                        </div>
                        <span className="tabular-nums text-xs text-[#5C564B]">
                          {review.createdAtLabel}
                        </span>
                      </div>

                      <h4 className="mt-2.5 text-base font-semibold text-[#1A1815]">
                        {review.title}
                      </h4>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#5C564B]">
                        &ldquo;{review.experience}&rdquo;
                      </p>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F0EAE0] pt-3 text-xs">
                        <span className="font-semibold text-[#1A1815]">
                          {review.reviewerName}
                          <span className="font-normal text-[#5C564B]">
                            {' '}
                            · {review.city}
                          </span>
                        </span>
                        <span className="text-[#8C6511]">
                          {review.productName}
                        </span>
                      </div>
                    </motion.article>
                  </ScrollRevealCard>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
