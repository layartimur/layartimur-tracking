import { useEffect, useState } from "react";
import Link from "next/link";

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [visible, setVisible] = useState(false);

  // Loading Animation
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
      setVisible(true);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  // Navbar Scroll Effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Scroll Fade Animation
  useEffect(() => {
    const elements = document.querySelectorAll(".fadeScroll");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("showFade");
          }
        });
      },
      { threshold: 0.2 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  if (loading) {
    return (
      <div className="loadingScreen">
        <div className="loaderPremium"></div>
        <p>Loading Layar Timur Express...</p>
      </div>
    );
  }

  return (
    <div
      className="heroPremium"
      style={{
        backgroundImage: "url('/latim-natal.jpeg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >

      {/* ================= NAVBAR ================= */}
      <nav className={`navbarPremium ${scrolled ? "scrolled" : ""}`}>
        <div className="logoPremium">Layar Timur Express</div>

        <div className={`navLinksPremium ${menuOpen ? "active" : ""}`}>
          <Link href="/" onClick={()=>setMenuOpen(false)}>Home</Link>
          <Link href="/tentang" onClick={()=>setMenuOpen(false)}>Tentang</Link>
          <Link href="/harga" onClick={()=>setMenuOpen(false)}>Harga</Link>
          <Link href="/tracking" onClick={()=>setMenuOpen(false)}>Tracking</Link>
          <Link href="/testimoni" onClick={()=>setMenuOpen(false)}>Testimoni</Link>
          <a href="#kontak" onClick={()=>setMenuOpen(false)}>Kontak</a>
        </div>

        <div 
          className={`hamburgerPremium ${menuOpen ? "open" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span></span>
          <span></span>
          <span></span>
        </div>
      </nav>

      {/* ================= HERO CARD ================= */}
      <div className={`heroCardPremium ${visible ? "show" : ""}`}>
        <img src="/logo.png" width="120" alt="Logo" />

        <h1>Layar Timur Express</h1>
        <p>Mengantar Kepercayaan</p>

        <div className="heroButtonsPremium">
          <Link href="/tracking">
            <button className="btnPrimaryPremium">
              📦 Tracking Resi
            </button>
          </Link>

          <Link href="/harga">
            <button className="btnSecondaryPremium">
              💰 Cek Harga
            </button>
          </Link>
        </div>
      </div>

      {/* ================= MARKETPLACE ================= */}
      <div className="marketplaceSection fadeScroll">
        <div className="marketplaceContainer">

          <a href="#" target="_blank" rel="noopener noreferrer">
            <img src="/tiktok.png" alt="TikTok Shop" />
          </a>

          <a href="#" target="_blank" rel="noopener noreferrer">
            <img src="/shopee.png" alt="Shopee" />
          </a>

          <a href="#" target="_blank" rel="noopener noreferrer">
            <img src="/lazada.png" alt="Lazada" />
          </a>

          <a href="#" target="_blank" rel="noopener noreferrer">
            <img src="/tokopedia.png" alt="Tokopedia" />
          </a>

        </div>
      </div>

      {/* ================= WHATSAPP + BUBBLE ================= */}
      <div
        style={{
          position: "fixed",
          bottom: 25,
          right: 25,
          zIndex: 9999,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: 10
        }}
      >
        {/* Bubble Text */}
        <div
          style={{
            background: "white",
            color: "#0f172a",
            padding: "8px 16px",
            borderRadius: 20,
            fontSize: 14,
            fontWeight: 600,
            boxShadow: "0 8px 20px rgba(0,0,0,0.15)",
            animation: "fadeInUp 0.6s ease"
          }}
        >
          Titipanmu, Urusanku
        </div>

        {/* Chat Mascot */}
        <a
          href="https://wa.me/6285977833502"
          target="_blank"
          rel="noopener noreferrer"
          style={{ cursor: "pointer" }}
        >
          <img
            src="/chat-timo-natal.jpeg"
            alt="Chat Timo"
            style={{
              width: 120,
              height: "auto",
              transition: "0.3s",
              filter: "drop-shadow(0 12px 25px rgba(0,0,0,0.25))"
            }}
            onMouseOver={(e) =>
              (e.currentTarget.style.transform = "scale(1.05)")
            }
            onMouseOut={(e) =>
              (e.currentTarget.style.transform = "scale(1)")
            }
          />
        </a>
      </div>

      {/* ================= FOOTER ================= */}
      <footer id="kontak" className="footerPremium">
        <h3>Layar Timur Express</h3>
        <p>
          Jl. Teluk Bitung No. 56 Perak Utara<br/>
          Kec. Pabean Cantikan, Surabaya<br/>
          Jawa Timur – 50612
        </p>
        <p>Email: layartimur37@gmail.com</p>
        <p>© {new Date().getFullYear()} All Rights Reserved</p>
      </footer>

      {/* ================= ANIMATION STYLE ================= */}
      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>

    </div>
  );
}
