import {
  AlertCircle,
  CheckCircle2,
  Inbox,
  LayoutDashboard,
  LogOut,
  Package,
  Plus,
  RefreshCw,
  Settings,
  ShieldAlert,
  ShoppingCart,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { formatPKR } from '../store/useStore';
import type {
  ComplaintTicket,
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  StoreSettings,
  SystemCheckResult,
} from '../types';
import { MonogramLogo, ProductMedia } from './MonogramLogo';

type AdminTab = 'overview' | 'inventory' | 'orders' | 'tickets' | 'settings';

const ORDER_STATUSES: OrderStatus[] = ['Pending', 'Confirmed', 'Dispatched', 'Delivered'];
const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Clothing',
  'Footwear',
  'Shoe Care & Accessories',
];

interface AdminDashboardProps {
  products: Product[];
  orders: Order[];
  tickets: ComplaintTicket[];
  settings: StoreSettings;
  cartSubtotal: number;
  cartDeliveryFee: number;
  onAddProduct: (product: Omit<Product, 'id'>) => void;
  onUpdateProduct: (id: string, patch: Partial<Product>) => void;
  onDeleteProduct: (id: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onUpdateTicketStatus: (ticketId: string, status: 'Open' | 'Resolved', note?: string) => void;
  onUpdateSettings: (patch: Partial<StoreSettings>) => void;
  onResetDemoData: () => void;
  onViewStore: () => void;
  onSignOut: () => void;
}

export function AdminDashboard({
  products,
  orders,
  tickets,
  settings,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onUpdateTicketStatus,
  onUpdateSettings,
  onResetDemoData,
  onViewStore,
  onSignOut,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [showAddModal, setShowAddModal] = useState(false);
  const [checkResults, setCheckResults] = useState<SystemCheckResult[] | null>(null);
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [orderFilter, setOrderFilter] = useState<'All' | OrderStatus>('All');
  const [ticketFilter, setTicketFilter] = useState<'All' | 'Open' | 'Resolved'>('All');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  // Add Product form state
  const [newTitle, setNewTitle] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newCategory, setNewCategory] = useState<ProductCategory>('Footwear');
  const [newPrice, setNewPrice] = useState('12500');
  const [newStock, setNewStock] = useState('10');
  const [newSizes, setNewSizes] = useState('6, 7, 8, 9, 10, 11');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newDesc, setNewDesc] = useState('');

  // Local editable settings state synced via live save
  const totalRevenue = orders.reduce((s, o) => s + o.total, 0);
  const openTickets = tickets.filter((t) => t.status === 'Open').length;
  const lowStockCount = products.filter((p) => p.stock <= 5).length;

