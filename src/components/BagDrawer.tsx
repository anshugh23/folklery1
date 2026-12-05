import { Check, Minus, Plus, ShieldCheck, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FormEvent, useEffect, useState } from 'react';
import { formatInr } from '../data/catalog';
import {
  CartItem,
  JewelryProduct,
  OrderReceipt,
  UserProfile,
} from '../types/jewelry';
import { ProductVisual } from './ProductVisual';

interface BagDrawerProps {
  isOpen: boolean;
  initialStep?: 'bag' | 'checkout';
  userProfile: UserProfile | null;
  items: CartItem[];
  catalog: JewelryProduct[];
  onClose: () => void;
  onUpdateQty: (productId: string, selectedSize: string, delta: number) => void;
  onRemoveItem: (productId: string, selectedSize: string) => void;
  onClearBag: () => void;
}

const FREE_DELIVERY_THRESHOLD_INR = 25000;
const INSURED_DELIVERY_FEE_INR = 450;

export function BagDrawer({
  isOpen,
  initialStep = 'bag',
  userProfile,
  items,
  catalog,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
}: BagDrawerProps) {
  const [step, setStep] = useState<'bag' | 'checkout' | 'receipt'>(initialStep);
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  const [customerName, setCustomerName] = useState(userProfile?.name || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [address, setAddress] = useState(userProfile?.homeAddress || '');
  const [city, setCity] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<
    'UPI' | 'Card' | 'Cash on Delivery'
  >('UPI');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setStep(initialStep);
      setReceipt(null);
      setFormError('');
      if (userProfile) {
        setCustomerName(userProfile.name);
        setPhone(userProfile.phone);
        setAddress(userProfile.homeAddress);
      }
    }
  }, [isOpen, initialStep, userProfile]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const resolvedItems = items
    .map((item) => {
      const product = catalog.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const subtotalInr = resolvedItems.reduce(
    (sum, entry) => sum + entry.product.priceInr * entry.quantity,
    0,
  );
  const deliveryFeeInr =
    subtotalInr === 0 || subtotalInr >= FREE_DELIVERY_THRESHOLD_INR
      ? 0
      : INSURED_DELIVERY_FEE_INR;
  const totalInr = subtotalInr + deliveryFeeInr;

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanPhone = phone.replace(/\D/g, '');
    const cleanPin = pinCode.replace(/\D/g, '');

    if (!customerName.trim() || customerName.trim().length < 2) {
      setFormError('Please enter your full name for insured delivery.');
      return;
    }
    if (cleanPhone.length !== 10) {
      setFormError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!address.trim() || address.trim().length < 5) {
      setFormError('Please enter your complete home delivery address.');
      return;
    }
    if (cleanPin && cleanPin.length !== 6) {
      setFormError('PIN code must be 6 digits when provided.');
      return;
    }

    const orderNumber = `FK-${Math.floor(1000 + Math.random() * 9000)}`;
    const newReceipt: OrderReceipt = {
      orderId: orderNumber,
      customerName: customerName.trim(),
      phone: cleanPhone,
      address: address.trim(),
      city: city.trim(),
      pinCode: cleanPin,
      paymentMethod,
      items: resolvedItems.map((entry) => ({
        product: entry.product,
        selectedSize: entry.selectedSize,
        quantity: entry.quantity,
      })),
      subtotalInr,
      deliveryFeeInr,
      totalInr,
      placedAtIso: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };

    try {
      const existingRaw = localStorage.getItem('folkery_orders');
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      localStorage.setItem(
        'folkery_orders',
        JSON.stringify([newReceipt, ...existing].slice(0, 10)),
      );
    } catch {
      // Ignore storage quota issues
    }

    setReceipt(newReceipt);
    onClearBag();
    setStep('receipt');
  };

  const handleCloseDrawer = () => {
    if (step === 'receipt') {
      setStep('bag');
      setReceipt(null);
    }
    onClose();
  };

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
          aria-label="Shopping Bag and Checkout"
          onClick={handleCloseDrawer}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="flex h-full w-full max-w-md flex-col border-l border-[#E6DEC8] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
        <div className="flex items-center justify-between border-b border-[#E6DEC8] px-6 py-4">
          <div>
            <h2 className="font-serif-display text-2xl font-semibold text-[#1A1815]">
              {step === 'bag' && 'Your Folkery Bag'}
              {step === 'checkout' && 'Insured Checkout'}
              {step === 'receipt' && 'Order Confirmed'}
            </h2>
            <p className="text-xs text-[#5C564B]">
              {step === 'bag' &&
                `Complimentary insured vault delivery above ${formatInr(FREE_DELIVERY_THRESHOLD_INR)}`}
              {step === 'checkout' && 'BIS Hallmarked · Tamper-proof dispatch'}
              {step === 'receipt' && 'Thank you for choosing Folkery'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCloseDrawer}
            aria-label="Close bag drawer"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#E6DEC8] text-[#1A1815] transition-colors hover:border-[#8C6511] hover:text-[#8C6511]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Step 1: Shopping Bag */}
        {step === 'bag' && (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {resolvedItems.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <p className="font-serif-display text-2xl font-semibold text-[#1A1815]">
                    Your bag is currently empty
                  </p>
                  <p className="mt-2 max-w-xs text-sm text-[#5C564B]">
                    Explore Women&apos;s and Men&apos;s Rings, Chains, Bracelets,
                    Earrings &amp; Nose Rings, or use Buy Now on any piece.
                  </p>
                  <button
                    type="button"
                    onClick={handleCloseDrawer}
                    className="mt-6 cursor-pointer rounded-md bg-[#8C6511] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#6E4F0D]"
                  >
                    Browse Collections
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[#F0EAE0]">
                  {resolvedItems.map((entry) => (
                    <li
                      key={`${entry.productId}-${entry.selectedSize}`}
                      className="flex gap-4 py-4"
                    >
                      <div className="h-20 w-24 shrink-0 overflow-hidden rounded-md border border-[#E6DEC8] bg-[#FAF8F4]">
                        <ProductVisual
                          imageUrl={entry.product.imageUrl}
                          alt={entry.product.name}
                          category={entry.product.category}
                          metal={entry.product.metal}
                          focusClass={entry.product.imageFocusClass}
                        />
                      </div>

                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-semibold text-[#1A1815]">
                              {entry.product.name}
                            </h3>
                            <button
                              type="button"
                              onClick={() =>
                                onRemoveItem(entry.productId, entry.selectedSize)
                              }
                              aria-label={`Remove ${entry.product.name}`}
                              className="cursor-pointer p-1 text-[#5C564B] hover:text-[#1A1815]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <p className="mt-0.5 text-xs text-[#5C564B]">
                            Size: {entry.selectedSize} ·{' '}
                            {entry.product.purity.split('·')[0].trim()}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-md border border-[#E6DEC8]">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQty(
                                  entry.productId,
                                  entry.selectedSize,
                                  -1,
                                )
                              }
                              aria-label="Decrease quantity"
                              className="cursor-pointer px-2.5 py-1 text-[#1A1815] hover:bg-[#FAF8F4]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="tabular-nums px-2.5 text-xs font-semibold text-[#1A1815]">
                              {entry.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQty(
                                  entry.productId,
                                  entry.selectedSize,
                                  1,
                                )
                              }
                              aria-label="Increase quantity"
                              className="cursor-pointer px-2.5 py-1 text-[#1A1815] hover:bg-[#FAF8F4]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <p className="font-mono-num text-sm font-medium text-[#1A1815]">
                            {formatInr(entry.product.priceInr * entry.quantity)}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {resolvedItems.length > 0 && (
              <div className="border-t border-[#E6DEC8] bg-[#FAF8F4] px-6 py-5">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-[#5C564B]">
                    <span>Subtotal</span>
                    <span className="font-mono-num text-[#1A1815]">
                      {formatInr(subtotalInr)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#5C564B]">
                    <span>Insured Delivery</span>
                    <span className="font-mono-num text-[#1A1815]">
                      {deliveryFeeInr === 0
                        ? 'Complimentary'
                        : formatInr(deliveryFeeInr)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#E6DEC8] pt-2.5 text-base font-semibold text-[#1A1815]">
                    <span>Total Payable</span>
                    <span className="font-mono-num">
                      {formatInr(totalInr)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="mt-4 w-full cursor-pointer rounded-md bg-[#8C6511] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#6E4F0D]"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </>
        )}

        {/* Step 2: Checkout Form */}
        {step === 'checkout' && (
          <form
            onSubmit={handleCheckoutSubmit}
            className="flex flex-1 flex-col justify-between overflow-y-auto"
          >
            <div className="space-y-4 px-6 py-5">
              {userProfile && (
                <div className="rounded-md border border-[#E6DEC8] bg-[#FAF8F4] px-3.5 py-2.5 text-xs text-[#5C564B]">
                  Pre-filled from your Folkery profile ({userProfile.name}).
                </div>
              )}

              {formError && (
                <div
                  role="alert"
                  className="rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
                >
                  {formError}
                </div>
              )}

              {/* Compact Order Summary */}
              {resolvedItems.length > 0 && (
                <div className="rounded-md border border-[#E6DEC8] bg-white p-3.5">
                  <p className="text-xs font-semibold text-[#8C6511]">
                    Purchasing ({resolvedItems.reduce((s, e) => s + e.quantity, 0)}{' '}
                    {resolvedItems.reduce((s, e) => s + e.quantity, 0) === 1
                      ? 'item'
                      : 'items'}
                    )
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs">
                    {resolvedItems.map((entry) => (
                      <li
                        key={`${entry.productId}-${entry.selectedSize}`}
                        className="flex justify-between gap-2 text-[#1A1815]"
                      >
                        <span className="truncate">
                          {entry.product.name} ({entry.selectedSize}) ×{' '}
                          {entry.quantity}
                        </span>
                        <span className="font-mono-num shrink-0 font-medium">
                          {formatInr(entry.product.priceInr * entry.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-xs font-semibold text-[#1A1815]"
                >
                  Full Name
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Sohini Chatterjee"
                  className="mt-1.5 w-full rounded-md border border-[#E6DEC8] bg-white px-3.5 py-2.5 text-sm text-[#1A1815] focus:border-[#8C6511] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="block text-xs font-semibold text-[#1A1815]"
                >
                  10-Digit Mobile Number
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9830123456"
                  className="mt-1.5 w-full rounded-md border border-[#E6DEC8] bg-white px-3.5 py-2.5 text-sm text-[#1A1815] focus:border-[#8C6511] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-address"
                  className="block text-xs font-semibold text-[#1A1815]"
                >
                  Home / Delivery Address
                </label>
                <textarea
                  id="checkout-address"
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House / Flat No., Street, Locality, City & PIN"
                  className="mt-1.5 w-full rounded-md border border-[#E6DEC8] bg-white px-3.5 py-2 text-sm text-[#1A1815] focus:border-[#8C6511] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="checkout-city"
                    className="block text-xs font-semibold text-[#1A1815]"
                  >
                    City (Optional)
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Kolkata"
                    className="mt-1.5 w-full rounded-md border border-[#E6DEC8] bg-white px-3.5 py-2 text-sm text-[#1A1815] focus:border-[#8C6511] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="checkout-pin"
                    className="block text-xs font-semibold text-[#1A1815]"
                  >
                    PIN Code (Optional)
                  </label>
                  <input
                    id="checkout-pin"
                    type="text"
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    placeholder="700012"
                    className="mt-1.5 w-full rounded-md border border-[#E6DEC8] bg-white px-3.5 py-2 text-sm text-[#1A1815] focus:border-[#8C6511] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#1A1815]">
                  Payment Method
                </p>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {(['UPI', 'Card', 'Cash on Delivery'] as const).map(
                    (method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`cursor-pointer rounded-md border px-2.5 py-2 text-xs font-medium transition-colors ${
                          paymentMethod === method
                            ? 'border-[#8C6511] bg-[#FAF8F4] font-semibold text-[#8C6511]'
                            : 'border-[#E6DEC8] bg-white text-[#5C564B] hover:border-[#8C6511]'
                        }`}
                      >
                        {method}
                      </button>
                    ),
                  )}
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-md border border-[#E6DEC8] bg-[#FAF8F4] p-3.5 text-xs text-[#5C564B]">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#8C6511]"
                  aria-hidden="true"
                />
                <span>
                  Every shipment includes BIS Hallmark certificate, transit
                  insurance, and signature verification at your doorstep.
                </span>
              </div>
            </div>

            <div className="border-t border-[#E6DEC8] bg-[#FAF8F4] px-6 py-5">
              <div className="mb-3 flex items-center justify-between text-sm font-semibold text-[#1A1815]">
                <span>Total Amount ({paymentMethod})</span>
                <span className="font-mono-num">{formatInr(totalInr)}</span>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="cursor-pointer rounded-md border border-[#E6DEC8] bg-white px-4 py-3 text-xs font-semibold text-[#5C564B] hover:text-[#1A1815]"
                >
                  View Bag
                </button>
                <button
                  type="submit"
                  className="flex-1 cursor-pointer rounded-md bg-[#8C6511] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#6E4F0D]"
                >
                  Confirm Purchase · {formatInr(totalInr)}
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Step 3: Order Receipt */}
        {step === 'receipt' && receipt && (
          <div className="flex flex-1 flex-col justify-between overflow-y-auto px-6 py-6">
            <div>
              <div className="flex items-center gap-3 rounded-md border border-[#E6DEC8] bg-[#FAF8F4] p-4">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#8C6511] text-white">
                  <Check className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#1A1815]">
                    Order #{receipt.orderId} Confirmed
                  </p>
                  <p className="text-xs text-[#5C564B]">
                    Placed on {receipt.placedAtIso} · Preparing insured dispatch
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-1 text-xs text-[#5C564B]">
                <p className="font-semibold text-[#1A1815]">Delivery Details</p>
                <p>
                  {receipt.customerName} · +91 {receipt.phone}
                </p>
                <p>
                  {receipt.address}
                  {receipt.city ? `, ${receipt.city}` : ''}
                  {receipt.pinCode ? ` — ${receipt.pinCode}` : ''}
                </p>
                <p>Payment: {receipt.paymentMethod}</p>
              </div>

              <ul className="mt-5 divide-y divide-[#F0EAE0] border-t border-b border-[#E6DEC8]">
                {receipt.items.map((item) => (
                  <li
                    key={`${item.product.id}-${item.selectedSize}`}
                    className="flex items-center justify-between py-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#1A1815]">
                        {item.product.name}
                      </p>
                      <p className="text-[#5C564B]">
                        Size: {item.selectedSize} · Qty: {item.quantity}
                      </p>
                    </div>
                    <span className="font-mono-num font-medium text-[#1A1815]">
                      {formatInr(item.product.priceInr * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex justify-between text-sm font-semibold text-[#1A1815]">
                <span>Total Paid / Payable</span>
                <span className="font-mono-num">
                  {formatInr(receipt.totalInr)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCloseDrawer}
              className="mt-6 w-full cursor-pointer rounded-md bg-[#8C6511] px-5 py-3 text-sm font-semibold text-white hover:bg-[#6E4F0D]"
            >
              Continue Shopping
            </button>
          </div>
        )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
