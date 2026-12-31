import {
  AlertTriangle,
  CheckCircle2,
  MessageSquare,
  Send,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CLOTHING_SIZE_CHART, SHOE_SIZE_CHART } from '../data/seed';
import { formatPKR } from '../store/useStore';
import type {
  ComplaintIssue,
  ComplaintTicket,
  Order,
  Product,
  StoreSettings,
} from '../types';

interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
}

interface ConciergeWidgetProps {
  orders: Order[];
  products: Product[];
  settings: StoreSettings;
  externalOpen?: boolean;
  externalTab?: 'chat' | 'complaint';
  onExternalReset?: () => void;
  onSubmitTicket: (payload: {
    orderId?: string;
    customerName: string;
    phone: string;
    issueType: ComplaintIssue;
    description: string;
  }) => ComplaintTicket;
}

const ISSUE_OPTIONS: ComplaintIssue[] = [
  'Wrong Size',
  'Delivery Delay',
  'Damaged Item',
  'Payment Issue',
  'Quality Inquiry',
  'Other',
];

export function ConciergeWidget({
  orders,
  products,
  settings,
  externalOpen,
  externalTab,
  onExternalReset,
  onSubmitTicket,
}: ConciergeWidgetProps) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'chat' | 'complaint'>('chat');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'Assalam-o-Alaikum. Welcome to the ALSYED 24/7 Concierge. Ask about PK/UK/EU sizing, delivery & payment options, or enter an Order ID (for example, AS-1042) for live tracking.',
    },
  ]);

  // Complaint form state
  const [orderId, setOrderId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [issueType, setIssueType] = useState<ComplaintIssue>('Wrong Size');
  const [description, setDescription] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState<ComplaintTicket | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (externalOpen) {
      setOpen(true);
      if (externalTab) setTab(externalTab);
      onExternalReset?.();
    }
  }, [externalOpen, externalTab, onExternalReset]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open, tab]);

  const buildReply = (raw: string): string => {
    const query = raw.trim();
    const upper = query.toUpperCase();
    const lower = query.toLowerCase();

    // Order ID lookup
    const orderMatch = upper.match(/AS-\d{3,6}/);
    if (orderMatch) {
      const found = orders.find((o) => o.id.toUpperCase() === orderMatch[0]);
      if (found) {
        const itemsSummary = found.items.map((i) => `${i.title} (Size ${i.size}) x${i.quantity}`).join(', ');
        return `Order ${found.id} — Status: ${found.status}. Customer: ${found.customerName} (${found.city}). Payment: ${found.paymentMethod}. Total: ${formatPKR(found.total)}. Items: ${itemsSummary}.`;
      }
      return `I could not locate Order ID ${orderMatch[0]} in this staging store. Try AS-1041, AS-1042, AS-1043, or place a new order at checkout.`;
    }

    if (lower.includes('size') || lower.includes('fit') || lower.includes('chart') || lower.includes('shoe')) {
      const sampleShoes = SHOE_SIZE_CHART.map((s) => `PK ${s.pkUk} = EU ${s.eu}`).join(' · ');
      const sampleClothes = CLOTHING_SIZE_CHART.map((c) => `${c.size}: Chest ${c.chest}`).join(' · ');
      return `Footwear Conversions: ${sampleShoes}. Clothing Measurements: ${sampleClothes}. If between sizes on loafers or Peshawari chappals, choose one size down for a snug leather break-in.`;
    }

    if (lower.includes('pay') || lower.includes('cod') || lower.includes('jazz') || lower.includes('easy') || lower.includes('bank') || lower.includes('iban')) {
      const active: string[] = [];
      if (settings.codEnabled) active.push('Cash on Delivery (COD)');
      if (settings.jazzCashEnabled)
        active.push(`JazzCash (${settings.jazzCashNumber}) / EasyPaisa (${settings.easyPaisaNumber})`);
      if (settings.bankTransferEnabled)
        active.push(`Bank Transfer (${settings.bankName}, IBAN: ${settings.bankIban})`);
      return active.length > 0
        ? `Currently accepted payment methods: ${active.join(' | ')}.`
        : 'All payment methods are temporarily paused in Admin Settings.';
    }

    if (lower.includes('deliver') || lower.includes('ship') || lower.includes('fee') || lower.includes('city')) {
      return `Nationwide delivery is free on orders above ${formatPKR(settings.freeDeliveryThreshold)}. Below that threshold, standard express courier is ${formatPKR(settings.standardDeliveryFee)}. Major cities (Lahore, Karachi, Islamabad, Bahawalnagar) typically receive parcels in 2–4 working days.`;
    }

    if (lower.includes('track') || lower.includes('order')) {
      const ids = orders.slice(0, 4).map((o) => o.id).join(', ');
      return `Please share your Order ID (such as ${ids}) and I will retrieve your live fulfillment status immediately.`;
    }

    if (lower.includes('exchange') || lower.includes('complaint') || lower.includes('damage') || lower.includes('return')) {
      return 'We offer 7-day complimentary size exchanges on unworn footwear and garments. Switch to the "Complaint / Exchange" tab above to log a ticket directly with our Admin Command Center.';
    }

    if (lower.includes('stock') || lower.includes('price') || lower.includes('available')) {
      const top = products.slice(0, 3).map((p) => `${p.title} (${formatPKR(p.price)}, ${p.stock} in stock)`).join(' · ');
      return `Featured catalog availability right now: ${top}. Open any product card to check sizes and reserve yours.`;
    }

    return `Thank you for reaching ALSYED COLLECTION. I can track an Order ID (try AS-1042), share PK/UK/EU sizing guides, explain live payment & COD details, or help you open a Complaint / Exchange ticket.`;
  };

  const sendMessage = (textOverride?: string) => {
    const content = (textOverride ?? input).trim();
    if (!content) return;
    const userMsg: ChatMessage = { id: `u-${Date.now()}`, sender: 'user', text: content };
    const replyMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      sender: 'assistant',
      text: buildReply(content),
    };
    setMessages((prev) => [...prev, userMsg, replyMsg]);
    if (!textOverride) setInput('');
  };

  const handleComplaintSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !description.trim()) return;
    const ticket = onSubmitTicket({
      orderId,
      customerName,
      phone,
      issueType,
      description,
    });
    setSubmittedTicket(ticket);
    setOrderId('');
    setDescription('');
  };

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col items-end">
      {open && (
        <div className="mb-3 w-[calc(100vw-2.5rem)] sm:w-[390px] max-h-[540px] h-[500px] bg-[#16161A] border border-[#D4AF37]/40 shadow-2xl flex flex-col overflow-hidden animate-fade-in-up">
          {/* Header */}
          <div className="px-4 py-3.5 bg-[#0B0B0C] border-b border-white/[0.08] flex items-center justify-between">
            <div>
              <h3 className="font-editorial text-xl text-[#F8F8F8] leading-none">
                ALSYED 24/7 Concierge
              </h3>
              <p className="mt-1 text-[11px] text-[#A1A1AA]">
                Order tracking · Sizing · Exchanges
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1.5 text-[#A1A1AA] hover:text-[#F8F8F8] cursor-pointer"
              aria-label="Minimize concierge"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Segmented Tab Switch */}
          <div className="grid grid-cols-2 border-b border-white/[0.08] bg-[#111115]">
            <button
              type="button"
              onClick={() => setTab('chat')}
              className={`py-2.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'chat'
                  ? 'text-[#E5C76B] border-b-2 border-[#D4AF37] bg-[#16161A]'
                  : 'text-[#A1A1AA] hover:text-[#F8F8F8]'
              }`}
            >
              Concierge & Track
            </button>
            <button
              type="button"
              onClick={() => setTab('complaint')}
              className={`py-2.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'complaint'
                  ? 'text-[#E5C76B] border-b-2 border-[#D4AF37] bg-[#16161A]'
                  : 'text-[#A1A1AA] hover:text-[#F8F8F8]'
              }`}
            >
              Complaint / Exchange
            </button>
          </div>

          {tab === 'chat' ? (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] px-3.5 py-2.5 text-xs leading-relaxed ${
                        m.sender === 'user'
                          ? 'bg-[#D4AF37] text-[#0B0B0C] font-medium'
                          : 'bg-[#0B0B0C] border border-white/[0.08] text-[#E4E4E7]'
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}
                <div ref={endRef} />
              </div>

              {/* Quick Suggestions */}
              <div className="px-3 py-2 border-t border-white/[0.06] flex gap-1.5 overflow-x-auto bg-[#121216]">
                {['Track AS-1042', 'Shoe Size Guide', 'Payment & COD', 'Free Delivery'].map(
                  (prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="text-[11px] px-2.5 py-1 bg-[#0B0B0C] border border-white/10 hover:border-[#D4AF37]/50 text-[#C4C4CC] hover:text-[#E5C76B] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                    >
                      {prompt}
                    </button>
                  )
                )}
              </div>

              {/* Input Row */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage();
                }}
                className="p-3 border-t border-white/[0.08] bg-[#0B0B0C] flex gap-2"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask sizing, COD, or Order ID (AS-1042)..."
                  className="flex-1 bg-[#16161A] border border-white/10 focus:border-[#D4AF37] px-3 py-2 text-xs text-[#F8F8F8] outline-none"
                />
                <button
                  type="submit"
                  className="px-3.5 bg-[#D4AF37] hover:bg-[#E5C76B] text-[#0B0B0C] transition-colors cursor-pointer flex items-center justify-center"
                  aria-label="Send message"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 overflow-y-auto p-4">
              {submittedTicket ? (
                <div className="py-6 text-center space-y-4 animate-fade-in-up">
                  <CheckCircle2 className="w-10 h-10 text-[#10B981] mx-auto" />
                  <div>
                    <p className="text-xs text-[#A1A1AA]">Ticket Logged & Routed to Admin</p>
                    <p className="mt-1 font-mono text-lg text-[#E5C76B] font-medium">
                      {submittedTicket.id}
                    </p>
                  </div>
                  <div className="p-3.5 bg-[#0B0B0C] border border-white/[0.08] text-left text-xs space-y-2">
                    <div className="flex items-center justify-between text-[#A1A1AA]">
                      <span>AI Triage Priority</span>
                      <span
                        className={`font-medium ${
                          submittedTicket.priority === 'High'
                            ? 'text-red-400'
                            : submittedTicket.priority === 'Medium'
                            ? 'text-[#E5C76B]'
                            : 'text-[#10B981]'
                        }`}
                      >
                        {submittedTicket.priority}
                      </span>
                    </div>
                    <p className="text-[#C4C4CC] leading-relaxed">
                      <span className="text-[#D4AF37] font-medium">Suggested Resolution: </span>
                      {submittedTicket.aiSuggestion}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSubmittedTicket(null)}
                    className="w-full py-2.5 border border-[#D4AF37]/40 text-[#E5C76B] text-xs hover:bg-[#D4AF37]/10 cursor-pointer"
                  >
                    Log Another Ticket
                  </button>
                </div>
              ) : (
                <form onSubmit={handleComplaintSubmit} className="space-y-3.5">
                  <p className="text-xs text-[#A1A1AA] leading-relaxed flex items-start gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5" />
                    AI triage assigns priority and routes your exchange or complaint directly to
                    the Admin Escalation Inbox.
                  </p>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] text-[#A1A1AA] mb-1">Your Name</label>
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Full name"
                        className="w-full bg-[#0B0B0C] border border-white/10 focus:border-[#D4AF37] px-2.5 py-2 text-xs text-[#F8F8F8] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#A1A1AA] mb-1">Phone</label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0300-..."
                        className="w-full bg-[#0B0B0C] border border-white/10 focus:border-[#D4AF37] px-2.5 py-2 text-xs font-mono text-[#F8F8F8] outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] text-[#A1A1AA] mb-1">Issue Type</label>
                      <select
                        value={issueType}
                        onChange={(e) => setIssueType(e.target.value as ComplaintIssue)}
                        className="w-full bg-[#0B0B0C] border border-white/10 focus:border-[#D4AF37] px-2.5 py-2 text-xs text-[#F8F8F8] outline-none"
                      >
                        {ISSUE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt} className="bg-[#16161A]">
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#A1A1AA] mb-1">
                        Order ID (Optional)
                      </label>
                      <input
                        type="text"
                        value={orderId}
                        onChange={(e) => setOrderId(e.target.value)}
                        placeholder="AS-1042"
                        className="w-full bg-[#0B0B0C] border border-white/10 focus:border-[#D4AF37] px-2.5 py-2 text-xs font-mono text-[#F8F8F8] outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-[#A1A1AA] mb-1">Details</label>
                    <textarea
                      required
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe the size needed, delivery delay, or item issue..."
                      className="w-full bg-[#0B0B0C] border border-white/10 focus:border-[#D4AF37] px-2.5 py-2 text-xs text-[#F8F8F8] outline-none resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-[#D4AF37] hover:bg-[#E5C76B] text-[#0B0B0C] py-2.5 text-xs font-semibold tracking-wide transition-colors cursor-pointer"
                  >
                    Submit & Route to Admin
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      )}

      {/* Floating Concierge Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2.5 bg-[#16161A] hover:bg-[#1E1E24] border border-[#D4AF37]/60 text-[#F8F8F8] px-4 py-3 shadow-xl transition-all duration-200 cursor-pointer"
        aria-label="Open 24/7 AI Concierge"
      >
        <MessageSquare className="w-4 h-4 text-[#D4AF37]" />
        <span className="text-xs font-medium tracking-wide whitespace-nowrap">
          {open ? 'Close Concierge' : '24/7 Concierge'}
        </span>
      </button>
    </div>
  );
}
