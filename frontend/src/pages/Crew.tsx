import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, ArrowLeft, Check, ChevronDown, Clock3, LogOut, PackageCheck, RefreshCw, ScanLine } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiGet, apiPatch, apiPost } from "@/lib/api";

interface Order { id: string; customer: string; items: string; status: string; eta_minutes: number; sla_minutes: number; elapsed_minutes: number; is_overdue: boolean; priority: string; total: string }
interface MenuItem { id: string; name: string; category: string; stock: number; eta_minutes: number; available: boolean }
interface OrderPayload { updated_at: string; orders: Order[] }
interface MenuPayload { updated_at: string; items: MenuItem[] }
interface PosSync { status: string; source: string; synced_at: string; orders: number; menu_items: number; message: string }
const statuses = ["Menunggu", "Diproses", "Siap diambil", "Selesai"];

export default function Crew() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [lastUpdated, setLastUpdated] = useState("");
  const [posSynced, setPosSynced] = useState("");
  const [alerts, setAlerts] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const previousOrderIds = useRef<Set<string> | null>(null);
  const previousLowStock = useRef<Set<string> | null>(null);

  const loadQueue = async () => {
    try {
      const [orderData, menuData] = await Promise.all([apiGet<OrderPayload>("/crew/orders"), apiGet<MenuPayload>("/crew/menu")]);
      const incoming = previousOrderIds.current ? orderData.orders.filter((order) => !previousOrderIds.current?.has(order.id)) : [];
      const lowStock = menuData.items.filter((item) => item.stock <= 5);
      const newlyLow = previousLowStock.current ? lowStock.filter((item) => !previousLowStock.current?.has(item.id)) : [];
      if (incoming.length) toast.info(`Pesanan baru masuk: ${incoming[0].id}`);
      if (newlyLow.length) toast.warning(`Stok menipis: ${newlyLow[0].name}`);
      previousOrderIds.current = new Set(orderData.orders.map((order) => order.id));
      previousLowStock.current = new Set(lowStock.map((item) => item.id));
      setAlerts([...incoming.map((order) => `Pesanan baru ${order.id}`), ...newlyLow.map((item) => `Stok menipis: ${item.name}`)]);
      setOrders(orderData.orders);
      setMenu(menuData.items);
      setLastUpdated(orderData.updated_at);
    } catch { toast.error("Data kru belum bisa dimuat"); } finally { setLoading(false); }
  };

  useEffect(() => {
    void loadQueue();
    const timer = window.setInterval(() => void loadQueue(), 15000);
    return () => window.clearInterval(timer);
  }, []);

  const updateOrder = async (order: Order, status: string) => {
    try {
      const updated = await apiPatch<Order>(`/crew/orders/${order.id}`, { status });
      setOrders((current) => current.map((item) => item.id === updated.id ? updated : item));
      toast.success(`${order.id} dipindahkan ke ${status.toLowerCase()}`);
    } catch { toast.error("Status pesanan belum berubah"); }
  };

  const updateStock = async (item: MenuItem, stock: number) => {
    try {
      const updated = await apiPatch<MenuItem>(`/crew/menu/${item.id}`, { stock });
      setMenu((current) => current.map((menuItem) => menuItem.id === updated.id ? updated : menuItem));
      if (updated.stock <= 5) setAlerts((current) => [...new Set([...current, `Stok menipis: ${updated.name}`])]);
      toast.success(`Stok ${item.name} diperbarui`);
    } catch { toast.error("Stok belum berubah"); }
  };

  const syncPos = async () => {
    try {
      const result = await apiPost<PosSync>("/crew/pos/sync");
      setPosSynced(result.synced_at);
      await loadQueue();
      toast.success(result.message);
    } catch { toast.error("Sinkronisasi POS belum berhasil"); }
  };

  const logout = () => { sessionStorage.removeItem("wangsa-role"); navigate("/login"); };
  const activeOrders = orders.filter((order) => order.status !== "Selesai").length;
  const lowStockItems = menu.filter((item) => item.stock <= 5);

  return <div className="crew-page"><header className="crew-top"><button data-testid="crew-back-button" onClick={() => navigate("/login")}><ArrowLeft size={18} /> Ganti peran</button><div className="crew-logo"><span>KOPI</span><b>WANGSA</b></div><button data-testid="crew-logout-button" onClick={logout}><LogOut size={17} /></button></header><main className="crew-main"><div className="crew-heading-row"><div><span className="eyebrow">RUANG KRU WANGSA</span><h1>Antrean hari ini.</h1><p className="sub">Pantau pesanan, SLA, dan kesiapan menu dari satu tempat.</p></div><div className="crew-actions"><Button data-testid="crew-refresh-button" variant="outline" onClick={() => void loadQueue()}><RefreshCw size={15} /> Refresh</Button><Button data-testid="crew-pos-sync-button" onClick={() => void syncPos()}><ScanLine size={15} /> Sinkronkan POS</Button></div></div>{(alerts.length > 0 || lowStockItems.length > 0) && <div className="crew-alerts" data-testid="crew-alert-banner"><AlertTriangle size={17} /><div>{alerts.map((alert) => <span key={alert}>{alert}</span>)}{lowStockItems.length > 0 && <span>{lowStockItems.length} menu perlu perhatian stok</span>}</div></div>}<div className="crew-sync-meta">{posSynced ? `POS terakhir disinkronkan ${new Date(posSynced).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}` : "POS belum disinkronkan hari ini"}</div><div className="crew-stats"><div><strong>{activeOrders.toString().padStart(2, "0")}</strong><span>pesanan aktif</span></div><div><strong>{orders.filter((order) => order.is_overdue).length.toString().padStart(2, "0")}</strong><span>melewati SLA</span></div><div><strong>{menu.filter((item) => item.available).length}/{menu.length}</strong><span>menu tersedia</span></div></div><section className="queue-section"><div className="section-title-row"><div><h2 className="crew-title">Pesanan customer</h2><span className="live-caption"><i /> Live · update otomatis tiap 15 detik</span></div><span className="last-updated">{lastUpdated ? `Terakhir ${new Date(lastUpdated).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}` : "Memuat..."}</span></div><div className="order-list">{loading ? <div className="empty-queue">Memuat antrean...</div> : orders.map((order) => <OrderRow key={order.id} order={order} onUpdate={updateOrder} />)}</div></section><section className="queue-section menu-section"><div className="section-title-row"><div><h2 className="crew-title">Menu & ketersediaan</h2><span className="live-caption"><i /> Stok dan estimasi waktu terbaru</span></div><PackageCheck size={19} className="section-icon" /></div><div className="menu-list">{menu.map((item) => <MenuRow key={item.id} item={item} onUpdate={updateStock} />)}</div></section></main></div>;
}

