import { CheckCircle2, Minus, Plus, Ruler, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import { CLOTHING_SIZE_CHART, SHOE_SIZE_CHART } from '../data/seed';
import { formatPKR } from '../store/useStore';
import type { Product } from '../types';
import { ProductMedia } from './MonogramLogo';

interface ProductDetailModalProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (productId: string, size: string, quantity: number) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || 'Standard');
  const [quantity, setQuantity] = useState(1);
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  const isFootwear = product.category === 'Footwear';
  const isClothing = product.category === 'Clothing';
  const outOfStock = product.stock === 0;

  const handleAdd = () => {
    if (outOfStock) return;
    onAddToCart(product.id, selectedSize, quantity);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 sm:p-6 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[#16161A] border border-[#D4AF37]/30 grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 z-10 h-9 w-9 flex items-center justify-center bg-[#0B0B0C]/80 border border-white/10 text-[#F8F8F8] hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors cursor-pointer"
          aria-label="Close product details"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Image / Media */}
        <div className="relative bg-[#0B0B0C] aspect-[4/3] md:aspect-auto md:min-h-[460px] overflow-hidden">
          <ProductMedia product={product} />
        </div>

        {/* Right Purchase Module */}
        <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span>{product.subcategory}</span>
            </div>

            <h2 className="mt-2 font-editorial text-3xl text-[#F8F8F8] leading-tight">
              {product.title}
            </h2>

            <p className="mt-1 text-sm text-[#A1A1AA]">{product.subtitle}</p>

            <div className="mt-5 flex items-baseline justify-between gap-4 pb-5 border-b border-white/[0.08]">
              <span className="font-mono text-2xl font-medium text-[#E5C76B] tabular-nums">
                {formatPKR(product.price)}
              </span>
              {outOfStock ? (
                <span className="text-xs text-red-400 font-medium">Out of Stock</span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs text-[#10B981] font-medium tabular-nums">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  In Stock ({product.stock} left)
                </span>
              )}
            </div>

            <p className="mt-5 text-sm leading-relaxed text-[#C4C4CC]">
              {product.description}
            </p>

            {/* Craftsmanship Notes */}
            {product.craftNotes.length > 0 && (
              <ul className="mt-4 space-y-1.5 text-xs text-[#A1A1AA]">
                {product.craftNotes.map((note) => (
                  <li key={note} className="flex items-center gap-2">
                    <span className="h-1 w-1 bg-[#D4AF37] shrink-0" aria-hidden="true" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            )}

            {/* Size Selector */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-medium text-[#F8F8F8]">
                  Select Size {isFootwear ? '(PK / UK)' : ''}
                </span>
                {(isFootwear || isClothing) && (
                  <button
                    type="button"
                    onClick={() => setShowSizeGuide((v) => !v)}
                    className="inline-flex items-center gap-1.5 text-xs text-[#D4AF37] hover:underline cursor-pointer"
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    {showSizeGuide ? 'Hide Size Chart' : 'Smart Size Chart'}
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[46px] px-3 py-2 text-xs font-mono border transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#D4AF37] text-[#0B0B0C] border-[#D4AF37] font-semibold'
                          : 'bg-[#0B0B0C] text-[#F8F8F8] border-white/15 hover:border-[#D4AF37]/60'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>

              {/* Embedded smart size conversion chart */}
              {showSizeGuide && isFootwear && (
                <div className="mt-4 bg-[#0B0B0C] border border-white/10 p-3 overflow-x-auto">
                  <table className="w-full text-xs text-left font-mono tabular-nums">
                    <thead>
                      <tr className="text-[#D4AF37] border-b border-white/10">
                        <th className="py-1.5 pr-3">PK / UK</th>
                        <th className="py-1.5 px-3">EU</th>
                        <th className="py-1.5 px-3">US</th>
                        <th className="py-1.5 pl-3 text-right">Foot (cm)</th>
                      </tr>
                    </thead>
                    <tbody className="text-[#C4C4CC]">
                      {SHOE_SIZE_CHART.map((row) => (
                        <tr
                          key={row.pkUk}
                          className={`border-b border-white/[0.04] last:border-0 ${
                            selectedSize === row.pkUk ? 'text-[#E5C76B] bg-[#D4AF37]/10' : ''
                          }`}
                        >
                          <td className="py-1.5 pr-3">{row.pkUk}</td>
                          <td className="py-1.5 px-3">{row.eu}</td>
                          <td className="py-1.5 px-3">{row.us}</td>
                          <td className="py-1.5 pl-3 text-right">{row.cm}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {showSizeGuide && isClothing && (
                <div className="mt-4 bg-[#0B0B0C] border border-white/10 p-3 overflow-x-auto">
                  <table className="w-full text-xs text-left font-mono tabular-nums">
                    <thead>
                      <tr className="text-[#D4AF37] border-b border-white/10">
                        <th className="py-1.5 pr-2">Size</th>
                        <th className="py-1.5 px-2">Chest</th>
                        <th className="py-1.5 px-2">Length</th>
                        <th className="py-1.5 pl-2 text-right">Shoulder</th>
                      </tr>
                    </thead>
                    <tbody className="text-[#C4C4CC]">
                      {CLOTHING_SIZE_CHART.map((row) => (
                        <tr
                          key={row.size}
                          className={`border-b border-white/[0.04] last:border-0 ${
                            selectedSize === row.size ? 'text-[#E5C76B] bg-[#D4AF37]/10' : ''
                          }`}
                        >
                          <td className="py-1.5 pr-2">{row.size}</td>
                          <td className="py-1.5 px-2">{row.chest}</td>
                          <td className="py-1.5 px-2">{row.length}</td>
                          <td className="py-1.5 pl-2 text-right">{row.shoulder}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Quantity + Add CTA */}
          <div className="flex items-center gap-3 pt-2">
            <div className="inline-flex items-center border border-white/15 bg-[#0B0B0C]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-3 text-[#C4C4CC] hover:text-[#D4AF37] cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-10 text-center text-sm font-mono tabular-nums text-[#F8F8F8]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                className="p-3 text-[#C4C4CC] hover:text-[#D4AF37] cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={handleAdd}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-[#D4AF37] hover:bg-[#E5C76B] disabled:bg-white/10 disabled:text-[#71717A] text-[#0B0B0C] py-3.5 px-5 text-sm font-semibold tracking-wide transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
            >
              <ShoppingBag className="w-4 h-4" />
              {outOfStock ? 'Unavailable' : 'Add to Bag'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