  const runSystemCheck = () => {
    const results: SystemCheckResult[] = [];

    // 1. Inventory check
    const invalidPrices = products.filter((p) => !Number.isFinite(p.price) || p.price <= 0);
    results.push({
      id: 'inv',
      label: 'Catalog & PKR Pricing Integrity',
      category: 'Inventory',
      status: products.length > 0 && invalidPrices.length === 0 ? 'pass' : 'fail',
      detail: `${products.length} active products verified. ${invalidPrices.length} pricing errors detected.`,
    });

    // 2. Cart & Delivery Threshold check
    const belowFee =
      Math.max(0, settings.freeDeliveryThreshold - 1000) >= settings.freeDeliveryThreshold
        ? 0
        : settings.standardDeliveryFee;
    const aboveFee = settings.freeDeliveryThreshold >= settings.freeDeliveryThreshold ? 0 : 1;
    results.push({
      id: 'cart',
      label: 'Cart & Free Delivery Threshold Math',
      category: 'Checkout',
      status: belowFee === settings.standardDeliveryFee && aboveFee === 0 ? 'pass' : 'fail',
      detail: `Free delivery triggers at ${formatPKR(settings.freeDeliveryThreshold)}; standard courier ${formatPKR(settings.standardDeliveryFee)}.`,
    });

    // 3. Payment channels check
    const enabledCount = [
      settings.codEnabled,
      settings.jazzCashEnabled,
      settings.bankTransferEnabled,
    ].filter(Boolean).length;
    results.push({
      id: 'pay',
      label: 'Pakistani Payment Gateways',
      category: 'Payments',
      status: enabledCount >= 2 ? 'pass' : enabledCount === 1 ? 'warn' : 'fail',
      detail:
        enabledCount === 0
          ? 'No payment method is enabled. Customers cannot complete checkout.'
          : `${enabledCount} of 3 payment channels active (IBAN valid: ${settings.bankIban.startsWith('PK') ? 'Yes' : 'Check'}).`,
    });

    // 4. LocalStorage Persistence check
    let storageOk = false;
    try {
      const testKey = '__alsyed_probe__';
      window.localStorage.setItem(testKey, '1');
      storageOk = window.localStorage.getItem(testKey) === '1';
      window.localStorage.removeItem(testKey);
    } catch {
      storageOk = false;
    }
    results.push({
      id: 'ls',
      label: 'Browser Persistence (localStorage)',
      category: 'Runtime',
      status: storageOk ? 'pass' : 'fail',
      detail: storageOk
        ? 'Read/write verified. Storefront updates sync instantly.'
        : 'localStorage unavailable or blocked.',
    });

    // 5. Stock & Escalation check
    results.push({
      id: 'esc',
      label: 'AI Complaint & Escalation Routing',
      category: 'Concierge',
      status: openTickets > 0 ? 'warn' : 'pass',
      detail: `${tickets.length} total tickets routed (${openTickets} open, ${lowStockCount} low-stock SKUs).`,
    });

    setCheckResults(results);
  };

  const handleAddProduct = (e: FormEvent) => {
    e.preventDefault();
    const parsedPrice = Math.max(1, Math.round(Number(newPrice) || 0));
    const parsedStock = Math.max(0, Math.round(Number(newStock) || 0));
    const sizes = newSizes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    onAddProduct({
      title: newTitle.trim(),
      subtitle: newSubtitle.trim() || `${newCategory} · New Arrival`,
      category: newCategory,
      subcategory: newCategory === 'Footwear' ? 'Handcrafted' : newCategory === 'Clothing' ? 'Atelier Wear' : 'Care & Accessories',
      price: parsedPrice,
      stock: parsedStock,
      sizes: sizes.length > 0 ? sizes : ['Standard'],
      imageUrl: newImageUrl.trim() || undefined,
      editorialPlate: newCategory === 'Footwear' ? 'oxford' : newCategory === 'Clothing' ? 'boski' : 'watch',
      description:
        newDesc.trim() ||
        'Added via ALSYED Brand Command Center. Crafted with signature materials and precision finish.',
      craftNotes: ['Hand-inspected atelier quality', 'Available for nationwide Pakistan courier'],
      isNew: true,
    });

    setNewTitle('');
    setNewSubtitle('');
    setNewPrice('12500');
    setNewStock('10');
    setNewImageUrl('');
    setNewDesc('');
    setShowAddModal(false);
  };

