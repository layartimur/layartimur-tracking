import nodemailer from "nodemailer";
import { createClient } from "@supabase/supabase-js";
import { generateInvoicePDF } from "../../utils/generateInvoicePDF";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const roundRupiah = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.round(num) || 0;
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { shipment_id } = req.body || {};

  if (!shipment_id) {
    return res.status(400).json({ error: "Shipment ID wajib diisi" });
  }

  try {
    console.log("Shipment ID:", shipment_id);

    // ambil shipment
    const { data: shipment, error: shipmentError } = await supabase
      .from("shipments")
      .select("*")
      .eq("id", shipment_id)
      .single();

    if (shipmentError || !shipment) {
      console.log("SHIPMENT ERROR:", shipmentError);
      return res.status(400).json({ error: "Shipment tidak ditemukan" });
    }

    // ambil record invoice (status & total jika ada)
    const { data: invoiceRecord, error: invoiceError } = await supabase
      .from("invoices")
      .select("status, total, shipment_id")
      .eq("shipment_id", shipment.id)
      .maybeSingle();

    if (invoiceError) {
      console.log("INVOICE ERROR:", invoiceError);
      return res.status(500).json({ error: "Gagal membaca data invoice" });
    }

    const cleanStatus = String(invoiceRecord?.status || "Unpaid").trim();
    const roundedInvoiceTotal =
      invoiceRecord?.total != null ? roundRupiah(invoiceRecord.total) : null;

    // ambil email customer
    const { data: customer, error: customerError } = await supabase
      .from("customers")
      .select("email")
      .eq("nama_pt", shipment.customer_name)
      .single();

    if (customerError || !customer || !customer.email?.trim()) {
      console.log("CUSTOMER ERROR:", customerError);
      return res.status(400).json({ error: "Email customer tidak ditemukan" });
    }

    // ambil item invoice dari shipment_items
    const { data: items, error: itemError } = await supabase
      .from("shipment_items")
      .select("*")
      .eq("shipment_id", shipment_id);

    if (itemError) {
      console.log("ITEM ERROR:", itemError);
      return res.status(400).json({ error: "Item shipment tidak ditemukan" });
    }

    const roundedShipment = {
      ...shipment,
      weight: roundRupiah(shipment.weight),
      price:
        shipment.price != null ? roundRupiah(shipment.price) : shipment.price,
      cost: shipment.cost != null ? roundRupiah(shipment.cost) : shipment.cost,
      item_value:
        shipment.item_value != null
          ? roundRupiah(shipment.item_value)
          : shipment.item_value,
    };

    const roundedItems = (items || []).map((item) => ({
      ...item,
      qty: roundRupiah(item.qty),
      price: roundRupiah(item.price),
      item_value: roundRupiah(item.item_value),
      nominal: item.nominal != null ? roundRupiah(item.nominal) : item.nominal,
    }));

    // generate PDF
    const pdfResult = await generateInvoicePDF(
      {
        ...roundedShipment,
        shipments: roundedShipment,
        status: cleanStatus,
        total: roundedInvoiceTotal,
      },
      roundedItems
    );

    const pdfBuffer = Buffer.isBuffer(pdfResult)
      ? pdfResult
      : Buffer.from(pdfResult);

    // bersihkan nama file lampiran (hapus karakter "/")
    const rawFileRef = shipment.sj_number || shipment.tracking_number || "INVOICE";
    const safeFileRef =
      String(rawFileRef)
        .trim()
        .replace(/[\/\\]+/g, "-")
        .replace(/\s+/g, "-")
        .replace(/[^a-zA-Z0-9._-]/g, "") || "INVOICE";

    // setup email
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // kirim email
    await transporter.sendMail({
      from: "layartimur37@gmail.com",
      to: customer.email.trim(),
      subject: `Invoice Pengiriman ${shipment.tracking_number}`,
      html: `
        <h3>Invoice Pengiriman</h3>

        <p><b>Nomor Tracking :</b> ${shipment.tracking_number}</p>

        <p><b>Nomor Surat Jalan :</b> ${shipment.sj_number || "-"}</p>

        <p>
          Invoice pengiriman telah dibuat.<br/>
          File invoice terlampir pada email ini.
        </p>

        <p>
          Terima kasih.
        </p>
      `,
      attachments: [
        {
          filename: `INVOICE-${safeFileRef}.pdf`,
          content: pdfBuffer,
        },
      ],
    });

    console.log("EMAIL BERHASIL DIKIRIM");

    res.status(200).json({ success: true });
  } catch (err) {
    console.log("EMAIL ERROR:", err);

    res.status(500).json({
      error: err.message,
    });
  }
}
