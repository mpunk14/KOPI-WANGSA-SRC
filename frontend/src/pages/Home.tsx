import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { apiPost } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Star, Gift, Headphones, ArrowUpRight, ChevronRight, Coffee, Clock3, Share2, MessageCircle, Ticket, Home as HomeIcon, ArrowLeftRight } from "lucide-react";

const logo = "https://customer-assets-lqy194kg.emergentagent.net/job_25d37ce8-09db-4354-a902-afc79f208079/artifacts/b460ced432aefb93_image.png";
type Tab = "home" | "loyalty" | "activity" | "help";

interface ActionResponse { id: string; status: string; message: string }

export default function Home() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("home");
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState("");
  const [orderOpen, setOrderOpen] = useState(false);
  const [shared, setShared] = useState(false);
  const [feedbackSent, setFeedbackSent] = useState(false);

  const submit = async (kind: "feedback" | "support") => {
    if (!message.trim()) { toast.error("Tulis pesan dulu ya"); return; }
    try {
      const result = await apiPost<ActionResponse>(`/${kind}`, { category: kind === "feedback" ? "review" : "order", message, rating: rating || null });
      toast.success(result.message);
      setMessage("");
      if (kind === "feedback") setFeedbackSent(true);
    } catch { toast.error("Belum berhasil terkirim, coba lagi ya"); }
  };

  const share = async () => {
    const link = window.location.href;
    try { await navigator.clipboard.writeText(link); } catch { /* clipboard permission can be unavailable */ }
    setShared(true);
    try { await apiPost<ActionResponse>("/referrals"); } catch { /* visual prototype still responds */ }
    toast.success("Tautan referral tersalin");
  };

  return <div className="app-shell">
    <header className="topbar">
      <div className="brand"><img src={logo} alt="Kopi Wangsa" /><span>KOPI<br /><b>WANGSA</b></span></div>
      <div className="customer-actions"><button className="change-role-button" data-testid="customer-change-role-button" onClick={() => { sessionStorage.removeItem("wangsa-role"); navigate("/login"); }}><ArrowLeftRight size={14} /> Ganti peran</button><button className="avatar" data-testid="profile-avatar" onClick={() => toast("Profil Nadia · Wangsa Regular")}>N</button></div>
    </header>
    <main>
      {tab === "home" && <HomePanel onLoyalty={() => setTab("loyalty")} onHelp={() => setTab("help")} onOrder={() => setOrderOpen(true)} />}
      {tab === "loyalty" && <LoyaltyPanel />}
      {tab === "activity" && <ActivityPanel onOrder={() => setOrderOpen(true)} />}
      {tab === "help" && <HelpPanel rating={rating} setRating={setRating} message={message} setMessage={setMessage} submit={submit} feedbackSent={feedbackSent} />}
    </main>
    {orderOpen && <OrderSummary onClose={() => setOrderOpen(false)} />}
    <nav className="bottom-nav" data-testid="bottom-navigation">
      <NavButton active={tab === "home"} icon={<HomeIcon size={19} />} label="Beranda" onClick={() => setTab("home")} test="nav-home" />
      <NavButton active={tab === "loyalty"} icon={<Gift size={19} />} label="Loyalty" onClick={() => setTab("loyalty")} test="nav-loyalty" />
      <NavButton active={tab === "activity"} icon={<Clock3 size={19} />} label="Aktivitas" onClick={() => setTab("activity")} test="nav-activity" />
      <NavButton active={tab === "help"} icon={<Headphones size={19} />} label="Bantuan" onClick={() => setTab("help")} test="nav-help" />
    </nav>
    {tab === "home" && <div className="referral-strip"><div><strong>Ajak teman, dapatkan 100 poin</strong><span>Temanmu dapat diskon Rp10.000</span></div><button data-testid="share-referral-button" onClick={share}><Share2 size={17} /> {shared ? "Tersalin" : "Bagikan"}</button></div>}
  </div>;
}

function NavButton({ active, icon, label, onClick, test }: { active: boolean; icon: React.ReactNode; label: string; onClick: () => void; test: string }) { return <button data-testid={test} className={active ? "nav-item active" : "nav-item"} onClick={onClick}>{icon}<span>{label}</span></button>; }