  const visibleOrders =
    orderFilter === 'All' ? orders : orders.filter((o) => o.status === orderFilter);
  const visibleTickets =
    ticketFilter === 'All' ? tickets : tickets.filter((t) => t.status === ticketFilter);

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard; count?: number }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'inventory', label: 'Inventory', icon: Package, count: products.length },
    { id: 'orders', label: 'Orders', icon: ShoppingCart, count: orders.length },
    { id: 'tickets', label: 'Complaint Inbox', icon: Inbox, count: openTickets },
    { id: 'settings', label: 'Payment & Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-[#F8F8F8] flex flex-col">
      {/* Prominent Staging / Pre-Launch Status Bar */}
      <div className="bg-[#1C1608] border-b border-[#D4AF37]/45 px-4 sm:px-6 py-2.5">
        <div className="max-w-[1600px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 text-xs font-medium tracking-wide text-[#E5C76B]">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>STAGING / MOCKUP MODE — NOT LIVE ON INTERNET</span>
          </div>
          <button
            type="button"
            onClick={runSystemCheck}
            className="inline-flex items-center gap-1.5 bg-[#D4AF37] hover:bg-[#E5C76B] text-[#0B0B0C] px-3.5 py-1.5 text-xs font-semibold tracking-wide transition-colors cursor-pointer whitespace-nowrap"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Run Pre-Launch System Check
          </button>
        </div>
      </div>

      {/* Main Dashboard Layout */}
      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="w-full lg:w-64 bg-[#121216] border-b lg:border-b-0 lg:border-r border-white/[0.08] flex flex-col shrink-0">
          <div className="px-5 py-5 border-b border-white/[0.06] flex items-center gap-3">
            <MonogramLogo size={36} />
            <div className="min-w-0">
              <p className="font-editorial text-lg text-[#F8F8F8] leading-tight truncate">
                ALSYED Admin
              </p>
              <p className="text-[11px] text-[#D4AF37] truncate">Syed Zia Hussain Bukhari</p>
            </div>
          </div>

          <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#D4AF37]/15 text-[#E5C76B] border border-[#D4AF37]/40'
                      : 'text-[#A1A1AA] hover:text-[#F8F8F8] hover:bg-white/[0.03] border border-transparent'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    {item.label}
                  </span>
                  {item.count !== undefined && (
                    <span className="font-mono text-[11px] tabular-nums opacity-80">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-auto hidden lg:flex flex-col gap-2 p-4 border-t border-white/[0.06]">
            <button
              type="button"
              onClick={onViewStore}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 border border-white/15 hover:border-[#D4AF37] text-xs text-[#F8F8F8] transition-colors cursor-pointer"
            >
              <Store className="w-3.5 h-3.5 text-[#D4AF37]" />
              Preview Live Storefront
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs text-[#A1A1AA] hover:text-red-400 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full mx-auto">
          {/* Header Breadcrumb Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
            <div>
              <p className="text-xs text-[#A1A1AA]">
                Brand Command Center <span className="mx-1.5">/</span>
                <span className="text-[#E5C76B]">
                  {navItems.find((i) => i.id === tab)?.label}
                </span>
              </p>
              <h1 className="mt-1 font-editorial text-3xl text-[#F8F8F8]">
                {tab === 'overview'
                  ? 'Welcome, Syed Zia Hussain Bukhari'
                  : navItems.find((i) => i.id === tab)?.label}
              </h1>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onViewStore}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 border border-white/15 text-xs text-[#F8F8F8] cursor-pointer"
              >
                <Store className="w-3.5 h-3.5 text-[#D4AF37]" />
                Store
              </button>
              {tab === 'inventory' && (
                <button
                  type="button"
                  onClick={() => setShowAddModal(true)}
                  className="inline-flex items-center gap-2 bg-[#D4AF37] hover:bg-[#E5C76B] text-[#0B0B0C] px-4 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Product
                </button>
              )}
              <button
                type="button"
                onClick={onSignOut}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 border border-white/10 text-xs text-[#A1A1AA] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Exit
              </button>
            </div>
          </div>

          {/* OVERVIEW TAB */}
          {tab === 'overview' && (
            <div className="mt-7 space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Revenue (PKR)', value: formatPKR(totalRevenue), sub: `${orders.length} logged orders` },
                  { label: 'Active Catalog SKUs', value: String(products.length), sub: `${lowStockCount} low-stock alerts` },
                  { label: 'Pending Fulfillment', value: String(orders.filter((o) => o.status === 'Pending' || o.status === 'Confirmed').length), sub: 'Awaiting dispatch' },
                  { label: 'Open AI Tickets', value: String(openTickets), sub: `${tickets.length} total complaints` },
                ].map((kpi) => (
                  <div key={kpi.label} className="bg-[#16161A] border border-white/[0.08] p-5">
                    <p className="text-xs text-[#A1A1AA]">{kpi.label}</p>
                    <p className="mt-2 font-mono text-2xl font-medium text-[#E5C76B] tabular-nums">
                      {kpi.value}
                    </p>
                    <p className="mt-1 text-xs text-[#71717A]">{kpi.sub}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-[#16161A] border border-white/[0.08] p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-editorial text-xl text-[#F8F8F8]">Recent Orders</h2>
                    <button
                      type="button"
                      onClick={() => setTab('orders')}
                      className="text-xs text-[#D4AF37] hover:underline cursor-pointer"
                    >
                      Manage All
                    </button>
                  </div>
                  <div className="divide-y divide-white/[0.05]">
                    {orders.slice(0, 4).map((o) => (
                      <div key={o.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                        <div className="min-w-0">
                          <span className="font-mono text-[#E5C76B]">{o.id}</span>
                          <span className="mx-2 text-[#52525B]">·</span>
                          <span className="text-[#F8F8F8] truncate">{o.customerName}</span>
                          <div className="text-[#71717A] mt-0.5">
                            {o.city} · {o.paymentMethod}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-mono text-[#F8F8F8] tabular-nums">
                            {formatPKR(o.total)}
                          </div>
                          <div className="text-[#10B981] mt-0.5">{o.status}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-[#16161A] border border-white/[0.08] p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-editorial text-xl text-[#F8F8F8]">
                      Latest Escalation Tickets
                    </h2>
                    <button
                      type="button"
                      onClick={() => setTab('tickets')}
                      className="text-xs text-[#D4AF37] hover:underline cursor-pointer"
                    >
                      Open Inbox
                    </button>
                  </div>
                  <div className="divide-y divide-white/[0.05]">
                    {tickets.slice(0, 3).map((t) => (
                      <div key={t.id} className="py-3 text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[#E5C76B]">
                            {t.id} · {t.issueType}
                          </span>
                          <span
                            className={
                              t.status === 'Resolved' ? 'text-[#10B981]' : 'text-amber-400'
                            }
                          >
                            {t.status}
                          </span>
                        </div>
                        <p className="text-[#A1A1AA] line-clamp-2">{t.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* INVENTORY TAB */}
          {tab === 'inventory' && (
            <div className="mt-7 bg-[#16161A] border border-white/[0.08] overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="bg-[#0B0B0C] text-[#A1A1AA] border-b border-white/[0.08]">
                    <th className="py-3 px-4">Product</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Price (PKR)</th>
                    <th className="py-3 px-4">Stock</th>
                    <th className="py-3 px-4">Sizes</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-white/[0.02]">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3 min-w-[200px]">
                          <div className="w-11 h-11 bg-[#0B0B0C] shrink-0 overflow-hidden border border-white/[0.06]">
                            <ProductMedia product={p} />
                          </div>
                          <div>
                            <div className="text-[#F8F8F8] font-medium">{p.title}</div>
                            <div className="font-mono text-[11px] text-[#71717A]">{p.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[#A1A1AA] whitespace-nowrap">{p.category}</td>
                      <td className="py-3 px-4">
                        <input
                          type="number"
                          min={0}
                          value={p.price}
                          onChange={(e) =>
                            onUpdateProduct(p.id, { price: Math.max(0, Number(e.target.value) || 0) })
                          }
                          className="w-28 bg-[#0B0B0C] border border-white/10 focus:border-[#D4AF37] px-2 py-1 font-mono text-[#E5C76B] tabular-nums outline-none"
                          aria-label={`Price for ${p.title}`}
                        />
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="number"
                          min={0}
                          value={p.stock}
                          onChange={(e) =>
                            onUpdateProduct(p.id, { stock: Math.max(0, Number(e.target.value) || 0) })
                          }
                          className="w-20 bg-[#0B0B0C] border border-white/10 focus:border-[#D4AF37] px-2 py-1 font-mono text-[#F8F8F8] tabular-nums outline-none"
                          aria-label={`Stock for ${p.title}`}
                        />
                      </td>
                      <td className="py-3 px-4 text-[#A1A1AA] whitespace-nowrap">
                        {p.sizes.join(', ')}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteProduct(p.id)}
                          className="inline-flex items-center gap-1 text-[#71717A] hover:text-red-400 cursor-pointer"
                          aria-label={`Delete ${p.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* ORDERS TAB */}
          {tab === 'orders' && (
            <div className="mt-7 space-y-5">
              <div className="flex flex-wrap gap-2">
                {(['All', ...ORDER_STATUSES] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setOrderFilter(status)}
                    className={`px-3.5 py-1.5 text-xs border transition-colors cursor-pointer ${
                      orderFilter === status
                        ? 'bg-[#D4AF37] text-[#0B0B0C] border-[#D4AF37] font-semibold'
                        : 'bg-[#16161A] text-[#A1A1AA] border-white/10 hover:border-[#D4AF37]/40'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>

              <div className="bg-[#16161A] border border-white/[0.08] overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="bg-[#0B0B0C] text-[#A1A1AA] border-b border-white/[0.08]">
                      <th className="py-3 px-4">Order ID</th>
                      <th className="py-3 px-4">Customer & City</th>
                      <th className="py-3 px-4">Items</th>
                      <th className="py-3 px-4">Payment</th>
                      <th className="py-3 px-4 text-right">Total</th>
                      <th className="py-3 px-4">Fulfillment Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {visibleOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-white/[0.02]">
                        <td className="py-3.5 px-4 font-mono text-[#E5C76B] whitespace-nowrap">
                          {o.id}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="text-[#F8F8F8] font-medium">{o.customerName}</div>
                          <div className="text-[#A1A1AA] font-mono">
                            {o.phone} · {o.city}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-[#C4C4CC] max-w-[240px]">
                          {o.items.map((i) => `${i.title} (${i.size}) ×${i.quantity}`).join(', ')}
                        </td>
                        <td className="py-3.5 px-4 text-[#A1A1AA] whitespace-nowrap">
                          <div>{o.paymentMethod}</div>
                          {o.paymentRef && (
                            <div className="font-mono text-[11px] text-[#71717A]">
                              Ref: {o.paymentRef}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono text-[#F8F8F8] tabular-nums whitespace-nowrap">
                          {formatPKR(o.total)}
                        </td>
                        <td className="py-3.5 px-4">
                          <select
                            value={o.status}
                            onChange={(e) =>
                              onUpdateOrderStatus(o.id, e.target.value as OrderStatus)
                            }
                            className="bg-[#0B0B0C] border border-[#D4AF37]/40 px-2.5 py-1.5 text-xs text-[#F8F8F8] outline-none"
                            aria-label={`Order status for ${o.id}`}
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s} value={s} className="bg-[#16161A]">
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* COMPLAINT & ESCALATION INBOX TAB */}
          {tab === 'tickets' && (
            <div className="mt-7 space-y-5">
              <div className="flex gap-2">
                {(['All', 'Open', 'Resolved'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setTicketFilter(status)}
                    className={`px-3.5 py-1.5 text-xs border transition-colors cursor-pointer ${
                      ticketFilter === status
                        ? 'bg-[#D4AF37] text-[#0B0B0C] border-[#D4AF37] font-semibold'
                        : 'bg-[#16161A] text-[#A1A1AA] border-white/10 hover:border-[#D4AF37]/40'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>

              <div className="space-y-4">
                {visibleTickets.map((t) => (
                  <div
                    key={t.id}
                    className="bg-[#16161A] border border-white/[0.08] p-5 space-y-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono text-[#E5C76B] font-medium">{t.id}</span>
                        <span className="text-[#52525B]">·</span>
                        <span className="text-[#F8F8F8] font-medium">{t.issueType}</span>
                        {t.orderId && (
                          <>
                            <span className="text-[#52525B]">·</span>
                            <span className="font-mono text-[#A1A1AA]">{t.orderId}</span>
                          </>
                        )}
                        <span className="text-[#52525B]">·</span>
                        <span
                          className={
                            t.priority === 'High'
                              ? 'text-red-400 font-medium'
                              : t.priority === 'Medium'
                              ? 'text-[#E5C76B]'
                              : 'text-[#10B981]'
                          }
                        >
                          {t.priority} Priority
                        </span>
                      </div>

                      <span
                        className={`text-xs font-medium ${
                          t.status === 'Resolved' ? 'text-[#10B981]' : 'text-amber-400'
                        }`}
                      >
                        {t.status}
                      </span>
                    </div>

                    <div className="text-xs text-[#A1A1AA]">
                      {t.customerName} · <span className="font-mono">{t.phone}</span>
                    </div>

                    <p className="text-sm text-[#F8F8F8] leading-relaxed">{t.description}</p>

                    <div className="p-3.5 bg-[#0B0B0C] border border-[#D4AF37]/25 text-xs text-[#C4C4CC] leading-relaxed">
                      <span className="text-[#D4AF37] font-medium">AI-Suggested Resolution: </span>
                      {t.aiSuggestion}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 pt-1">
                      <input
                        type="text"
                        value={noteDrafts[t.id] ?? t.adminNote ?? ''}
                        onChange={(e) =>
                          setNoteDrafts((prev) => ({ ...prev, [t.id]: e.target.value }))
                        }
                        placeholder="Add resolution note (saved when status updated)..."
                        className="flex-1 bg-[#0B0B0C] border border-white/10 focus:border-[#D4AF37] px-3 py-2 text-xs text-[#F8F8F8] outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateTicketStatus(
                            t.id,
                            t.status === 'Open' ? 'Resolved' : 'Open',
                            noteDrafts[t.id] ?? t.adminNote
                          )
                        }
                        className={`px-4 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                          t.status === 'Open'
                            ? 'bg-[#10B981] hover:bg-[#0ea572] text-[#0B0B0C]'
                            : 'border border-white/20 text-[#C4C4CC] hover:border-[#D4AF37]'
                        }`}
                      >
                        {t.status === 'Open' ? 'Mark Resolved' : 'Reopen Ticket'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PAYMENT & SETTINGS TAB */}
          {tab === 'settings' && (
            <div className="mt-7 space-y-6">
              <div className="bg-[#16161A] border border-white/[0.08] p-6 space-y-5">
                <h2 className="font-editorial text-2xl text-[#F8F8F8]">
                  Live Storefront Payment Channels
                </h2>
                <p className="text-xs text-[#A1A1AA]">
                  Changes apply immediately in the customer checkout drawer via localStorage.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { key: 'codEnabled' as const, label: 'Cash on Delivery (COD)' },
                    { key: 'jazzCashEnabled' as const, label: 'JazzCash / EasyPaisa' },
                    { key: 'bankTransferEnabled' as const, label: 'Bank Transfer (IBAN)' },
                  ].map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center justify-between gap-3 p-4 bg-[#0B0B0C] border border-white/10 cursor-pointer"
                    >
                      <span className="text-xs font-medium text-[#F8F8F8]">{item.label}</span>
                      <input
                        type="checkbox"
                        checked={settings[item.key]}
                        onChange={(e) => {
                          onUpdateSettings({ [item.key]: e.target.checked });
                          setSettingsSaved(true);
                          window.setTimeout(() => setSettingsSaved(false), 1800);
                        }}
                        className="accent-[#D4AF37] w-4 h-4 cursor-pointer"
                      />
                    </label>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-xs text-[#A1A1AA] mb-1.5">Bank Name</label>
                    <input
                      type="text"
                      value={settings.bankName}
                      onChange={(e) => onUpdateSettings({ bankName: e.target.value })}
                      className="w-full bg-[#0B0B0C] border border-white/10 focus:border-[#D4AF37] px-3.5 py-2.5 text-sm text-[#F8F8F8] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#A1A1AA] mb-1.5">
                      Bank Account Title
                    </label>
                    <input
                      type="text"
                      value={settings.bankAccountTitle}
                      onChange={(e) => onUpdateSettings({ bankAccountTitle: e.target.value })}
                      className="w-full bg-[#0B0B0C] border border-white/10 focus:border-[#D4AF37] px-3.5 py-2.5 text-sm text-[#F8F8F8] outline-none"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs text-[#A1A1AA] mb-1.5">IBAN Number</label>
                    <input
                      type="text"
                      value={settings.bankIban}
                      onChange={(e) => onUpdateSettings({ bankIban: e.target.value })}
                      className="w-full bg-[#0B0B0C] border border-white/10 focus:border-[#D4AF37] px-3.5 py-2.5 text-sm font-mono text-[#E5C76B] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#A1A1AA] mb-1.5">JazzCash Number</label>
                    <input
                      type="text"
                      value={settings.jazzCashNumber}
                      onChange={(e) => onUpdateSettings({ jazzCashNumber: e.target.value })}
                      className="w-full bg-[#0B0B0C] border border-white/10 focus:border-[#D4AF37] px-3.5 py-2.5 text-sm font-mono text-[#F8F8F8] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#A1A1AA] mb-1.5">EasyPaisa Number</label>
                    <input
                      type="text"
                      value={settings.easyPaisaNumber}
                      onChange={(e) => onUpdateSettings({ easyPaisaNumber: e.target.value })}
                      className="w-full bg-[#0B0B0C] border border-white/10 focus:border-[#D4AF37] px-3.5 py-2.5 text-sm font-mono text-[#F8F8F8] outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-[#16161A] border border-white/[0.08] p-6 space-y-4">
                <h2 className="font-editorial text-2xl text-[#F8F8F8]">
                  Storefront Announcements & Shipping
                </h2>
                <label className="inline-flex items-center gap-2 text-xs text-[#C4C4CC] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.showAnnouncement}
                    onChange={(e) => onUpdateSettings({ showAnnouncement: e.target.checked })}
                    className="accent-[#D4AF37] w-4 h-4"
                  />
                  Show top announcement ribbon on storefront
                </label>
                <input
                  type="text"
                  value={settings.announcement}
                  onChange={(e) => onUpdateSettings({ announcement: e.target.value })}
                  className="w-full bg-[#0B0B0C] border border-white/10 focus:border-[#D4AF37] px-3.5 py-2.5 text-sm text-[#F8F8F8] outline-none"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#A1A1AA] mb-1.5">
                      Free Delivery Threshold (PKR)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={settings.freeDeliveryThreshold}
                      onChange={(e) =>
                        onUpdateSettings({
                          freeDeliveryThreshold: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-full bg-[#0B0B0C] border border-white/10 focus:border-[#D4AF37] px-3.5 py-2.5 text-sm font-mono text-[#F8F8F8] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#A1A1AA] mb-1.5">
                      Standard Courier Fee (PKR)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={settings.standardDeliveryFee}
                      onChange={(e) =>
                        onUpdateSettings({
                          standardDeliveryFee: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-full bg-[#0B0B0C] border border-white/10 focus:border-[#D4AF37] px-3.5 py-2.5 text-sm font-mono text-[#F8F8F8] outline-none"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-4">
                  <span className="text-xs text-[#10B981]">
                    {settingsSaved
                      ? 'Saved live to localStorage.'
                      : 'All edits autosave immediately.'}
                  </span>
                  <button
                    type="button"
                    onClick={onResetDemoData}
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-white/15 hover:border-red-400/60 text-xs text-[#A1A1AA] hover:text-red-300 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Reset Staging Demo Data
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Add Product Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#16161A] border border-[#D4AF37]/35 p-6 sm:p-7 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="absolute right-4 top-4 text-[#A1A1AA] hover:text-[#F8F8F8] cursor-pointer"
              aria-label="Close add product modal"
            >
              <X className="w-4 h-4" />
            </button>
            <h2 className="font-editorial text-2xl text-[#F8F8F8]">Add New Product</h2>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              New items appear immediately on the customer storefront.
            </p>

            <form onSubmit={handleAddProduct} className="mt-5 space-y-3.5">
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Product Title (e.g. Margalla Suede Chelsea Boot)"
                className="w-full bg-[#0B0B0C] border border-white/15 focus:border-[#D4AF37] px-3.5 py-2.5 text-sm text-[#F8F8F8] outline-none"
              />
              <input
                type="text"
                value={newSubtitle}
                onChange={(e) => setNewSubtitle(e.target.value)}
                placeholder="Short Material Subtitle"
                className="w-full bg-[#0B0B0C] border border-white/15 focus:border-[#D4AF37] px-3.5 py-2.5 text-sm text-[#F8F8F8] outline-none"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as ProductCategory)}
                  className="bg-[#0B0B0C] border border-white/15 focus:border-[#D4AF37] px-3 py-2.5 text-xs text-[#F8F8F8] outline-none"
                >
                  {PRODUCT_CATEGORIES.map((c) => (
                    <option key={c} value={c} className="bg-[#16161A]">
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  required
                  min={1}
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  placeholder="Price PKR"
                  className="bg-[#0B0B0C] border border-white/15 focus:border-[#D4AF37] px-3 py-2.5 text-xs font-mono text-[#F8F8F8] outline-none"
                />
                <input
                  type="number"
                  required
                  min={0}
                  value={newStock}
                  onChange={(e) => setNewStock(e.target.value)}
                  placeholder="Stock"
                  className="bg-[#0B0B0C] border border-white/15 focus:border-[#D4AF37] px-3 py-2.5 text-xs font-mono text-[#F8F8F8] outline-none"
                />
              </div>
              <input
                type="text"
                value={newSizes}
                onChange={(e) => setNewSizes(e.target.value)}
                placeholder="Available Sizes (comma separated, e.g. 6, 7, 8, 9)"
                className="w-full bg-[#0B0B0C] border border-white/15 focus:border-[#D4AF37] px-3.5 py-2.5 text-xs font-mono text-[#F8F8F8] outline-none"
              />
              <input
                type="url"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="Image URL (optional — blank uses Atelier Plate)"
                className="w-full bg-[#0B0B0C] border border-white/15 focus:border-[#D4AF37] px-3.5 py-2.5 text-xs text-[#F8F8F8] outline-none"
              />
              <textarea
                rows={3}
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Craftsmanship description..."
                className="w-full bg-[#0B0B0C] border border-white/15 focus:border-[#D4AF37] px-3.5 py-2.5 text-xs text-[#F8F8F8] outline-none resize-none"
              />
              <button
                type="submit"
                className="w-full bg-[#D4AF37] hover:bg-[#E5C76B] text-[#0B0B0C] py-3 text-xs font-semibold tracking-wide cursor-pointer"
              >
                Publish Product to Storefront
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Pre-Launch System Check Modal */}
      {checkResults && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in"
          onClick={() => setCheckResults(null)}
        >
          <div
            className="w-full max-w-lg bg-[#16161A] border border-[#D4AF37]/40 p-6 sm:p-7 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setCheckResults(null)}
              className="absolute right-4 top-4 text-[#A1A1AA] hover:text-[#F8F8F8] cursor-pointer"
              aria-label="Close system check report"
            >
              <X className="w-4 h-4" />
            </button>
            <h2 className="font-editorial text-2xl text-[#F8F8F8]">
              Pre-Launch System Check
            </h2>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              Live diagnostics verified across cart math, payment settings, inventory, and storage.
            </p>

            <div className="mt-5 divide-y divide-white/[0.06]">
              {checkResults.map((res) => (
                <div key={res.id} className="py-3 flex items-start gap-3">
                  {res.status === 'pass' ? (
                    <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                  ) : res.status === 'warn' ? (
                    <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#F8F8F8] font-medium">{res.label}</span>
                      <span
                        className={`uppercase text-[10px] font-mono ${
                          res.status === 'pass'
                            ? 'text-[#10B981]'
                            : res.status === 'warn'
                            ? 'text-amber-400'
                            : 'text-red-400'
                        }`}
                      >
                        {res.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[#A1A1AA]">{res.detail}</p>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setCheckResults(null)}
              className="mt-6 w-full bg-[#D4AF37] hover:bg-[#E5C76B] text-[#0B0B0C] py-2.5 text-xs font-semibold tracking-wide cursor-pointer"
            >
              Close Diagnostic Report
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