function OrderRow({ order, onUpdate }: { order: Order; onUpdate: (order: Order, status: string) => void }) {
  const nextStatus = statuses[Math.min(statuses.indexOf(order.status) + 1, statuses.length - 1)];
  const overdueBy = Math.max(0, order.elapsed_minutes - order.sla_minutes);
  return <div className={`order-row ${order.is_overdue ? "priority-order" : ""}`} data-testid={`order-row-${order.id}`}><div className="order-main"><div className="order-number"><strong>{order.id}</strong><span className={`status-pill ${order.status === "Siap diambil" ? "ready" : order.status === "Selesai" ? "done" : ""}`}>{order.status}</span>{order.is_overdue && <span className="priority-pill">Prioritas</span>}</div><strong>{order.customer}</strong><span>{order.items} · {order.total}</span></div><div className="order-timing"><div><Clock3 size={14} /><strong>{order.eta_minutes === 0 ? "Sekarang" : `${order.eta_minutes} menit`}</strong><span>estimasi</span></div><div className={order.is_overdue ? "sla overdue" : "sla"}><span>{order.is_overdue ? `Terlambat ${overdueBy} mnt` : "Sisa SLA"}</span><strong>{order.is_overdue ? "Perlu segera" : `${Math.max(0, order.sla_minutes - order.elapsed_minutes)} mnt`}</strong></div></div>{order.status !== "Selesai" && <button className="advance-button" data-testid={`advance-order-${order.id}`} onClick={() => onUpdate(order, nextStatus)}>{nextStatus === "Siap diambil" ? <Check size={15} /> : <ChevronDown size={15} />} {nextStatus}</button>}</div>;
}

function MenuRow({ item, onUpdate }: { item: MenuItem; onUpdate: (item: MenuItem, stock: number) => void }) { return <div className="menu-row" data-testid={`menu-row-${item.id}`}><div className="menu-status"><span className={item.available ? "stock-dot" : "stock-dot off"} /><div><strong>{item.name}</strong><span>{item.category} · {item.eta_minutes ? `${item.eta_minutes} menit estimasi` : "Tidak tersedia"}</span></div></div><div className="stock-control"><span className={item.stock <= 5 ? "stock-count low" : "stock-count"}>{item.stock} stok</span><button data-testid={`decrease-stock-${item.id}`} onClick={() => onUpdate(item, Math.max(0, item.stock - 1))}>−</button><button data-testid={`increase-stock-${item.id}`} onClick={() => onUpdate(item, item.stock + 1)}>+</button></div></div>; }