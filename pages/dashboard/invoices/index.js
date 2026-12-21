import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import * as XLSX from "xlsx";

let jsPDF;

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const roundRupiah = (angka) => Math.round(Number(angka) || 0);

export default function Invoices() {
  const [data, setData] = useState([]);
  const [loadingId, setLoadingId] = useState(null);
  const [emailLoading, setEmailLoading] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const { data } = await supabase
      .from("invoices")
      .select(`
        *,
        shipments(
          id,
          tracking_number,
          customer_name,
          phone,
          address,
          sj_number,
          weight,
          recipient_name
        )
      `)
      .order("created_at", { ascending: false });

    setData(data || []);
  };

  const markAsPaid = async (id) => {
    setLoadingId(id);

    await supabase
      .from("invoices")
      .update({
        status: "Paid",
        paid_at: new Date()
      })
      .eq("id", id);

    loadData();
    setLoadingId(null);
  };

  // =========================
  // 🔥 KIRIM EMAIL INVOICE
  // =========================
  const kirimInvoice = async (shipmentId) => {
    try {
      setEmailLoading(shipmentId);

      const res = await fetch("/api/send-invoice", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          shipment_id: shipmentId
        })
      });

      const data = await res.json();

      if (data.success) {
        alert("Invoice berhasil dikirim ke email");
      } else {
        alert("Gagal kirim email");
      }

      setEmailLoading(null);
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan saat kirim email");
      setEmailLoading(null);
    }
  };

  const formatRupiah = (angka) => {
    const number = roundRupiah(angka);
    return (
      "Rp " +
      number.toLocaleString("id-ID", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      })
    );
  };

  const formatDateShort = (dateString) => {
    if (!dateString) return "-";
    const d = new Date(dateString);
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = String(d.getFullYear()).slice(-2);
    return `${day}/${month}/${year}`;
  };

  const exportToExcel = () => {
    if (!data || data.length === 0) {
      alert("Tidak ada data untuk diexport");
      return;
    }

    const exportData = data.map((item) => ({
      Tracking: item.shipments?.tracking_number || "-",
      Customer: item.shipments?.customer_name || "-",
      "Total Tagihan": roundRupiah(item.total),
      Status: item.status || "-",
      "Tanggal Invoice": item.invoice_date
        ? new Date(item.invoice_date).toLocaleDateString("id-ID")
        : "-"
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Invoices");

    XLSX.writeFile(workbook, "Laporan_Invoice.xlsx");
  };

  const generateInvoicePDF = async (invoice) => {
    try {
      if (!jsPDF) {
        const module = await import("jspdf");
        jsPDF = module.default;
      }

      if (!invoice) return;

      const shipment = invoice.shipments || {};
      const berat = Number(shipment.weight) || 0;

      let invoiceNumber = invoice.invoice_number;

      if (!invoiceNumber) {
        const { data, error } = await supabase.rpc("generate_invoice_number");

        if (!error && data) {
          await supabase
            .from("invoices")
            .update({ invoice_number: data })
            .eq("id", invoice.id);

          invoiceNumber = data;
        }
      }

      const safeInvoiceNumber =
        typeof invoiceNumber === "string" && invoiceNumber.length > 0
          ? invoiceNumber
          : "INVOICE";

      const { data: items } = await supabase
        .from("shipment_items")
        .select("*")
        .eq("shipment_id", shipment.id);

      const doc = new jsPDF("p", "mm", "a4");
      const margin = 15;
      const pageWidth = 210;

      try {
        const logoBase64 = await fetch("/logosj.png")
          .then((res) => res.blob())
          .then(
            (blob) =>
              new Promise((resolve) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result);
                reader.readAsDataURL(blob);
              })
          );

        doc.addImage(logoBase64, "PNG", margin, 15, 30, 30);
      } catch {}

      doc.setFont("helvetica", "bold");
      doc.setFontSize(16);
      doc.text("LAYAR TIMUR", 50, 20);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text("Jl. Teluk Bitung No. 56 Perak Utara,", 50, 26);
      doc.text("Kec. Pabean Cantikan,", 50, 31);
      doc.text("Surabaya, Jawa Timur – 50612", 50, 36);
      doc.text("Email : layartimur37@gmail.com", 50, 41);
      doc.text("No. Telp : 0859 7783 3502", 50, 46);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.text("INVOICE", pageWidth - margin, 20, { align: "right" });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);

      let rightY = 30;

      doc.text(
        `Tanggal Invoice : ${formatDateShort(invoice.invoice_date)}`,
        pageWidth - margin,
        rightY,
        { align: "right" }
      );

      rightY += 8;

      doc.text(
        `Invoice SJ      : ${shipment.sj_number || "-"}`,
        pageWidth - margin,
        rightY,
        { align: "right" }
      );

      doc.line(margin, 55, pageWidth - margin, 55);

      doc.setFont("helvetica", "bold");
      doc.text("Ditagihkan Kepada:", margin, 65);

      doc.setFont("helvetica", "normal");
      doc.text(shipment.customer_name || "-", margin, 72);
      const addressText = `Alamat : ${shipment.address || "-"}`;
      const addressLines = doc.splitTextToSize(addressText, pageWidth - margin * 2);
      doc.text(addressLines, margin, 78);
      const nextY = 78 + addressLines.length * 5;
      doc.text(`Telp : ${shipment.phone || "-"}`, margin, nextY);

      let y = Math.max(95, nextY + 11);
      let grandTotal = 0;
      let insuranceTotal = 0;

      doc.setFillColor(230, 230, 230);
      doc.rect(margin, y, pageWidth - margin * 2, 10, "F");

      doc.setFont("helvetica", "bold");
      doc.text("Deskripsi", margin + 5, y + 7);
      doc.text("Berat (kg)", margin + 75, y + 7);
      doc.text("Harga /kg", margin + 100, y + 7);
      doc.text("Subtotal", margin + 150, y + 7);

      y += 10;
      doc.setFont("helvetica", "normal");

      (items || []).forEach((item) => {
        const hargaPerKg = roundRupiah(item.price);
        const subtotal = roundRupiah(berat * hargaPerKg);
        const nominal = Number(item.item_value || item.nominal) || 0;
        const ins = item.insurance ? nominal * 0.002 : 0;

        grandTotal += subtotal + ins;
        insuranceTotal += ins;

        const itemName = item.name || "-";
        const descText = shipment.recipient_name
          ? `${itemName} ${shipment.recipient_name}`
          : itemName;

        doc.rect(margin, y, pageWidth - margin * 2, 10);

        doc.text(descText, margin + 5, y + 7);
        doc.text(String(berat), margin + 80, y + 7);
        doc.text(formatRupiah(hargaPerKg), margin + 100, y + 7);
        doc.text(formatRupiah(subtotal), pageWidth - margin, y + 7, {
          align: "right"
        });

        y += 10;
      });

      y += 10;

      // PPh 2.5% untuk PT Oase (sudah termasuk dalam tagihan, tidak ditampilkan terpisah)
      const isPTOase = (shipment.customer_name || "")
        .toLowerCase()
        .includes("oase");
      if (isPTOase) {
        grandTotal = grandTotal * 1.025;
      }

      grandTotal = roundRupiah(grandTotal);
      insuranceTotal = roundRupiah(insuranceTotal);

      doc.setFont("helvetica", "bold");
      doc.text(
        `Total Asuransi : ${formatRupiah(insuranceTotal)}`,
        pageWidth - margin,
        y,
        { align: "right" }
      );

      y += 7;

      doc.text(
        `GRAND TOTAL : ${formatRupiah(grandTotal)}`,
        pageWidth - margin,
        y,
        { align: "right" }
      );

      const sjClean = (shipment.sj_number || "SJ")
        .replace(/\//g, "")
        .replace(/\s/g, "");

      const fileName = `INVOICE-${sjClean}.pdf`;

      doc.save(fileName);
    } catch (err) {
      console.error("INVOICE PDF ERROR:", err);
      alert("Terjadi kesalahan saat membuat invoice");
    }
  };

  return (
    <div className="adminWrapper">
      <div className="adminContainer">
        <h1>Invoices</h1>

        <button
          onClick={exportToExcel}
          style={{
            marginBottom: "15px",
            padding: "8px 15px",
            backgroundColor: "#28a745",
            color: "white",
            border: "none",
            cursor: "pointer"
          }}
        >
          Export Excel
        </button>

        <table>
          <thead>
            <tr>
              <th>Tracking</th>
              <th>Customer</th>
              <th>Total Tagihan</th>
              <th>Status</th>
              <th>PDF</th>
              <th>Kirim Email</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item) => (
              <tr key={item.id}>
                <td>{item.shipments?.tracking_number}</td>
                <td>
                  {item.shipments?.customer_name}
                  {item.shipments?.recipient_name && (
                    <span
                      style={{
                        display: "block",
                        fontSize: "0.85em",
                        color: "#a1a1aa"
                      }}
                    >
                      Toko: {item.shipments.recipient_name}
                    </span>
                  )}
                </td>
                <td style={{ fontWeight: "bold" }}>
                  {formatRupiah(item.total)}
                </td>
                <td>{item.status}</td>

                <td>
                  <a
                    href={`/api/invoice-pdf?shipment=${item.shipments?.id}`}
                    target="_blank"
                  >
                    <button>Download</button>
                  </a>
                </td>
                <td>
                  <button
                    onClick={() => kirimInvoice(item.shipments?.id)}
                    disabled={emailLoading === item.shipments?.id}
                  >
                    {emailLoading === item.shipments?.id
                      ? "Mengirim..."
                      : "Kirim"}
                  </button>
                </td>

                <td>
                  {item.status === "Unpaid" && (
                    <button
                      onClick={() => markAsPaid(item.id)}
                      disabled={loadingId === item.id}
                    >
                      {loadingId === item.id ? "Processing..." : "Mark as Paid"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
