import {
  Banknote,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  Minus,
  Plus,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { PAKISTAN_CITIES } from '../data/seed';
import { formatPKR } from '../store/useStore';
import type {
  CartItem,
  CustomerProfile,
  Order,
  PaymentMethod,
  Product,
  StoreSettings,
} from '../types';
import { ProductMedia } from './MonogramLogo';

interface CartCheckoutDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartItem[];
  products: Product[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  settings: StoreSettings;
  customerProfile: CustomerProfile | null;
  onUpdateQty: (productId: string, size: string, delta: number) => void;
  onRemoveItem: (productId: string, size: string) => void;
  onPlaceOrder: (payload: {
    customerName: string;
    phone: string;
    city: string;
    address: string;
    paymentMethod: PaymentMethod;
    paymentRef?: string;
    notes?: string;
  }) => Order | null;
}

export function CartCheckoutDrawer({
  open,
  onClose,
  cart,
  products,
  subtotal,
  deliveryFee,
  total,
  settings,
  customerProfile,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
}: CartCheckoutDrawerProps) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'receipt'>('cart');
  const [customerName, setCustomerName] = useState(customerProfile?.name || '');
  const [phone, setPhone] = useState(customerProfile?.phone || '');
  const [city, setCity] = useState(customerProfile?.city || 'Bahawalnagar');
  const [address, setAddress] = useState(customerProfile?.address || '');
  const [notes, setNotes] = useState('');
  const [paymentRef, setPaymentRef] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [formError, setFormError] = useState('');

  // Keep paymentMethod aligned with Admin-enabled payment options
  const availableMethods: PaymentMethod[] = [];
  if (settings.codEnabled) availableMethods.push('COD');
  if (settings.jazzCashEnabled) availableMethods.push('JazzCash / EasyPaisa');
  if (settings.bankTransferEnabled) availableMethods.push('Bank Transfer');

  useEffect(() => {
    if (availableMethods.length > 0 && !availableMethods.includes(paymentMethod)) {
      setPaymentMethod(availableMethods[0]);
    }
  }, [settings.codEnabled, settings.jazzCashEnabled, settings.bankTransferEnabled]);

  useEffect(() => {
    if (customerProfile) {
      if (!customerName) setCustomerName(customerProfile.name);
      if (!phone) setPhone(customerProfile.phone);
      if (!city) setCity(customerProfile.city);
      if (!address) setAddress(customerProfile.address);
    }
  }, [customerProfile]);

  if (!open) return null;

  const freeShippingRemaining = Math.max(0, settings.freeDeliveryThreshold - subtotal);

  const handleCopy = (label: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedKey(label);
    window.setTimeout(() => setCopiedKey(null), 1600);
  };

  const handleSubmitOrder = (e: FormEvent) => {
    e.preventDefault();
    if (availableMethods.length === 0) {
      setFormError('No payment methods are currently enabled by the store administrator.');
      return;
    }
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setFormError('Please complete your full name, phone number, and delivery address.');
      return;
    }
    setFormError('');
    const order = onPlaceOrder({
      customerName,
      phone,
      city,
      address,
      paymentMethod,
      paymentRef: paymentMethod === 'COD' ? undefined : paymentRef,
      notes,
    });
    if (order) {
      setPlacedOrder(order);
      setStep('receipt');
      setPaymentRef('');
      setNotes('');
    }
  };

  const closeAndReset = () => {
    if (step === 'receipt') setStep('cart');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm animate-fade-in"
      onClick={closeAndReset}
    >
      <aside
        className="w-full max-w-lg h-full bg-[#121216] border-l border-[#D4AF37]/25 flex flex-col animate-slide-in-right"
        onClick={(e) => e.stopPropagation()}
        aria-label="Shopping Bag and Checkout"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-white/[0.08] flex items-center justify-between">
          <div>
            <h2 className="font-editorial text-2xl text-[#F8F8F8]">
              {step === 'cart'
                ? 'Your Atelier Bag'
                : step === 'checkout'
                ? 'Pakistani Checkout'
                : 'Order Confirmed'}
            </h2>
            {step === 'cart' && subtotal > 0 && (
              <p className="mt-0.5 text-xs text-[#A1A1AA] tabular-nums">
                {freeShippingRemaining === 0
                  ? 'Complimentary nationwide delivery unlocked.'
                  : `Add ${formatPKR(freeShippingRemaining)} more for free delivery.`}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={closeAndReset}
            className="p-2 text-[#A1A1AA] hover:text-[#F8F8F8] transition-colors cursor-pointer"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'cart' && (
            <>
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                  <p className="font-editorial text-2xl text-[#F8F8F8]">Your bag is empty</p>
                  <p className="mt-2 text-sm text-[#A1A1AA] max-w-xs">
                    Select crafted clothing, footwear, or shoe care pieces to begin your order.
                  </p>
                  <button
                    type="button"
                    onClick={closeAndReset}
                    className="mt-6 px-6 py-2.5 border border-[#D4AF37]/50 text-[#E5C76B] text-xs tracking-wide hover:bg-[#D4AF37]/10 transition-colors cursor-pointer"
                  >
                    Continue Exploring
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-white/[0.06]">
                  {cart.map((entry) => {
                    const prod = products.find((p) => p.id === entry.productId);
                    if (!prod) return null;
                    return (
                      <div key={`${entry.productId}-${entry.size}`} className="py-4 flex gap-4">
                        <div className="w-20 h-20 bg-[#16161A] shrink-0 overflow-hidden border border-white/[0.06]">
                          <ProductMedia product={prod} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-medium text-[#F8F8F8] truncate">
                              {prod.title}
                            </h3>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(entry.productId, entry.size)}
                              className="text-[#71717A] hover:text-red-400 transition-colors cursor-pointer shrink-0"
                              aria-label="Remove item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="mt-0.5 text-xs text-[#A1A1AA]">Size: {entry.size}</p>
                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center border border-white/10 bg-[#0B0B0C]">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(entry.productId, entry.size, -1)}
                                className="px-2 py-1 text-[#A1A1AA] hover:text-[#D4AF37] cursor-pointer"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-7 text-center text-xs font-mono tabular-nums">
                                {entry.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(entry.productId, entry.size, 1)}
                                className="px-2 py-1 text-[#A1A1AA] hover:text-[#D4AF37] cursor-pointer"
                                aria-label="Increase quantity"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <span className="font-mono text-sm text-[#E5C76B] tabular-nums">
                              {formatPKR(prod.price * entry.quantity)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form id="alsyed-checkout-form" onSubmit={handleSubmitOrder} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#C4C4CC] mb-1.5">Full Name</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Tariq Mahmood"
                    className="w-full bg-[#0B0B0C] border border-white/15 focus:border-[#D4AF37] px-3.5 py-2.5 text-sm text-[#F8F8F8] outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#C4C4CC] mb-1.5">Mobile / WhatsApp</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0300-1234567"
                    className="w-full bg-[#0B0B0C] border border-white/15 focus:border-[#D4AF37] px-3.5 py-2.5 text-sm text-[#F8F8F8] outline-none font-mono"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#C4C4CC] mb-1.5">City (Pakistan)</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-[#0B0B0C] border border-white/15 focus:border-[#D4AF37] px-3.5 py-2.5 text-sm text-[#F8F8F8] outline-none"
                >
                  {PAKISTAN_CITIES.map((c) => (
                    <option key={c} value={c} className="bg-[#16161A]">
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-[#C4C4CC] mb-1.5">Complete Street Address</label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House / Flat #, Street, Sector or Mohalla, Landmark"
                  className="w-full bg-[#0B0B0C] border border-white/15 focus:border-[#D4AF37] px-3.5 py-2.5 text-sm text-[#F8F8F8] outline-none resize-none"
                  required
                />
              </div>

              {/* Dynamic Payment Methods from Admin Settings */}
              <div>
                <p className="text-xs text-[#C4C4CC] mb-2.5">Payment Method</p>
                {availableMethods.length === 0 ? (
                  <p className="text-xs text-red-400 p-3 bg-red-500/10 border border-red-500/30">
                    All payment methods are temporarily paused in Admin Settings.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {availableMethods.map((method) => {
                      const active = paymentMethod === method;
                      const Icon =
                        method === 'COD'
                          ? Banknote
                          : method === 'JazzCash / EasyPaisa'
                          ? Smartphone
                          : Building2;
                      return (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPaymentMethod(method)}
                          className={`w-full flex items-center justify-between px-4 py-3 border text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-[#D4AF37] bg-[#D4AF37]/10 text-[#F8F8F8]'
                              : 'border-white/10 bg-[#0B0B0C] text-[#A1A1AA] hover:border-white/25'
                          }`}
                        >
                          <span className="inline-flex items-center gap-2.5 text-sm font-medium">
                            <Icon className={`w-4 h-4 ${active ? 'text-[#D4AF37]' : ''}`} />
                            {method === 'COD' ? 'Cash on Delivery (COD)' : method}
                          </span>
                          {active && <Check className="w-4 h-4 text-[#D4AF37]" />}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Dynamic Wallet Details */}
                {paymentMethod === 'JazzCash / EasyPaisa' && settings.jazzCashEnabled && (
                  <div className="mt-3 p-4 bg-[#0B0B0C] border border-[#D4AF37]/30 space-y-2.5 text-xs">
                    <div className="text-[#A1A1AA]">
                      Account Title: <span className="text-[#F8F8F8]">{settings.mobileWalletTitle}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#A1A1AA]">
                        JazzCash:{' '}
                        <span className="font-mono text-[#E5C76B]">{settings.jazzCashNumber}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy('jc', settings.jazzCashNumber)}
                        className="inline-flex items-center gap-1 text-[#D4AF37] hover:underline cursor-pointer"
                      >
                        {copiedKey === 'jc' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copiedKey === 'jc' ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#A1A1AA]">
                        EasyPaisa:{' '}
                        <span className="font-mono text-[#E5C76B]">{settings.easyPaisaNumber}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy('ep', settings.easyPaisaNumber)}
                        className="inline-flex items-center gap-1 text-[#D4AF37] hover:underline cursor-pointer"
                      >
                        {copiedKey === 'ep' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copiedKey === 'ep' ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <input
                      type="text"
                      value={paymentRef}
                      onChange={(e) => setPaymentRef(e.target.value)}
                      placeholder="Transaction ID (optional for mockup)"
                      className="w-full mt-1 bg-[#16161A] border border-white/15 focus:border-[#D4AF37] px-3 py-2 text-xs font-mono text-[#F8F8F8] outline-none"
                    />
                  </div>
                )}

                {/* Dynamic Bank IBAN Details */}
                {paymentMethod === 'Bank Transfer' && settings.bankTransferEnabled && (
                  <div className="mt-3 p-4 bg-[#0B0B0C] border border-[#D4AF37]/30 space-y-2 text-xs">
                    <div className="text-[#F8F8F8] font-medium">{settings.bankName}</div>
                    <div className="text-[#A1A1AA]">
                      Title: <span className="text-[#F8F8F8]">{settings.bankAccountTitle}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="font-mono text-[#E5C76B] break-all">{settings.bankIban}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy('iban', settings.bankIban)}
                        className="inline-flex items-center gap-1 text-[#D4AF37] hover:underline shrink-0 cursor-pointer"
                      >
                        {copiedKey === 'iban' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copiedKey === 'iban' ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <input
                      type="text"
                      value={paymentRef}
                      onChange={(e) => setPaymentRef(e.target.value)}
                      placeholder="Transfer reference # (optional)"
                      className="w-full mt-1 bg-[#16161A] border border-white/15 focus:border-[#D4AF37] px-3 py-2 text-xs font-mono text-[#F8F8F8] outline-none"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs text-[#C4C4CC] mb-1.5">
                  Delivery Note (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Preferred timing or gift wrap note"
                  className="w-full bg-[#0B0B0C] border border-white/15 focus:border-[#D4AF37] px-3.5 py-2.5 text-sm text-[#F8F8F8] outline-none"
                />
              </div>

              {formError && (
                <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/30 px-3 py-2">
                  {formError}
                </p>
              )}
            </form>
          )}

          {step === 'receipt' && placedOrder && (
            <div className="py-6 space-y-6 animate-fade-in-up">
              <div className="text-center pb-5 border-b border-white/[0.08]">
                <CheckCircle2 className="w-12 h-12 text-[#10B981] mx-auto" />
                <h3 className="mt-3 font-editorial text-3xl text-[#F8F8F8]">
                  Thank You, {placedOrder.customerName}
                </h3>
                <p className="mt-1 text-sm text-[#A1A1AA]">
                  Your order has been logged and sent directly to our Command Center.
                </p>
                <p className="mt-3 font-mono text-lg text-[#E5C76B] tracking-wider">
                  {placedOrder.id}
                </p>
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-[#A1A1AA]">
                  <span>Destination</span>
                  <span className="text-[#F8F8F8]">{placedOrder.city}</span>
                </div>
                <div className="flex justify-between text-[#A1A1AA]">
                  <span>Payment</span>
                  <span className="text-[#F8F8F8]">{placedOrder.paymentMethod}</span>
                </div>
                <div className="flex justify-between text-[#A1A1AA]">
                  <span>Status</span>
                  <span className="text-[#10B981] font-medium">Pending Confirmation</span>
                </div>
                <div className="flex justify-between text-[#A1A1AA] pt-2 border-t border-white/[0.06]">
                  <span>Total Payable</span>
                  <span className="font-mono text-[#E5C76B] font-medium tabular-nums">
                    {formatPKR(placedOrder.total)}
                  </span>
                </div>
              </div>

              <p className="text-xs text-[#71717A] leading-relaxed">
                Tip: Copy Order ID <span className="font-mono text-[#C4C4CC]">{placedOrder.id}</span>{' '}
                to track live dispatch progress inside the 24/7 AI Concierge or inspect it inside
                the Admin Command Center.
              </p>
            </div>
          )}
        </div>

        {/* Footer Totals & Actions */}
        <div className="px-6 py-5 border-t border-white/[0.08] bg-[#0B0B0C]">
          {step === 'cart' && cart.length > 0 && (
            <>
              <div className="space-y-1.5 text-xs mb-4 tabular-nums">
                <div className="flex justify-between text-[#A1A1AA]">
                  <span>Subtotal</span>
                  <span className="font-mono text-[#F8F8F8]">{formatPKR(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#A1A1AA]">
                  <span>Nationwide Delivery</span>
                  <span className={`font-mono ${deliveryFee === 0 ? 'text-[#10B981]' : 'text-[#F8F8F8]'}`}>
                    {deliveryFee === 0 ? 'Free' : formatPKR(deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-medium pt-2 border-t border-white/[0.08]">
                  <span className="text-[#F8F8F8]">Total</span>
                  <span className="font-mono text-[#E5C76B]">{formatPKR(total)}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full bg-[#D4AF37] hover:bg-[#E5C76B] text-[#0B0B0C] py-3.5 text-sm font-semibold tracking-wide transition-colors cursor-pointer"
              >
                Proceed to Checkout
              </button>
            </>
          )}

          {step === 'checkout' && (
            <div className="space-y-3">
              <div className="flex justify-between text-sm font-medium tabular-nums">
                <span className="text-[#C4C4CC]">Order Total ({cart.reduce((s, i) => s + i.quantity, 0)} items)</span>
                <span className="font-mono text-[#E5C76B]">{formatPKR(total)}</span>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="px-4 py-3 border border-white/15 text-xs text-[#C4C4CC] hover:border-[#D4AF37] transition-colors cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="alsyed-checkout-form"
                  disabled={availableMethods.length === 0}
                  className="flex-1 bg-[#D4AF37] hover:bg-[#E5C76B] disabled:bg-white/10 disabled:text-[#71717A] text-[#0B0B0C] py-3 text-sm font-semibold tracking-wide transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  Confirm Order · {formatPKR(total)}
                </button>
              </div>
            </div>
          )}

          {step === 'receipt' && (
            <button
              type="button"
              onClick={closeAndReset}
              className="w-full bg-[#D4AF37] hover:bg-[#E5C76B] text-[#0B0B0C] py-3.5 text-sm font-semibold tracking-wide transition-colors cursor-pointer"
            >
              Return to Storefront
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
