import {
  ArrowUpRight,
  CheckCircle2,
  Menu,
  Ruler,
  Search,
  ShoppingBag,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import {
  CLOTHING_SIZE_CHART,
  HERO_BANNER_IMAGE,
  PAKISTAN_CITIES,
  SHOE_SIZE_CHART,
} from '../data/seed';
import { formatPKR } from '../store/useStore';
import type {
  CustomerProfile,
  Product,
  ProductCategory,
  StoreSettings,
} from '../types';
import { MonogramLogo, ProductMedia } from './MonogramLogo';
import { PWAInstallButton } from './PWAInstallButton';

interface StorefrontProps {
  products: Product[];
  settings: StoreSettings;
  cartCount: number;
  customerProfile: CustomerProfile | null;
  onSaveProfile: (profile: CustomerProfile | null) => void;
  onOpenCart: () => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onOpenAdmin: () => void;
  onReturnGate: () => void;
  onOpenConcierge: (tab: 'chat' | 'complaint') => void;
  showWelcomeBanner: boolean;
  onDismissWelcome: () => void;
  audioMuted: boolean;
  onToggleMute: () => void;
}

const CATEGORIES: Array<'All' | ProductCategory> = [
  'All',
  'Clothing',
  'Footwear',
  'Shoe Care & Accessories',
];

export function Storefront({
  products,
  settings,
  cartCount,
  customerProfile,
  onSaveProfile,
  onOpenCart,
  onSelectProduct,
  onQuickAdd,
  onOpenAdmin,
  onReturnGate,
  onOpenConcierge,
  showWelcomeBanner,
  onDismissWelcome,
  audioMuted,
  onToggleMute,
}: StorefrontProps) {
  const [category, setCategory] = useState<'All' | ProductCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [sizeTab, setSizeTab] = useState<'footwear' | 'clothing'>('footwear');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  // Quick customer sign-in form state
  const [pName, setPName] = useState(customerProfile?.name || '');
  const [pPhone, setPPhone] = useState(customerProfile?.phone || '');
  const [pCity, setPCity] = useState(customerProfile?.city || 'Lahore');
  const [pAddress, setPAddress] = useState(customerProfile?.address || '');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.subcategory.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, category, searchQuery, sortBy]);

  const handleSaveCustomer = (e: FormEvent) => {
    e.preventDefault();
    if (!pName.trim() || !pPhone.trim()) return;
    onSaveProfile({
      name: pName.trim(),
      phone: pPhone.trim(),
      city: pCity,
      address: pAddress.trim(),
    });
    setProfileModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-[#F8F8F8] flex flex-col">
      {/* Slim Admin-Controlled Announcement Bar */}
      {settings.showAnnouncement && settings.announcement && (
        <div className="bg-[#16161A] border-b border-[#D4AF37]/20 px-4 py-2 text-center text-[11px] sm:text-xs text-[#E5C76B] tracking-wide">
          {settings.announcement}
        </div>
      )}

      {/* Top Bar Contract: 3 zones (Wordmark | 4 single-line links | 1 primary bag CTA) */}
      <header className="sticky top-0 z-40 bg-[#0B0B0C]/95 backdrop-blur-md border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark */}
          <button
            type="button"
            onClick={onReturnGate}
            className="inline-flex items-center gap-3 text-left whitespace-nowrap shrink-0 cursor-pointer group"
          >
            <MonogramLogo size={34} />
            <span className="font-editorial text-lg sm:text-xl tracking-[0.12em] text-[#F8F8F8] group-hover:text-[#E5C76B] transition-colors">
              ALSYED COLLECTION
            </span>
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav className="hidden md:flex items-center gap-7 text-xs font-medium tracking-wider text-[#A1A1AA]">
            <a
              href="#collection"
              className="hover:text-[#F8F8F8] transition-colors whitespace-nowrap shrink-0"
            >
              Collection
            </a>
            <a
              href="#sizing"
              className="hover:text-[#F8F8F8] transition-colors whitespace-nowrap shrink-0"
            >
              Size Guide
            </a>
            <button
              type="button"
              onClick={() => onOpenConcierge('chat')}
              className="hover:text-[#F8F8F8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Track Order
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="hover:text-[#E5C76B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Admin
            </button>
          </nav>

          {/* Zone 3: Primary Action (Bag) + Mobile Menu */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 bg-[#D4AF37] hover:bg-[#E5C76B] text-[#0B0B0C] px-4 py-2 text-xs font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Bag</span>
              <span className="font-mono tabular-nums">({cartCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 text-[#A1A1AA] hover:text-[#F8F8F8] cursor-pointer"
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/[0.08] bg-[#121216] px-6 py-4 flex flex-col gap-3 text-sm text-[#C4C4CC]">
            <a
              href="#collection"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 hover:text-[#E5C76B]"
            >
              Collection
            </a>
            <a
              href="#sizing"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 hover:text-[#E5C76B]"
            >
              Size Guide
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenConcierge('chat');
              }}
              className="text-left py-1.5 hover:text-[#E5C76B] cursor-pointer"
            >
              Track Order
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setProfileModalOpen(true);
              }}
              className="text-left py-1.5 hover:text-[#E5C76B] cursor-pointer"
            >
              {customerProfile ? `Account (${customerProfile.name})` : 'Quick Sign-In'}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAdmin();
              }}
              className="text-left py-1.5 text-[#E5C76B] cursor-pointer"
            >
              Brand Command Center (Admin)
            </button>
          </div>
        )}
      </header>

      {/* Welcome Greeting Toast on Customer Entry */}
      {showWelcomeBanner && (
        <div className="bg-[#16161A] border-b border-[#D4AF37]/30 px-5 py-3 animate-fade-in">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <p className="text-xs sm:text-sm font-editorial tracking-wide text-[#F8F8F8]">
              Welcome to <span className="text-[#E5C76B]">ALSYED COLLECTION</span> — Craftsmanship
              Redefined.
            </p>
            <button
              type="button"
              onClick={onDismissWelcome}
              className="text-[#71717A] hover:text-[#F8F8F8] cursor-pointer"
              aria-label="Dismiss welcome message"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">
        {/* Section 1: Editorial Hero */}
        <section className="relative w-full min-h-[460px] lg:min-h-[540px] flex items-end overflow-hidden border-b border-white/[0.06]">
          <img
            src={HERO_BANNER_IMAGE}
            alt="ALSYED COLLECTION Atelier showcase of handcrafted loafers and embroidered kurta"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-[#0B0B0C]/65 to-[#0B0B0C]/25" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0C]/90 via-[#0B0B0C]/40 to-transparent" />

          <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-20">
            <div className="max-w-2xl">
              <p className="text-xs uppercase tracking-[0.28em] text-[#D4AF37]">
                Winter Atelier Collection · Pakistan
              </p>
              <h1 className="mt-3 font-editorial text-4xl sm:text-6xl font-medium text-[#F8F8F8] leading-[1.06] text-balance">
                Craftsmanship Redefined in Leather & Silk
              </h1>
              <p className="mt-4 text-sm sm:text-base text-[#D4D4D8] max-w-lg leading-relaxed">
                Hand-lasted Peshawari chappals, burnished Italian-cut loafers, tailored raw silk
                kurtas, and heirloom evening couture by Syed Zia Hussain Bukhari.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#collection"
                  className="inline-flex items-center gap-2 bg-[#D4AF37] hover:bg-[#E5C76B] text-[#0B0B0C] px-6 py-3 text-sm font-semibold tracking-wide transition-colors"
                >
                  Explore Collection
                  <ArrowUpRight className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => setProfileModalOpen(true)}
                  className="inline-flex items-center gap-2 border border-white/25 hover:border-[#D4AF37] text-[#F8F8F8] bg-[#0B0B0C]/50 px-5 py-3 text-sm transition-colors cursor-pointer"
                >
                  <User className="w-4 h-4 text-[#D4AF37]" />
                  {customerProfile ? customerProfile.name : 'Quick Guest Sign-In'}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Filterable Luxury Catalog */}
        <section id="collection" className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/[0.08]">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#D4AF37]">
                Curated Catalog
              </p>
              <h2 className="mt-1.5 font-editorial text-3xl sm:text-4xl text-[#F8F8F8]">
                Signature Releases
              </h2>
            </div>

            {/* Search & Sort */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search kurta, loafer, boski..."
                  className="w-full sm:w-64 bg-[#16161A] border border-white/10 focus:border-[#D4AF37] pl-9 pr-3 py-2 text-xs text-[#F8F8F8] placeholder:text-[#71717A] outline-none"
                />
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="bg-[#16161A] border border-white/10 focus:border-[#D4AF37] px-3 py-2 text-xs text-[#F8F8F8] outline-none"
                aria-label="Sort products"
              >
                <option value="featured" className="bg-[#16161A]">Featured Order</option>
                <option value="price-asc" className="bg-[#16161A]">Price: Low to High</option>
                <option value="price-desc" className="bg-[#16161A]">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Interactive Category Tabs */}
          <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-4 py-2 text-xs font-medium tracking-wide border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#D4AF37] text-[#0B0B0C] border-[#D4AF37]'
                      : 'bg-[#16161A] text-[#C4C4CC] border-white/10 hover:border-[#D4AF37]/50 hover:text-[#F8F8F8]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
            <span className="ml-auto text-xs text-[#71717A] tabular-nums whitespace-nowrap pl-4">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'piece' : 'pieces'}
            </span>
          </div>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="py-20 text-center border border-white/[0.06] bg-[#16161A]/50 mt-8">
              <p className="font-editorial text-2xl text-[#F8F8F8]">No matching creations found</p>
              <p className="mt-2 text-xs text-[#A1A1AA]">
                Try clearing your search or selecting another category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory('All');
                  setSearchQuery('');
                }}
                className="mt-5 px-5 py-2 border border-[#D4AF37]/50 text-[#E5C76B] text-xs cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredProducts.map((product) => {
                const inStock = product.stock > 0;
                return (
                  <article
                    key={product.id}
                    className="group bg-[#16161A] border border-white/[0.07] hover:border-[#D4AF37]/55 transition-all duration-300 flex flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="relative aspect-[4/3] w-full overflow-hidden bg-[#0E0E11] text-left cursor-pointer"
                    >
                      <ProductMedia
                        product={product}
                        className="transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    </button>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[11px] text-[#A1A1AA]">
                          <span className="truncate">{product.subcategory}</span>
                          {inStock ? (
                            <span className="inline-flex items-center gap-1 text-[#10B981] shrink-0 font-medium">
                              <CheckCircle2 className="w-3 h-3" />
                              In Stock
                            </span>
                          ) : (
                            <span className="text-red-400 shrink-0 font-medium">Sold Out</span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="mt-2 block text-left w-full cursor-pointer"
                        >
                          <h3 className="font-editorial text-2xl text-[#F8F8F8] group-hover:text-[#E5C76B] transition-colors leading-tight">
                            {product.title}
                          </h3>
                        </button>

                        <p className="mt-1 text-xs text-[#A1A1AA] line-clamp-1">
                          {product.subtitle}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between gap-3">
                        <span className="font-mono text-base font-medium text-[#E5C76B] tabular-nums">
                          {formatPKR(product.price)}
                        </span>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onSelectProduct(product)}
                            className="px-3 py-1.5 text-xs text-[#C4C4CC] border border-white/10 hover:border-[#D4AF37]/60 hover:text-[#F8F8F8] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Sizes
                          </button>
                          <button
                            type="button"
                            disabled={!inStock}
                            onClick={() => onQuickAdd(product)}
                            className="px-3.5 py-1.5 text-xs font-semibold bg-[#D4AF37] hover:bg-[#E5C76B] disabled:bg-white/10 disabled:text-[#71717A] text-[#0B0B0C] transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Section 3: Smart Size & Fit Selector Guide */}
        <section
          id="sizing"
          className="border-t border-white/[0.06] bg-[#101014] py-16 sm:py-20"
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 text-xs text-[#D4AF37] tracking-[0.2em] uppercase">
                <Ruler className="w-3.5 h-3.5" />
                Precision Fit Atelier
              </div>
              <h2 className="mt-3 font-editorial text-3xl sm:text-4xl text-[#F8F8F8]">
                Smart Size & Fit Guide
              </h2>
              <p className="mt-3 text-sm text-[#A1A1AA] leading-relaxed">
                Accurate Pakistani/UK/EU conversions for handcrafted footwear and tailored garment
                measurements for Eastern kurtas and formal wear. Unsure between sizes? Ask our 24/7
                Concierge for instant guidance.
              </p>

              <div className="mt-6 inline-flex bg-[#0B0B0C] p-1 border border-white/10">
                <button
                  type="button"
                  onClick={() => setSizeTab('footwear')}
                  className={`px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    sizeTab === 'footwear'
                      ? 'bg-[#D4AF37] text-[#0B0B0C]'
                      : 'text-[#A1A1AA] hover:text-[#F8F8F8]'
                  }`}
                >
                  Footwear (6–11)
                </button>
                <button
                  type="button"
                  onClick={() => setSizeTab('clothing')}
                  className={`px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    sizeTab === 'clothing'
                      ? 'bg-[#D4AF37] text-[#0B0B0C]'
                      : 'text-[#A1A1AA] hover:text-[#F8F8F8]'
                  }`}
                >
                  Clothing (S–XL)
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 bg-[#16161A] border border-white/[0.08] overflow-x-auto">
              {sizeTab === 'footwear' ? (
                <table className="w-full text-sm text-left font-mono tabular-nums">
                  <thead>
                    <tr className="text-xs text-[#D4AF37] border-b border-white/[0.08] bg-[#0B0B0C]/60">
                      <th className="py-3.5 px-5">PK / UK Size</th>
                      <th className="py-3.5 px-5">EU Size</th>
                      <th className="py-3.5 px-5">US Size</th>
                      <th className="py-3.5 px-5 text-right">Foot Length (cm)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05] text-[#D4D4D8]">
                    {SHOE_SIZE_CHART.map((row) => (
                      <tr key={row.pkUk} className="hover:bg-white/[0.02]">
                        <td className="py-3 px-5 font-medium text-[#F8F8F8]">{row.pkUk}</td>
                        <td className="py-3 px-5">{row.eu}</td>
                        <td className="py-3 px-5">{row.us}</td>
                        <td className="py-3 px-5 text-right text-[#E5C76B]">{row.cm} cm</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table className="w-full text-sm text-left font-mono tabular-nums">
                  <thead>
                    <tr className="text-xs text-[#D4AF37] border-b border-white/[0.08] bg-[#0B0B0C]/60">
                      <th className="py-3.5 px-5">Size</th>
                      <th className="py-3.5 px-5">Chest</th>
                      <th className="py-3.5 px-5">Length</th>
                      <th className="py-3.5 px-5">Shoulder</th>
                      <th className="py-3.5 px-5 text-right">Sleeve</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05] text-[#D4D4D8]">
                    {CLOTHING_SIZE_CHART.map((row) => (
                      <tr key={row.size} className="hover:bg-white/[0.02]">
                        <td className="py-3 px-5 font-medium text-[#F8F8F8]">{row.size}</td>
                        <td className="py-3 px-5">{row.chest}</td>
                        <td className="py-3 px-5">{row.length}</td>
                        <td className="py-3 px-5">{row.shoulder}</td>
                        <td className="py-3 px-5 text-right text-[#E5C76B]">{row.sleeve}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#0B0B0C] border-t border-white/[0.08] px-5 sm:px-8 py-12">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 pb-10 border-b border-white/[0.06]">
          <div>
            <div className="flex items-center gap-3">
              <MonogramLogo size={36} />
              <span className="font-editorial text-xl tracking-[0.1em] text-[#F8F8F8]">
                ALSYED COLLECTION
              </span>
            </div>
            <p className="mt-3 text-xs text-[#A1A1AA] leading-relaxed max-w-xs">
              Founded by Syed Zia Hussain Bukhari. Dedicated to Pakistani luxury attire, bespoke
              leather footwear, and cedar shoe care.
            </p>
            <div className="mt-4">
              <PWAInstallButton compact />
            </div>
          </div>

          <div className="text-xs space-y-2 text-[#A1A1AA]">
            <p className="text-[#F8F8F8] font-medium mb-3">Client Care & Services</p>
            <div>{settings.supportHours}</div>
            <div>Free delivery above {formatPKR(settings.freeDeliveryThreshold)}</div>
            <button
              type="button"
              onClick={() => onOpenConcierge('complaint')}
              className="text-[#E5C76B] hover:underline cursor-pointer block pt-1"
            >
              Open Complaint or Size Exchange Ticket
            </button>
          </div>

          <div className="text-xs space-y-2 text-[#A1A1AA]">
            <p className="text-[#F8F8F8] font-medium mb-3">Accepted Payment Channels</p>
            <div>
              {settings.codEnabled ? 'Cash on Delivery (COD) · ' : ''}
              {settings.jazzCashEnabled ? 'JazzCash / EasyPaisa · ' : ''}
              {settings.bankTransferEnabled ? 'Bank Transfer (IBAN)' : ''}
            </div>
            <div className="pt-2 flex items-center gap-4">
              <button
                type="button"
                onClick={onToggleMute}
                className="inline-flex items-center gap-1.5 text-[#A1A1AA] hover:text-[#E5C76B] cursor-pointer"
              >
                {audioMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                {audioMuted ? 'Enable Audio' : 'Mute Audio'}
              </button>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="text-[#71717A] hover:text-[#E5C76B] cursor-pointer"
              >
                Admin Login
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#71717A]">
          <span>© 2026 ALSYED COLLECTION BY SYED ZIA</span>
          <span>Lahore · Bahawalnagar · Karachi · Islamabad</span>
        </div>
      </footer>

      {/* Optional Quick Customer Sign-In Modal */}
      {profileModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in"
          onClick={() => setProfileModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-[#16161A] border border-[#D4AF37]/30 p-6 sm:p-8 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setProfileModalOpen(false)}
              className="absolute right-4 top-4 text-[#A1A1AA] hover:text-[#F8F8F8] cursor-pointer"
              aria-label="Close profile modal"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-editorial text-2xl text-[#F8F8F8]">Quick Client Profile</h3>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              Save your Pakistani delivery details locally for one-click checkout, or continue as a
              guest anytime.
            </p>
            <form onSubmit={handleSaveCustomer} className="mt-5 space-y-3.5">
              <input
                type="text"
                required
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                placeholder="Full Name"
                className="w-full bg-[#0B0B0C] border border-white/15 focus:border-[#D4AF37] px-3.5 py-2.5 text-sm text-[#F8F8F8] outline-none"
              />
              <input
                type="tel"
                required
                value={pPhone}
                onChange={(e) => setPPhone(e.target.value)}
                placeholder="Phone (0300-1234567)"
                className="w-full bg-[#0B0B0C] border border-white/15 focus:border-[#D4AF37] px-3.5 py-2.5 text-sm font-mono text-[#F8F8F8] outline-none"
              />
              <select
                value={pCity}
                onChange={(e) => setPCity(e.target.value)}
                className="w-full bg-[#0B0B0C] border border-white/15 focus:border-[#D4AF37] px-3.5 py-2.5 text-sm text-[#F8F8F8] outline-none"
              >
                {PAKISTAN_CITIES.map((c) => (
                  <option key={c} value={c} className="bg-[#16161A]">
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={pAddress}
                onChange={(e) => setPAddress(e.target.value)}
                placeholder="Street Address (optional)"
                className="w-full bg-[#0B0B0C] border border-white/15 focus:border-[#D4AF37] px-3.5 py-2.5 text-sm text-[#F8F8F8] outline-none"
              />
              <div className="flex gap-3 pt-2">
                {customerProfile && (
                  <button
                    type="button"
                    onClick={() => {
                      onSaveProfile(null);
                      setProfileModalOpen(false);
                    }}
                    className="px-4 py-2.5 border border-white/15 text-xs text-[#A1A1AA] hover:text-red-400 cursor-pointer"
                  >
                    Sign Out
                  </button>
                )}
                <button
                  type="submit"
                  className="flex-1 bg-[#D4AF37] hover:bg-[#E5C76B] text-[#0B0B0C] py-2.5 text-xs font-semibold tracking-wide cursor-pointer"
                >
                  Save Details
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