function HomePanel({ onLoyalty, onHelp, onOrder }: { onLoyalty: () => void; onHelp: () => void; onOrder: () => void }) { return <section className="content fade-in"><div className="eyebrow">SENANG MELIHATMU LAGI</div><h1>Halo, Nadia <span>✦</span></h1><p className="sub">Ada yang hangat untuk menemani harimu.</p><div className="points-card"><div><span className="small-label">POIN WANGSA</span><strong>860 <small>pts</small></strong><span className="level"><span className="dot" /> Wangsa Regular</span></div><div className="point-ring"><b>86%</b><span>menuju<br />reward</span></div></div><div className="section-head"><h2>Langkah berikutnya</h2><button onClick={onLoyalty}>Lihat semua <ArrowUpRight size={14} /></button></div><div className="reward-card"><div className="reward-icon"><Gift size={22} /></div><div><strong>Gratis 1 Es Kopi Susu</strong><span>140 poin lagi untuk ditukar</span><div className="progress"><i /></div></div><ChevronRight size={18} /></div><div className="quick-grid"><Quick icon={<Ticket />} label="Voucher aktif" value="1 voucher" /><Quick icon={<Coffee />} label="Pesan lagi" value="Kopi Susu Gula Aren" onClick={onOrder} /><Quick icon={<MessageCircle />} label="Beri feedback" value="Ceritakan pengalaman" onClick={onHelp} /></div><div className="section-head"><h2>Menu favoritmu</h2><button onClick={onOrder}>Lihat menu <ArrowUpRight size={14} /></button></div><div className="coffee-row"><div className="coffee-art">☕</div><div><strong>Es Kopi Susu Wangsa</strong><span>Terakhir dipesan · 2 hari lalu</span></div><button className="round-button" data-testid="repeat-order-button" onClick={onOrder}>+</button></div></section>; }
function Quick({ icon, label, value, onClick }: { icon: React.ReactNode; label: string; value: string; onClick?: () => void }) { return <button className="quick-card" onClick={onClick}><div className="quick-icon">{icon}</div><span>{label}</span><strong>{value}</strong></button>; }
function LoyaltyPanel() { return <section className="content fade-in"><div className="eyebrow">WANGSA LOYALTY</div><h1>Reward yang terasa dekat.</h1><p className="sub">Setiap teguk bawa kamu makin dekat ke hadiah berikutnya.</p><div className="level-card"><div><span className="small-label">LEVEL SAAT INI</span><h2>Wangsa Regular</h2><span>860 poin terkumpul</span></div><Gift size={30} /></div><h2 className="panel-title">Cara dapat poin</h2><div className="steps"><Step n="01" title="Pesan di Wangsa" text="1 poin untuk setiap Rp1.000" /><Step n="02" title="Ajak teman" text="Dapatkan 100 poin per referral" /><Step n="03" title="Kasih feedback" text="Bonus 25 poin setelah review" /></div><h2 className="panel-title">Tukar reward</h2><div className="redeem-card"><div className="reward-icon"><Ticket size={21} /></div><div><strong>Gratis 1 Es Kopi Susu</strong><span>1.000 poin · 140 poin lagi</span></div><Button data-testid="redeem-reward-button" onClick={() => toast.success("Reward akan tersedia saat poinmu cukup")}>Tukar</Button></div></section>; }
function Step({ n, title, text }: { n: string; title: string; text: string }) { return <div className="step"><b>{n}</b><div><strong>{title}</strong><span>{text}</span></div><ChevronRight size={16} /></div>; }
function ActivityPanel({ onOrder }: { onOrder: () => void }) { return <section className="content fade-in"><div className="eyebrow">AKTIVITAS KAMU</div><h1>Jejak rasa hari ini.</h1><p className="sub">Semua pesanan dan bonusmu, tersusun rapi.</p><div className="activity-summary"><strong>4</strong><span>aktivitas bulan ini</span><b>+285 pts</b></div><h2 className="panel-title">Riwayat terbaru</h2><div className="timeline"><Activity icon="☕" title="Pesanan Es Kopi Susu" date="12 Juni 2024 · Wangsa Kemang" points="+85 pts" /><Activity icon="★" title="Feedback diterima" date="10 Juni 2024" points="+25 pts" /><Activity icon="🎁" title="Voucher ulang tahun" date="08 Juni 2024" points="Reward" /></div><div className="repeat-banner"><div><span>SIAP UNTUK YANG KEDUA?</span><strong>Pesan favoritmu lagi.</strong></div><Button data-testid="activity-repeat-order" onClick={onOrder}>Pesan lagi</Button></div></section>; }
function Activity({ icon, title, date, points }: { icon: string; title: string; date: string; points: string }) { return <div className="activity"><div className="activity-icon">{icon}</div><div><strong>{title}</strong><span>{date}</span></div><b>{points}</b></div>; }
function HelpPanel({ rating, setRating, message, setMessage, submit, feedbackSent }: { rating: number; setRating: (v: number) => void; message: string; setMessage: (v: string) => void; submit: (k: "feedback" | "support") => void; feedbackSent: boolean }) { return <section className="content fade-in"><div className="eyebrow">KAMI DENGAR KAMU</div><h1>Bagaimana pengalamanmu?</h1><p className="sub">Cerita kecilmu membantu Wangsa jadi lebih baik.</p><div className="feedback-card"><span className="small-label">RATING PESANAN TERAKHIR</span><div className="stars">{[1,2,3,4,5].map(i => <button data-testid={`rating-${i}`} key={i} className={i <= rating ? "selected" : ""} onClick={() => setRating(i)}><Star size={27} fill="currentColor" /></button>)}</div><Textarea data-testid="feedback-textarea" value={message} onChange={e => setMessage(e.target.value)} placeholder="Tulis pengalamanmu di sini..." /><Button data-testid="send-feedback-button" className="full-button" onClick={() => submit("feedback")}>Kirim feedback</Button>{feedbackSent && <div className="feedback-success" data-testid="feedback-success-message"><strong>Feedback sudah diterima ✦</strong><span>Terima kasih sudah membantu Wangsa berkembang.</span></div>}</div><div className="support-card"><div className="support-icon"><Headphones size={20} /></div><div><strong>Butuh bantuan?</strong><span>Pesanan, voucher, atau hal lainnya.</span></div><Button data-testid="support-button" variant="outline" onClick={() => submit("support")}>Hubungi kami</Button></div></section>; }
function OrderSummary({ onClose }: { onClose: () => void }) { return <div className="modal-backdrop"><div className="order-modal fade-in"><button className="close" onClick={onClose}>×</button><div className="eyebrow">RINGKASAN PESANAN</div><h1>Hampir siap diseruput.</h1><div className="order-line"><div className="coffee-art small">☕</div><div><strong>Es Kopi Susu Wangsa</strong><span>Less ice · 1</span></div><b>Rp28.000</b></div><div className="order-line"><span>Subtotal</span><b>Rp28.000</b></div><div className="order-total"><span>Total</span><strong>Rp28.000</strong></div><div className="demo-note">Prototype berhenti di sini · pembayaran belum tersedia</div><Button data-testid="close-order-button" className="full-button" onClick={onClose}>Kembali jelajah</Button></div></div>; }