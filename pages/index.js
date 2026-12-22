import Head from "next/head";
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

  // Scroll Fade Animation (jalan setelah loading selesai)
  useEffect(() => {
    if (loading) return;

    const elements = document.querySelectorAll(".fadeScroll");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("showFade");
          }
        });
      },
      { threshold: 0.1 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [loading]);

  if (loading) {
    return (
      <>
        <Head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        </Head>
        <div className="loadingScreen homeLoading">
          <div className="loaderPremium"></div>
          <p>Loading Layar Timur Express...</p>
        </div>
        <style jsx global>{`
          .homeLoading {
            min-height: 100svh;
            min-height: 100vh;
            width: 100%;
            padding: 20px;
            box-sizing: border-box;
            text-align: center;
          }
        `}</style>
      </>
    );
  }

  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Head>

      <div
        className="heroPremium homeResponsive"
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
            <Link href="/" onClick={() => setMenuOpen(false)}>Home</Link>
            <Link href="/tentang" onClick={() => setMenuOpen(false)}>Tentang</Link>
            <Link href="/harga" onClick={() => setMenuOpen(false)}>Harga</Link>
            <Link href="/cara-order" onClick={() => setMenuOpen(false)}>Cara Order</Link>
            <Link href="/tracking" onClick={() => setMenuOpen(false)}>Tracking</Link>
            <Link href="/testimoni" onClick={() => setMenuOpen(false)}>Testimoni</Link>
            <a href="#kontak" onClick={() => setMenuOpen(false)}>Kontak</a>
          </div>

          <div
            className={`hamburgerPremium ${menuOpen ? "open" : ""}`}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle Menu"
          >
            <span></span>
            <span></span>
            <span></span>
          </div>
        </nav>

        {/* ================= HERO CARD ================= */}
        <div className={`heroCardPremium ${visible ? "show" : ""}`}>
          <img
            src="/logo.png"
            alt="Logo"
            className="heroLogo"
          />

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

          <Link href="/cara-order" className="heroCaraOrderLink">
            🛒 Cara Order Jastip
          </Link>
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
        <div className="waFloating">
          <div className="waBubble">Titipanmu, Urusanku</div>

          <a
            href="https://wa.me/6285977833502"
            target="_blank"
            rel="noopener noreferrer"
            className="waLink"
          >
            <img
              src="/chat-timo-natal.jpeg"
              alt="Chat Timo"
              className="waMascotImg"
            />
          </a>
        </div>

        {/* ================= FOOTER ================= */}
        <footer id="kontak" className="footerPremium">
          <h3>Layar Timur Express</h3>
          <p>
            Jl. Teluk Bitung No. 56 Perak Utara<br />
            Kec. Pabean Cantikan, Surabaya<br />
            Jawa Timur – 50612
          </p>
          <p>Email: layartimur37@gmail.com</p>
          <p>© {new Date().getFullYear()} All Rights Reserved</p>
        </footer>

        {/* ================= RESPONSIVE & ANIMATION STYLE ================= */}
        <style jsx global>{`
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

          .homeResponsive,
          .homeResponsive * {
            box-sizing: border-box;
          }

          .homeResponsive {
            width: 100%;
            min-height: 100svh;
            min-height: 100vh;
            overflow-x: hidden;
            display: flex;
            flex-direction: column;
            align-items: center;
          }

          .homeResponsive .navbarPremium {
            width: 100%;
            max-width: 100%;
            left: 0;
            right: 0;
            padding: 16px 28px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            z-index: 1000;
          }

          .homeResponsive .logoPremium {
            white-space: nowrap;
            flex-shrink: 0;
          }

          /* Hero Card fleksibel */
          .homeResponsive .heroCardPremium {
            width: min(92%, 560px);
            max-width: 100%;
            margin-top: 100px;
            margin-left: auto;
            margin-right: auto;
          }

          .homeResponsive .heroLogo {
            width: clamp(78px, 22vw, 115px);
            height: auto;
          }

          .homeResponsive .heroCardPremium h1 {
            font-size: clamp(1.45rem, 5vw, 2.3rem);
            line-height: 1.2;
          }

          .homeResponsive .heroCardPremium p {
            font-size: clamp(0.92rem, 3.4vw, 1.1rem);
          }

          .homeResponsive .heroButtonsPremium {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            gap: 12px;
            width: 100%;
          }

          .homeResponsive .heroCaraOrderLink {
            display: inline-block;
            margin-top: 14px;
            padding: 8px 18px;
            border-radius: 999px;
            background: rgba(255, 255, 255, 0.2);
            border: 1px solid rgba(255, 255, 255, 0.5);
            color: #ffffff;
            font-size: 13.5px;
            font-weight: 600;
            text-decoration: none;
            transition: background 0.2s ease, transform 0.2s ease;
          }

          .homeResponsive .heroCaraOrderLink:hover {
            background: rgba(255, 255, 255, 0.34);
            transform: translateY(-1px);
          }

          /* Marketplace terkunci rapi (tidak membesar) */
          .homeResponsive .marketplaceSection {
            width: 100%;
            padding: 20px 16px 36px;
          }

          .homeResponsive .marketplaceContainer {
            width: 100%;
            max-width: 620px;
            margin: 0 auto;
            display: flex;
            flex-wrap: nowrap;
            justify-content: center;
            align-items: center;
            gap: 24px;
          }

          .homeResponsive .marketplaceContainer a {
            width: 115px;
            height: 115px;
            flex: 0 0 115px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 20px;
            overflow: hidden;
          }

          .homeResponsive .marketplaceContainer img {
            width: 115px !important;
            height: 115px !important;
            max-width: 115px !important;
            max-height: 115px !important;
            object-fit: contain !important;
            display: block;
          }

          /* WhatsApp Floating Mascot */
          .homeResponsive .waFloating {
            position: fixed;
            bottom: 24px;
            right: 24px;
            z-index: 9999;
            display: flex;
            flex-direction: column;
            align-items: flex-end;
            gap: 8px;
          }

          .homeResponsive .waBubble {
            background: #ffffff;
            color: #0f172a;
            padding: 8px 16px;
            border-radius: 20px;
            font-size: 14px;
            font-weight: 600;
            box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
            animation: fadeInUp 0.6s ease;
            white-space: nowrap;
          }

          .homeResponsive .waLink {
            cursor: pointer;
            display: inline-block;
            line-height: 0;
          }

          .homeResponsive .waMascotImg {
            width: 120px;
            height: auto;
            transition: transform 0.3s ease;
            filter: drop-shadow(0 12px 25px rgba(0, 0, 0, 0.25));
          }

          .homeResponsive .waMascotImg:hover {
            transform: scale(1.05);
          }

          /* Footer */
          .homeResponsive .footerPremium {
            width: 100%;
            max-width: 100%;
            word-wrap: break-word;
            overflow-wrap: break-word;
          }

          /* ================= TABLET & HP (<= 768px) ================= */
          @media (max-width: 768px) {
            .homeResponsive .navbarPremium {
              top: 0;
              padding: 14px 18px;
            }

            .homeResponsive .logoPremium {
              font-size: clamp(1rem, 4.3vw, 1.2rem);
            }

            .homeResponsive .hamburgerPremium {
              display: flex;
              z-index: 1002;
            }

            .homeResponsive .navLinksPremium {
              position: absolute;
              top: 100%;
              left: 0;
              right: 0;
              width: 100%;
              flex-direction: column;
              align-items: center;
              gap: 16px;
              padding: 20px 16px;
              background: rgba(15, 23, 42, 0.96);
              backdrop-filter: blur(12px);
              -webkit-backdrop-filter: blur(12px);
              z-index: 1001;
            }

            .homeResponsive .navLinksPremium:not(.active) {
              display: none;
            }

            .homeResponsive .navLinksPremium.active {
              display: flex;
            }

            .homeResponsive .heroCardPremium {
              width: 92%;
              padding: 28px 20px;
              margin-top: 90px;
              margin-bottom: 16px;
            }

            .homeResponsive .marketplaceContainer {
              display: grid;
              grid-template-columns: repeat(2, 96px);
              justify-content: center;
              gap: 16px;
              max-width: 240px;
            }

            .homeResponsive .marketplaceContainer a {
              width: 96px;
              height: 96px;
            }

            .homeResponsive .marketplaceContainer img {
              width: 96px !important;
              height: 96px !important;
              max-width: 96px !important;
              max-height: 96px !important;
            }

            .homeResponsive .waFloating {
              bottom: 14px;
              right: 12px;
              gap: 6px;
            }

            .homeResponsive .waBubble {
              font-size: 11px;
              padding: 6px 12px;
            }

            .homeResponsive .waMascotImg {
              width: 74px;
            }

            .homeResponsive .footerPremium {
              padding: 28px 16px 115px;
              font-size: 13px;
              line-height: 1.6;
              text-align: center;
            }
          }

          /* ================= HP KECIL (<= 480px) ================= */
          @media (max-width: 480px) {
            .homeResponsive .heroCardPremium {
              padding: 24px 16px;
              margin-top: 84px;
            }

            .homeResponsive .heroButtonsPremium {
              flex-direction: column;
              align-items: stretch;
              gap: 10px;
            }

            .homeResponsive .heroButtonsPremium a {
              display: block;
              width: 100%;
            }

            .homeResponsive .heroButtonsPremium button {
              width: 100%;
              padding: 12px 16px;
              font-size: 15px;
            }

            .homeResponsive .marketplaceContainer {
              grid-template-columns: repeat(2, 84px);
              gap: 12px;
            }

            .homeResponsive .marketplaceContainer a {
              width: 84px;
              height: 84px;
            }

            .homeResponsive .marketplaceContainer img {
              width: 84px !important;
              height: 84px !important;
              max-width: 84px !important;
              max-height: 84px !important;
            }
          }
        `}</style>
      </div>
    </>
  );
}
