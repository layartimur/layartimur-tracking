import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import Link from "next/link";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

let jsPDF;

export default function Shipments() {
  const [data, setData] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const { data } = await supabase
      .from("shipments")
      .select(`
        *,
        invoices ( total ),
        expenses ( amount )
      `)
      .order("created_at", { ascending: false });

    setData(data || []);
  };

  const updateStatus = async (id, newStatus) => {
    const updateData = { status: newStatus };

    if (newStatus === "Dikirim") {
      updateData.shipped_at = new Date();
    }

    if (newStatus === "Sampai") {
      const deliveredDate = new Date();
      updateData.delivered_at = deliveredDate;

      // 🔥 CEK DULU APAKAH INVOICE SUDAH ADA
      const { data: invoiceExist } = await supabase
        .from("invoices")
        .select("id")
        .eq("shipment_id", id)
        .single();

      if (invoiceExist) {
        // ✅ UPDATE invoice_date
        await supabase
          .from("invoices")
          .update({
            invoice_date: deliveredDate
          })
          .eq("shipment_id", id);
      } else {
        // ✅ JIKA BELUM ADA, BUAT BARU
        await supabase
          .from("invoices")
          .insert([{
            shipment_id: id,
            status: "Unpaid",
            invoice_date: deliveredDate
          }]);
      }
    }

    await supabase
      .from("shipments")
      .update(updateData)
      .eq("id", id);

    loadData();
  };

  const generatePDF = async (shipment) => {
    try {
      if (!jsPDF) {
        const module = await import("jspdf");
        jsPDF = module.default;
      }

      let sjNumber = shipment.sj_number;

      if (!sjNumber) {
        const { data: newSJ, error } = await supabase.rpc("generate_sj_number");

        if (error) {
          alert("Gagal generate nomor SJ");
          return;
        }

        await supabase
          .from("shipments")
          .update({ sj_number: newSJ })
          .eq("id", shipment.id);

        sjNumber = newSJ;
      }

      const { data: items } = await supabase
        .from("shipment_items")
        .select("*")
        .eq("shipment_id", shipment.id);

      const doc = new jsPDF("p", "mm", "a4");
      const margin = 15;
      const pageWidth = 210;

      try {
        const res = await fetch("/logosj.png");
        if (res.ok) {
          const blob = await res.blob();
          const logoBase64 = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.readAsDataURL(blob);
          });
          doc.addImage(logoBase64, "PNG", margin, 15, 30, 30);
        }
      } catch {}

      doc.setFont("helvetica", "bold");
      doc.setFontSize(16);
      doc.text("LAYAR TIMUR", 50, 20);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text("Jl. Teluk Bitung No. 56 Perak Utara,", 50, 26);
      doc.text("Kec. Pabean Cantikan,", 50, 31);
      doc.text("Surabaya, Jawa Timur – 60165", 50, 36);
      doc.text("Email : layartimur37@gmail.com", 50, 41);
      doc.text("No. Telp : 0859 7783 3502", 50, 46);

      const rightX = 140;
      let rightY = 22;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.text("SURAT JALAN", rightX, rightY);

      doc.setFontSize(12);
      doc.setFont("helvetica", "normal");

      rightY += 10;
      doc.text(`No SJ : ${sjNumber}`, rightX, rightY);

      rightY += 8;
      doc.text(`Berat : ${shipment.weight || 0} kg`, rightX, rightY);

      doc.line(margin, 55, pageWidth - margin, 55);

      doc.setFont("helvetica", "bold");
      doc.text("KEPADA YTH:", margin, 65);

      const kepadaName = shipment.recipient_name || shipment.customer_name || "-";
      const kepadaAddress = shipment.recipient_address || shipment.address || "-";
      const kepadaPhone = shipment.recipient_phone || shipment.phone || "-";

      doc.setFont("helvetica", "normal");
      doc.text(kepadaName, margin, 72);
      const addressText = `Alamat : ${kepadaAddress}`;
      const addressLines = doc.splitTextToSize(addressText, pageWidth - margin * 2);
      doc.text(addressLines, margin, 78);
      const nextY = 78 + (addressLines.length * 5);
      doc.text(`Telp : ${kepadaPhone}`, margin, nextY);

      let y = Math.max(95, nextY + 11);

      doc.setFillColor(230, 230, 230);
      doc.rect(margin, y, pageWidth - margin * 2, 10, "F");

      doc.setFont("helvetica", "bold");
      doc.text("No", margin + 5, y + 7);
      doc.text("Nama Barang", margin + 20, y + 7);
      doc.text("Qty", margin + 115, y + 7);
      doc.text("Satuan", margin + 130, y + 7);
      doc.text("Keterangan", margin + 150, y + 7);

      y += 10;
      doc.setFont("helvetica", "normal");

      items?.forEach((item, index) => {
        doc.rect(margin, y, pageWidth - margin * 2, 10);

        doc.text(String(index + 1), margin + 5, y + 7);
        doc.text(item.name || "-", margin + 20, y + 7);
        doc.text(String(item.qty || 0), margin + 115, y + 7);
        doc.text(item.unit || "-", margin + 130, y + 7);

        let ket = "-";
        if (item.keterangan && item.keterangan.trim() !== "") {
          ket = item.keterangan;
        }

        doc.text(String(ket), margin + 150, y + 7);

        y += 10;
      });

      let bottomY = y + 25;

      doc.setFont("helvetica", "bold");
      doc.text("Pengirim,", 30, bottomY);

      try {
        const res = await fetch("/ttd.png");
        if (res.ok) {
          const blob = await res.blob();
          const ttdBase64 = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.readAsDataURL(blob);
          });
          doc.addImage(ttdBase64, "PNG", 25, bottomY + 5, 40, 25);
        }
      } catch {}

      try {
        const res = await fetch("/cap.png");
        if (res.ok) {
          const blob = await res.blob();
          const capBase64 = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.readAsDataURL(blob);
          });
          doc.addImage(capBase64, "PNG", 45, bottomY + 8, 30, 30);
        }
      } catch {}

      doc.setFont("helvetica", "normal");
      doc.text("Albertus Penti", 30, bottomY + 40);

      doc.setFont("helvetica", "bold");
      doc.text("Penerima,", 140, bottomY);

      doc.save(`Surat_Jalan_${sjNumber}.pdf`);
      loadData();

    } catch (err) {
      console.error("PDF ERROR:", err);
      alert("Gagal generate PDF.");
    }
  };

  return (
    <div style={{ padding: 40, color: "white" }}>
      <h1>Shipments</h1>

      <Link href="/dashboard/shipments/create">
        <button style={{ marginBottom: 20 }}>+ Create</button>
      </Link>

      <table border="1" cellPadding="10" style={{ width: "100%" }}>
        <thead>
          <tr>
            <th>Tracking</th>
            <th>Customer</th>
            <th>Status</th>
            <th>SJ</th>
            <th>Pendapatan</th>
            <th>Pengeluaran</th>
            <th>Profit</th>
            <th>PDF</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {data.map((s) => {
            const income = s.invoices && s.invoices.length > 0 ? Number(s.invoices[0].total) : 0;
            const expense = s.expenses ? s.expenses.reduce((sum, exp) => sum + Number(exp.amount || 0), 0) : 0;
            const profit = income - expense;

            return (
              <tr key={s.id}>
                <td>{s.tracking_number}</td>
                <td>
                  {s.customer_name}
                  {s.recipient_name && (
                    <span style={{ display: "block", fontSize: "0.85em", color: "#a1a1aa" }}>
                      Toko: {s.recipient_name}
                    </span>
                  )}
                </td>
                <td>{s.status}</td>
                <td>{s.sj_number || "-"}</td>
                <td>Rp {income.toLocaleString("id-ID")}</td>
                <td>Rp {expense.toLocaleString("id-ID")}</td>
                <td style={{ fontWeight: "bold", color: profit >= 0 ? "#4ade80" : "#f87171" }}>
                  Rp {profit.toLocaleString("id-ID")}
                </td>
                <td>
                  <button onClick={() => generatePDF(s)}>
                    Download
                  </button>
                </td>
                <td>
                  {s.status === "Diproses" && (
                    <button onClick={() => updateStatus(s.id, "Dikirim")}>
                      Kirim
                    </button>
                  )}

                  {s.status === "Dikirim" && (
                    <button onClick={() => updateStatus(s.id, "Sampai")}>
                      Tandai Sampai
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}