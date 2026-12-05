import { motion } from 'motion/react';
import { formatInr } from '../data/catalog';
import {
  CATEGORY_LABELS,
  GENDER_LABELS,
  JewelryProduct,
  METAL_LABELS,
  STYLE_LABELS,
} from '../types/jewelry';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: JewelryProduct;
  onInspect: (product: JewelryProduct) => void;
  onQuickAdd: (product: JewelryProduct) => void;
  onBuyNow: (product: JewelryProduct) => void;
}

export function ProductCard({
  product,
  onInspect,
  onQuickAdd,
  onBuyNow,
}: ProductCardProps) {
  // Single clean editorial marker priority (never stacked pill badges)
  const editorialMarker = product.isAdminChoice
    ? 'Admin Choice'
    : product.isBestSeller
      ? 'Best Seller'
      : product.isAntique
        ? 'Antique'
        : null;

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="group flex h-full flex-col justify-between rounded-lg border border-[#E6DEC8] bg-white transition-colors duration-200 hover:border-[#C59B27] hover:shadow-[0_12px_30px_-14px_rgba(140,101,17,0.22)]"
    >
      <div>
        <button
          type="button"
          onClick={() => onInspect(product)}
          className="relative block aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-t-[7px] bg-[#FAF8F4] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6511]"
        >
          <ProductVisual
            imageUrl={product.imageUrl}
            alt={product.name}
            category={product.category}
            metal={product.metal}
            focusClass={product.imageFocusClass}
            className="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        </button>

        <div className="p-5 pb-3">
          {/* Zero-pill clean unboxed metadata line */}
          <div className="flex items-center justify-between gap-2 text-xs text-[#5C564B]">
            <span className="truncate">
              {GENDER_LABELS[product.gender]}
              <span aria-hidden="true"> · </span>
              {CATEGORY_LABELS[product.category]}
              <span aria-hidden="true"> · </span>
              {METAL_LABELS[product.metal]}
            </span>
            {editorialMarker && (
              <span className="shrink-0 font-semibold text-[#8C6511]">
                {editorialMarker}
              </span>
            )}
          </div>

          <h3 className="mt-2 text-lg font-semibold leading-snug text-[#1A1815]">
            <button
              type="button"
              onClick={() => onInspect(product)}
              className="cursor-pointer text-left transition-colors hover:text-[#8C6511]"
            >
              {product.name}
            </button>
          </h3>

          <p className="mt-1 text-xs text-[#5C564B]">
            {STYLE_LABELS[product.style]}
            <span aria-hidden="true"> · </span>
            {product.craftOrigin}
          </p>

          {product.isAntique && product.antiqueProvenance && (
            <div className="mt-3 border-t border-[#F0EAE0] pt-2.5">
              {product.royalEra && (
                <p className="text-[11px] font-semibold text-[#8C6511]">
                  Royal Provenance · {product.royalEra}
                </p>
              )}
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#5C564B]">
                {product.antiqueProvenance}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-[#F0EAE0] px-5 py-3.5">
        <div className="flex items-baseline justify-between gap-2">
          <p className="font-mono-num text-[15px] font-medium text-[#1A1815]">
            {formatInr(product.priceInr)}
          </p>
          <p className="tabular-nums text-[11px] text-[#5C564B]">
            {product.weightGrams.toFixed(1)} g · {product.purity.split('·')[0].trim()}
          </p>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => onQuickAdd(product)}
            className="flex-1 cursor-pointer rounded-md border border-[#8C6511] bg-[#FAF8F4] px-3 py-2 text-xs font-semibold text-[#8C6511] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#FAF8F4] hover:border-[#6E4F0D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6511]"
          >
            Add to Bag
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => onBuyNow(product)}
            className="flex-1 cursor-pointer rounded-md bg-[#8C6511] px-3 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#6E4F0D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6511]"
          >
            Buy Now
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
