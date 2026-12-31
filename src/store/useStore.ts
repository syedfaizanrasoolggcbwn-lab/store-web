import { useCallback, useEffect, useState } from 'react';
import {
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
  INITIAL_TICKETS,
} from '../data/seed';
import type {
  CartItem,
  ComplaintIssue,
  ComplaintTicket,
  CustomerProfile,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  StoreSettings,
  TicketPriority,
} from '../types';

const STORAGE_KEYS = {
  products: 'alsyed_products_v1',
  orders: 'alsyed_orders_v1',
  tickets: 'alsyed_tickets_v1',
  settings: 'alsyed_settings_v1',
  cart: 'alsyed_cart_v1',
  customer: 'alsyed_customer_v1',
  muted: 'alsyed_audio_muted_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues cleanly
  }
}

export function generateAiTriage(issueType: ComplaintIssue, description: string): {
  priority: TicketPriority;
  aiSuggestion: string;
} {
  const lower = description.toLowerCase();
  const urgentWords = ['broken', 'torn', 'damaged', 'wrong item', 'scam', 'refund', 'urgent', 'wedding', 'event'];
  const isUrgent = urgentWords.some((w) => lower.includes(w));

  if (issueType === 'Damaged Item' || (isUrgent && issueType !== 'Quality Inquiry')) {
    return {
      priority: 'High',
      aiSuggestion:
        'Escalate to Atelier QC immediately. Request 2 photo proofs via WhatsApp, dispatch a complimentary replacement pair/piece within 24 hours, and arrange reverse pickup at no charge.',
    };
  }
  if (issueType === 'Wrong Size') {
    return {
      priority: 'Medium',
      aiSuggestion:
        'Check live stock for adjacent PK/UK or clothing size. Issue a prepaid size-exchange pickup slip and hold replacement inventory for 48 hours.',
    };
  }
  if (issueType === 'Payment Issue') {
    return {
      priority: 'High',
      aiSuggestion:
        'Verify JazzCash/EasyPaisa TID or HBL IBAN reference against statement ledger. Confirm order status immediately once payment clears.',
    };
  }
  if (issueType === 'Delivery Delay') {
    return {
      priority: 'Medium',
      aiSuggestion:
        'Query courier hub dispatch log for the customer city. Provide updated ETA and waive delivery charges or issue a Rs. 500 care voucher on future purchases.',
    };
  }
  return {
    priority: 'Standard',
    aiSuggestion:
      'Acknowledge inquiry within 2 hours, provide craftsmanship/sizing guidance from catalog notes, and follow up to ensure complete satisfaction.',
  };
}

export function formatPKR(amount: number): string {
  return `Rs. ${amount.toLocaleString('en-PK')}`;
}

