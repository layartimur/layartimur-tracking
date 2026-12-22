import Link from "next/link";

export default function Harga() {
  return (
    <div
      className="pageWrapper"
      style={{
        backgroundColor: "#0f172a",
        backgroundImage:
          "linear-gradient(rgba(15, 23, 42, 0.35), rgba(15, 23, 42, 0.35)), url('/latim-natal.jpeg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        minHeight: "100vh",
      }}
    >
      <div
        className="pageContainer"
        style={{
          backgroundColor: "rgba(255, 255, 255, 0.94)",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
          boxShadow: "0 20px 45px rgba(0, 0, 0, 0.28)",
        }}
      >
        <h1>Cek Harga Pengiriman</h1>
        <p className="subtitle">
          Berikut estimasi harga pengiriman per kilogram (Kg) dari Surabaya:
        </p>

        <div className="tableWrapper">
          <table>
            <thead>
              <tr>
                <th>Rute Pengiriman</th>
                <th>Harga / Kg</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Surabaya - Ende</td><td>Rp 8.000 / Kg</td></tr>
              <tr><td>Surabaya - Kupang</td><td>Rp 17.000 / Kg</td></tr>
              <tr><td>Surabaya - Soe/TTS</td><td>Rp 20.000 / Kg</td></tr>
              <tr><td>Surabaya - Waingapu</td><td>Rp 8.000 / Kg</td></tr>
              <tr><td>Surabaya - Tambolaka</td><td>Rp 15.000 / Kg</td></tr>
              <tr><td>Surabaya - Waikabubak</td><td>Rp 15.000 / Kg</td></tr>
              <tr><td>Surabaya - Kefa/TTU</td><td>Rp 25.000 / Kg</td></tr>
              <tr><td>Surabaya - Atambua</td><td>Rp 30.000 / Kg</td></tr>
              <tr><td>Surabaya - Malaka</td><td>Rp 35.000 / Kg</td></tr>
              <tr><td>Surabaya - Bajawa</td><td>Rp 25.000 / Kg</td></tr>
              <tr><td>Surabaya - Ruteng</td><td>Rp 30.000 / Kg</td></tr>
              <tr><td>Surabaya - Labuan Bajo</td><td>Rp 35.000 / Kg</td></tr>
              <tr><td>Surabaya - Mbay</td><td>Rp 30.000 / Kg</td></tr>
              <tr><td>Kupang - Soe</td><td>Rp 10.000 / Kg</td></tr>
              <tr><td>Kupang - Kefa</td><td>Rp 11.000 / Kg</td></tr>
              <tr><td>Kupang - Atambua</td><td>Rp 13.000 / Kg</td></tr>
              <tr><td>Kupang - Malaka</td><td>Rp 15.000 / Kg</td></tr>
            </tbody>
          </table>
        </div>

        <div className="warningBox">
          <h3>⚠ Ketentuan Khusus</h3>
          <p>
            Untuk pengiriman <b>barang elektronik</b>, perhitungan biaya dapat
            berbeda tergantung jenis barang, nilai barang, dan metode pengiriman.
          </p>
          <p style={{ marginTop: 10 }}>
            Untuk <b>pengiriman antar wilayah di NTT</b>, silakan hubungi admin.
          </p>

          <a
            href="https://wa.me/6285977833502"
            target="_blank"
            rel="noopener noreferrer"
            className="waButtonHarga"
          >
            Hubungi Admin via WhatsApp
          </a>
        </div>

        <Link href="/">
          <button className="backBtn">← Kembali ke Home</button>
        </Link>
      </div>
    </div>
  );
}
