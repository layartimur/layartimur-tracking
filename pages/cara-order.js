import Head from "next/head";
import { useState } from "react";
import Link from "next/link";

export default function CaraOrder() {
  const [copied, setCopied] = useState(false);

  const alamatGudang = `Jastip Layar Timur
Jalan Teluk Betung No 56
RT 008 / RW 007
Perak Utara
Kecamatan Pabean Cantikan
Surabaya - Jawa Timur`;

  const handleCopyAlamat = async () => {
    try {
      await navigator.clipboard.writeText(alamatGudang);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = alamatGudang;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <>
      <Head>
        <title>Cara Order - Layar Timur Express</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Head>

      <div
        className="caraOrderPage"
        style={{
          backgroundColor: "#0f172a",
          backgroundImage:
            "linear-gradient(rgba(15, 23, 42, 0.35), rgba(15, 23, 42, 0.35)), url('/latim-natal.jpeg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div className="caraOrderCard">
          <div className="caraOrderHeader">
            <img src="/logo.png" alt="Logo Layar Timur" className="caraOrderLogo" />
            <span className="caraOrderBadge">Cara Order Jastip &amp; Logistik</span>
            <h1>📦 Belanja Online Lebih Hemat?</h1>
            <p className="caraOrderSubTitleBig">Pakai Layar Timur Express!</p>
            <p className="caraOrderLead">
              Buat basodara yang suka belanja di <b>Shopee</b>, <b>TikTok Shop</b>, atau <b>Tokopedia</b> —
              kami dari <b>Jastip &amp; Logistik Layar Timur Express</b> punya solusi supaya ongkir lebih murah! 🔥
            </p>
          </div>

          <div className="caraOrderGrid">
            {/* Kolom Kiri: Langkah Order */}
            <div className="caraOrderSteps">
              <h2 className="caraOrderSectionTitle">Cara Order (Wajib Ikuti Ya)</h2>

              <div className="caraOrderStep">
                <div className="stepNumber">1</div>
                <div className="stepContent">
                  <p className="stepTitle">Saat checkout di aplikasi, gunakan alamat berikut:</p>

                  <div className="infoBox">
                    <div className="infoLabel">📍 Nama Penerima:</div>
                    <p className="infoText">
                      <b>(Nama kamu + Kota tujuan)</b><br />
                      <span className="infoHint">Contoh: Ardy Kupang / Ardy Ende / Ardy Waingapu</span>
                    </p>
                  </div>

                  <div className="infoBox">
                    <div className="addressHeader">
                      <span className="infoLabel">📍 Alamat Pengiriman:</span>
                      <button
                        type="button"
                        onClick={handleCopyAlamat}
                        className={`copyAlamatBtn ${copied ? "copied" : ""}`}
                      >
                        {copied ? "✓ Tersalin" : "Salin Alamat"}
                      </button>
                    </div>
                    <p className="addressText">
                      <b>Jastip Layar Timur</b><br />
                      Jalan Teluk Betung No 56<br />
                      RT 008 / RW 007<br />
                      Perak Utara<br />
                      Kecamatan Pabean Cantikan<br />
                      Surabaya - Jawa Timur
                    </p>
                  </div>
                </div>
              </div>

              <div className="caraOrderStep">
                <div className="stepNumber">2</div>
                <div className="stepContent">
                  <p className="stepTitle">No HP Penerima:</p>
                  <p className="stepDesc">
                    Isi <b>nomor admin (0859-7783-3502)</b> atau nomor kamu.
                  </p>
                </div>
              </div>

              <div className="caraOrderStep">
                <div className="stepNumber">3</div>
                <div className="stepContent">
                  <p className="stepTitle">Setelah barang sampai di Surabaya:</p>
                  <p className="stepDesc">
                    Barang di alamat kami akan langsung kami kirim ke kota tujuan kamu. 🚚
                  </p>
                </div>
              </div>

              <div className="caraOrderStep">
                <div className="stepNumber">4</div>
                <div className="stepContent">
                  <p className="stepTitle">Ongkir dari Surabaya ke kota tujuan:</p>
                  <p className="stepDesc">
                    💰 <b>Bayar per kilo (lebih hemat!)</b>
                  </p>
                </div>
              </div>
            </div>

            {/* Kolom Kanan: Keuntungan & Aksi */}
            <div className="caraOrderSidebar">
              <div className="keuntunganBox">
                <h3>✅ Keuntungan</h3>
                <ul>
                  <li>✔️ Ongkir lebih murah</li>
                  <li>✔️ Bisa kirim berbagai barang</li>
                  <li>✔️ Aman &amp; terpercaya</li>
                </ul>
              </div>

              <div className="caraOrderActions">
                <Link href="/harga">
                  <button type="button" className="caraOrderBtnSecondary">
                    💰 Cek Daftar Harga / Kg
                  </button>
                </Link>

                <a
                  href="https://wa.me/6285977833502?text=Halo%20Admin%20Layar%20Timur%20Express%2C%20saya%20mau%20tanya%20cara%20order%20jastip"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="caraOrderBtnWa"
                >
                  💬 Hubungi Admin via WhatsApp
                </a>

                <Link href="/">
                  <button type="button" className="caraOrderBtnBack">
                    ← Kembali ke Home
                  </button>
                </Link>
              </div>

              <p className="caraOrderThanks">
                Terima kasih 🙏<br />
                <span>#jastip #logistik #layartimur</span>
              </p>
            </div>
          </div>
        </div>

        <style jsx global>{`
          .caraOrderPage,
          .caraOrderPage * {
            box-sizing: border-box;
          }

          .caraOrderPage {
            min-height: 100svh;
            min-height: 100vh;
            width: 100%;
            padding: 36px 16px 48px;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow-x: hidden;
          }

          .caraOrderCard {
            width: 100%;
            max-width: 960px;
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            -webkit-backdrop-filter: blur(10px);
            border-radius: 22px;
            padding: 32px;
            color: #0f172a;
            box-shadow: 0 22px 50px rgba(0, 0, 0, 0.28);
            border: 1px solid rgba(255, 255, 255, 0.75);
          }

          .caraOrderHeader {
            text-align: center;
            margin-bottom: 28px;
          }

          .caraOrderLogo {
            width: 84px;
            height: auto;
            display: block;
            margin: 0 auto 12px;
          }

          .caraOrderBadge {
            display: inline-block;
            background: #1e3a8a;
            color: #ffffff;
            padding: 6px 16px;
            border-radius: 999px;
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 0.4px;
            text-transform: uppercase;
            margin-bottom: 10px;
          }

          .caraOrderHeader h1 {
            margin: 0 0 4px;
            font-size: clamp(1.35rem, 4.2vw, 1.95rem);
            color: #0f2957;
            line-height: 1.25;
          }

          .caraOrderSubTitleBig {
            margin: 0 0 10px;
            font-size: clamp(1.05rem, 3.2vw, 1.25rem);
            font-weight: 700;
            color: #1d4ed8;
          }

          .caraOrderLead {
            margin: 0 auto;
            max-width: 680px;
            font-size: 15px;
            line-height: 1.6;
            color: #334155;
          }

          .caraOrderGrid {
            display: grid;
            grid-template-columns: 1.55fr 1fr;
            gap: 24px;
            align-items: start;
          }

          .caraOrderSectionTitle {
            margin: 0 0 16px;
            display: inline-block;
            background: #0f2957;
            color: #ffffff;
            padding: 8px 18px;
            border-radius: 999px;
            font-size: 15px;
            font-weight: 700;
          }

          .caraOrderStep {
            display: flex;
            gap: 14px;
            align-items: flex-start;
            margin-bottom: 16px;
          }

          .stepNumber {
            flex-shrink: 0;
            width: 32px;
            height: 32px;
            border-radius: 50%;
            background: #facc15;
            color: #0f2957;
            font-weight: 800;
            font-size: 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 3px 8px rgba(250, 204, 21, 0.45);
          }

          .stepContent {
            flex: 1;
            min-width: 0;
          }

          .stepTitle {
            margin: 2px 0 6px;
            font-size: 15px;
            font-weight: 700;
            color: #0f172a;
          }

          .stepDesc {
            margin: 0;
            font-size: 14.5px;
            line-height: 1.55;
            color: #334155;
          }

          .infoBox {
            background: #f0f7ff;
            border: 1px solid #bfdbfe;
            border-left: 4px solid #1d4ed8;
            border-radius: 12px;
            padding: 12px 14px;
            margin-top: 8px;
          }

          .infoLabel {
            font-size: 13.5px;
            font-weight: 700;
            color: #1e3a8a;
          }

          .infoText {
            margin: 4px 0 0;
            font-size: 14px;
            line-height: 1.55;
            color: #0f172a;
          }

          .infoHint {
            font-size: 13px;
            color: #475569;
          }

          .addressHeader {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
          }

          .copyAlamatBtn {
            border: none;
            border-radius: 8px;
            padding: 6px 12px;
            background: #1d4ed8;
            color: #ffffff;
            font-size: 12px;
            font-weight: 600;
            cursor: pointer;
            transition: background 0.2s ease;
          }

          .copyAlamatBtn:hover {
            background: #1e40af;
          }

          .copyAlamatBtn.copied {
            background: #16a34a;
          }

          .addressText {
            margin: 8px 0 0;
            font-size: 14px;
            line-height: 1.6;
            color: #0f172a;
            overflow-wrap: break-word;
          }

          .caraOrderSidebar {
            display: flex;
            flex-direction: column;
            gap: 16px;
          }

          .keuntunganBox {
            background: #fef9c3;
            border: 1px solid #fde047;
            border-radius: 16px;
            padding: 20px;
          }

          .keuntunganBox h3 {
            margin: 0 0 12px;
            font-size: 17px;
            color: #0f2957;
          }

          .keuntunganBox ul {
            list-style: none;
            margin: 0;
            padding: 0;
            display: flex;
            flex-direction: column;
            gap: 10px;
            font-size: 14.5px;
            font-weight: 600;
            color: #1e293b;
          }

          .caraOrderActions {
            display: flex;
            flex-direction: column;
            gap: 10px;
          }

          .caraOrderActions a {
            text-decoration: none;
            display: block;
          }

          .caraOrderBtnSecondary,
          .caraOrderBtnWa,
          .caraOrderBtnBack {
            width: 100%;
            border: none;
            border-radius: 12px;
            padding: 12px 16px;
            font-size: 14.5px;
            font-weight: 700;
            cursor: pointer;
            text-align: center;
            display: block;
            transition: opacity 0.2s ease, transform 0.15s ease;
          }

          .caraOrderBtnSecondary {
            background: #1e3a8a;
            color: #ffffff;
          }

          .caraOrderBtnWa {
            background: #16a34a;
            color: #ffffff;
          }

          .caraOrderBtnBack {
            background: #e2e8f0;
            color: #0f172a;
          }

          .caraOrderBtnSecondary:hover,
          .caraOrderBtnWa:hover,
          .caraOrderBtnBack:hover {
            opacity: 0.92;
            transform: translateY(-1px);
          }

          .caraOrderThanks {
            margin: 4px 0 0;
            text-align: center;
            font-size: 14px;
            font-weight: 600;
            color: #334155;
            line-height: 1.6;
          }

          .caraOrderThanks span {
            color: #1e3a8a;
            font-weight: 700;
            font-size: 13px;
          }

          @media (max-width: 768px) {
            .caraOrderPage {
              padding: 20px 12px 36px;
            }

            .caraOrderCard {
              padding: 22px 16px;
              border-radius: 18px;
            }

            .caraOrderGrid {
              grid-template-columns: 1fr;
              gap: 20px;
            }

            .caraOrderSectionTitle {
              width: 100%;
              text-align: center;
              font-size: 14px;
            }

            .caraOrderStep {
              gap: 10px;
            }

            .stepNumber {
              width: 28px;
              height: 28px;
              font-size: 14px;
            }
          }
        `}</style>
      </div>
    </>
  );
}