export function useStore() {
  const [products, setProducts] = useState<Product[]>(() =>
    readStorage(STORAGE_KEYS.products, INITIAL_PRODUCTS)
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage(STORAGE_KEYS.orders, INITIAL_ORDERS)
  );
  const [tickets, setTickets] = useState<ComplaintTicket[]>(() =>
    readStorage(STORAGE_KEYS.tickets, INITIAL_TICKETS)
  );
  const [settings, setSettings] = useState<StoreSettings>(() =>
    readStorage(STORAGE_KEYS.settings, INITIAL_SETTINGS)
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorage(STORAGE_KEYS.cart, [])
  );
  const [customerProfile, setCustomerProfile] = useState<CustomerProfile | null>(() =>
    readStorage(STORAGE_KEYS.customer, null)
  );
  const [audioMuted, setAudioMuted] = useState<boolean>(() =>
    readStorage(STORAGE_KEYS.muted, false)
  );

  useEffect(() => writeStorage(STORAGE_KEYS.products, products), [products]);
  useEffect(() => writeStorage(STORAGE_KEYS.orders, orders), [orders]);
  useEffect(() => writeStorage(STORAGE_KEYS.tickets, tickets), [tickets]);
  useEffect(() => writeStorage(STORAGE_KEYS.settings, settings), [settings]);
  useEffect(() => writeStorage(STORAGE_KEYS.cart, cart), [cart]);
  useEffect(() => writeStorage(STORAGE_KEYS.customer, customerProfile), [customerProfile]);
  useEffect(() => writeStorage(STORAGE_KEYS.muted, audioMuted), [audioMuted]);

  const addToCart = useCallback((productId: string, size: string, quantity = 1) => {
    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (item) => item.productId === productId && item.size === size
      );
      if (existingIdx >= 0) {
        const next = [...prev];
        next[existingIdx] = {
          ...next[existingIdx],
          quantity: next[existingIdx].quantity + quantity,
        };
        return next;
      }
      return [...prev, { productId, size, quantity }];
    });
  }, []);

  const updateCartQuantity = useCallback((productId: string, size: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.size === size
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((productId: string, size: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.size === size))
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const placeOrder = useCallback(
    (payload: {
      customerName: string;
      phone: string;
      city: string;
      address: string;
      paymentMethod: PaymentMethod;
      paymentRef?: string;
      notes?: string;
    }): Order | null => {
      if (cart.length === 0) return null;
      const items = cart
        .map((entry) => {
          const prod = products.find((p) => p.id === entry.productId);
          if (!prod) return null;
          return {
            productId: prod.id,
            title: prod.title,
            size: entry.size,
            quantity: entry.quantity,
            unitPrice: prod.price,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      if (items.length === 0) return null;

      const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
      const deliveryFee =
        subtotal >= settings.freeDeliveryThreshold ? 0 : settings.standardDeliveryFee;
      const total = subtotal + deliveryFee;

      const orderNumber = 1044 + orders.length;
      const newOrder: Order = {
        id: `AS-${orderNumber}`,
        createdAt: new Date().toISOString(),
        customerName: payload.customerName.trim(),
        phone: payload.phone.trim(),
        city: payload.city,
        address: payload.address.trim(),
        paymentMethod: payload.paymentMethod,
        paymentRef: payload.paymentRef?.trim() || undefined,
        items,
        subtotal,
        deliveryFee,
        total,
        status: 'Pending',
        notes: payload.notes?.trim() || undefined,
      };

      setOrders((prev) => [newOrder, ...prev]);

      // Deduct stock cleanly
      setProducts((prev) =>
        prev.map((p) => {
          const orderedQty = items
            .filter((i) => i.productId === p.id)
            .reduce((s, i) => s + i.quantity, 0);
          if (orderedQty === 0) return p;
          return { ...p, stock: Math.max(0, p.stock - orderedQty) };
        })
      );

      setCart([]);
      return newOrder;
    },
    [cart, orders.length, products, settings.freeDeliveryThreshold, settings.standardDeliveryFee]
  );

  const updateOrderStatus = useCallback((orderId: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
  }, []);

  const addProduct = useCallback((product: Omit<Product, 'id'>) => {
    const id = `PRD-${Math.floor(200 + Math.random() * 799)}`;
    const next: Product = { ...product, id };
    setProducts((prev) => [next, ...prev]);
    return next;
  }, []);

  const updateProduct = useCallback((productId: string, patch: Partial<Product>) => {
    setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, ...patch } : p)));
  }, []);

  const deleteProduct = useCallback((productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setCart((prev) => prev.filter((c) => c.productId !== productId));
  }, []);

  const submitTicket = useCallback(
    (payload: {
      orderId?: string;
      customerName: string;
      phone: string;
      issueType: ComplaintIssue;
      description: string;
    }): ComplaintTicket => {
      const { priority, aiSuggestion } = generateAiTriage(payload.issueType, payload.description);
      const id = `TKT-${2042 + tickets.length}`;
      const ticket: ComplaintTicket = {
        id,
        createdAt: new Date().toISOString(),
        orderId: payload.orderId?.trim() || undefined,
        customerName: payload.customerName.trim(),
        phone: payload.phone.trim(),
        issueType: payload.issueType,
        description: payload.description.trim(),
        priority,
        aiSuggestion,
        status: 'Open',
      };
      setTickets((prev) => [ticket, ...prev]);
      return ticket;
    },
    [tickets.length]
  );

  const updateTicketStatus = useCallback(
    (ticketId: string, status: 'Open' | 'Resolved', adminNote?: string) => {
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId
            ? { ...t, status, adminNote: adminNote !== undefined ? adminNote : t.adminNote }
            : t
        )
      );
    },
    []
  );

  const updateSettings = useCallback((patch: Partial<StoreSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetDemoData = useCallback(() => {
    setProducts(INITIAL_PRODUCTS);
    setOrders(INITIAL_ORDERS);
    setTickets(INITIAL_TICKETS);
    setSettings(INITIAL_SETTINGS);
    setCart([]);
  }, []);

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartSubtotal = cart.reduce((sum, entry) => {
    const p = products.find((prod) => prod.id === entry.productId);
    return sum + (p ? p.price * entry.quantity : 0);
  }, 0);
  const cartDeliveryFee =
    cartSubtotal === 0
      ? 0
      : cartSubtotal >= settings.freeDeliveryThreshold
      ? 0
      : settings.standardDeliveryFee;
  const cartTotal = cartSubtotal + cartDeliveryFee;

  return {
    products,
    orders,
    tickets,
    settings,
    cart,
    cartCount,
    cartSubtotal,
    cartDeliveryFee,
    cartTotal,
    customerProfile,
    setCustomerProfile,
    audioMuted,
    setAudioMuted,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    placeOrder,
    updateOrderStatus,
    addProduct,
    updateProduct,
    deleteProduct,
    submitTicket,
    updateTicketStatus,
    updateSettings,
    resetDemoData,
  };
}
