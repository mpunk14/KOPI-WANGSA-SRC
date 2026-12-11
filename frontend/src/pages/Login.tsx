import { useNavigate } from "react-router-dom";
import { ArrowRight, Coffee, ShieldCheck, Sparkles, Users } from "lucide-react";

const logo = "https://customer-assets-lqy194kg.emergentagent.net/job_25d37ce8-09db-435a-902-afc79f208079/artifacts/b460ced432aefb93_image.png";

export default function Login() {
  const navigate = useNavigate();

  const chooseRole = (role: "customer" | "crew") => {
    sessionStorage.setItem("wangsa-role", role);
    navigate(role === "customer" ? "/customer" : "/crew");
  };

  return (
    <div className="login-page">
      <div className="login-art">
        <div className="login-brand"><img src={logo} alt="Logo Kopi Wangsa" /><span>KOPI <b>WANGSA</b></span></div>
        <div className="art-copy"><span className="eyebrow light">SELAMAT DATANG DI WANGSA</span><h1>Rasa yang menyatukan.</h1><p>Masuk untuk menikmati pengalaman Kopi Wangsa yang lebih personal.</p></div>
        <div className="coffee-stamp"><Coffee size={24} /><span>EST. 2024<br /><b>JAKARTA</b></span></div>
      </div>
      <main className="login-panel">
        <div className="login-heading"><span className="eyebrow">PILIH AKSES</span><h2>Masuk ke Wangsa</h2><p>Pilih peranmu untuk melanjutkan.</p></div>
        <div className="role-list">
          <button className="role-card" data-testid="login-customer-button" onClick={() => chooseRole("customer")}>
            <div className="role-icon customer-icon"><Users size={22} /></div><div><strong>Customer</strong><span>Lihat loyalty, voucher, order & feedback</span></div><ArrowRight size={19} />
          </button>
          <button className="role-card" data-testid="login-crew-button" onClick={() => chooseRole("crew")}>
            <div className="role-icon crew-icon"><ShieldCheck size={22} /></div><div><strong>Kru Kopi Wangsa</strong><span>Kelola layanan dan pengalaman pelanggan</span></div><ArrowRight size={19} />
          </button>
        </div>
        <div className="login-note"><Sparkles size={15} /><span>Prototype interaktif · pilih peran untuk mencoba</span></div>
        <p className="login-footer">Kopi Wangsa · Teman di setiap tegukan</p>
      </main>
    </div>
  );
}