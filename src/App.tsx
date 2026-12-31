import { useCallback, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLogin } from './components/AdminLogin';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { ConciergeWidget } from './components/ConciergeWidget';
import { LandingGate } from './components/LandingGate';
import { ProductDetailModal } from './components/ProductDetailModal';
import { Storefront } from './components/Storefront';
import { useStore } from './store/useStore';
import type { AppView, Product } from './types';
import { playAddToBagTone, playCustomerWelcomeTone } from './utils/audio';

export default function App() {
  const store = useStore();
  const [view, setView] = useState<AppView>('gate');
  const [adminAuthenticated, setAdminAuthenticated] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [showWelcomeBanner, setShowWelcomeBanner] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [conciergeTrigger, setConciergeTrigger] = useState<{
    open: boolean;
    tab: 'chat' | 'complaint';
  }>({ open: false, tab: 'chat' });

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2600);
  }, []);

  const handleEnterStore = useCallback(() => {
    playCustomerWelcomeTone(store.audioMuted);
    setView('store');
    setShowWelcomeBanner(true);
  }, [store.audioMuted]);

  const handleEnterAdmin = useCallback(() => {
    if (adminAuthenticated) {
      setView('admin');
    } else {
      setView('admin-login');
    }
  }, [adminAuthenticated]);

  const handleAddToCart = useCallback(
    (productId: string, size: string, quantity = 1) => {
      store.addToCart(productId, size, quantity);
      playAddToBagTone(store.audioMuted);
      const prod = store.products.find((p) => p.id === productId);
      showToast(`Added ${prod ? prod.title : 'item'} (Size ${size}) to your bag`);
    },
    [store, showToast]
  );

  const handleQuickAdd = useCallback(
    (product: Product) => {
      const defaultSize = product.sizes[0] || 'Standard';
      handleAddToCart(product.id, defaultSize, 1);
      setCartOpen(true);
    },
    [handleAddToCart]
  );

  const handleOpenConcierge = useCallback((tab: 'chat' | 'complaint') => {
    setConciergeTrigger({ open: true, tab });
  }, []);

  const handleResetConciergeTrigger = useCallback(() => {
    setConciergeTrigger((prev) => ({ ...prev, open: false }));
  }, []);

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-[#F8F8F8]">
      {view === 'gate' && (
        <LandingGate
          onEnterStore={handleEnterStore}
          onEnterAdmin={handleEnterAdmin}
          audioMuted={store.audioMuted}
          onToggleMute={() => store.setAudioMuted((m) => !m)}
        />
      )}

      {view === 'admin-login' && (
        <AdminLogin
          audioMuted={store.audioMuted}
          onBack={() => setView('gate')}
          onSuccess={() => {
            setAdminAuthenticated(true);
            setView('admin');
          }}
        />
      )}

      {view === 'store' && (
        <Storefront
          products={store.products}
          settings={store.settings}
          cartCount={store.cartCount}
          customerProfile={store.customerProfile}
          onSaveProfile={store.setCustomerProfile}
          onOpenCart={() => setCartOpen(true)}
          onSelectProduct={setSelectedProduct}
          onQuickAdd={handleQuickAdd}
          onOpenAdmin={handleEnterAdmin}
          onReturnGate={() => setView('gate')}
          onOpenConcierge={handleOpenConcierge}
          showWelcomeBanner={showWelcomeBanner}
          onDismissWelcome={() => setShowWelcomeBanner(false)}
          audioMuted={store.audioMuted}
          onToggleMute={() => store.setAudioMuted((m) => !m)}
        />
      )}

      {view === 'admin' && (
        <AdminDashboard
          products={store.products}
          orders={store.orders}
          tickets={store.tickets}
          settings={store.settings}
          cartSubtotal={store.cartSubtotal}
          cartDeliveryFee={store.cartDeliveryFee}
          onAddProduct={(p) => {
            store.addProduct(p);
            showToast(`Published "${p.title}" to storefront`);
          }}
          onUpdateProduct={store.updateProduct}
          onDeleteProduct={(id) => {
            store.deleteProduct(id);
            showToast('Product removed from catalog');
          }}
          onUpdateOrderStatus={(id, status) => {
            store.updateOrderStatus(id, status);
            showToast(`Order ${id} marked ${status}`);
          }}
          onUpdateTicketStatus={(id, status, note) => {
            store.updateTicketStatus(id, status, note);
            showToast(`Ticket ${id} marked ${status}`);
          }}
          onUpdateSettings={store.updateSettings}
          onResetDemoData={() => {
            store.resetDemoData();
            showToast('Staging demo data restored');
          }}
          onViewStore={() => setView('store')}
          onSignOut={() => {
            setAdminAuthenticated(false);
            setView('gate');
          }}
        />
      )}

      {/* Product Detail Modal */}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={(id, size, qty) => {
            handleAddToCart(id, size, qty);
            setCartOpen(true);
          }}
        />
      )}

      {/* Cart & Pakistani Checkout Drawer */}
      <CartCheckoutDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={store.cart}
        products={store.products}
        subtotal={store.cartSubtotal}
        deliveryFee={store.cartDeliveryFee}
        total={store.cartTotal}
        settings={store.settings}
        customerProfile={store.customerProfile}
        onUpdateQty={store.updateCartQuantity}
        onRemoveItem={store.removeFromCart}
        onPlaceOrder={store.placeOrder}
      />

      {/* Global 24/7 AI Concierge & Complaint Handler (Available on Every Screen) */}
      <ConciergeWidget
        orders={store.orders}
        products={store.products}
        settings={store.settings}
        externalOpen={conciergeTrigger.open}
        externalTab={conciergeTrigger.tab}
        onExternalReset={handleResetConciergeTrigger}
        onSubmitTicket={(payload) => {
          const tkt = store.submitTicket(payload);
          showToast(`Ticket ${tkt.id} routed to Admin Inbox`);
          return tkt;
        }}
      />

      {/* Subtle Action Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-5 z-[70] max-w-xs sm:max-w-sm bg-[#16161A] border border-[#D4AF37]/50 px-4 py-3 text-xs text-[#F8F8F8] shadow-xl animate-fade-in-up"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
