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
  try {
    const { shipment } = req.query;
    if (!shipment || shipment === "undefined") {
      return res.status(400).send("Shipment ID required");
    }

    // 1. Ambil data Shipment
    const { data: shipmentData, error: shipmentError } = await supabase
      .from("shipments")
      .select("*")
      .eq("id", shipment)
      .single();

    if (shipmentError && shipmentError.code !== "PGRST116") {
      console.error("SHIPMENT FETCH ERROR:", shipmentError);
      return res.status(500).send("Gagal membaca data shipment");
    }
    if (!shipmentData) {
      return res.status(404).send("Shipment tidak ditemukan");
    }

    // 2. Ambil record invoice yang cocok
    const { data: invoiceRecord, error: invoiceError } = await supabase
      .from("invoices")
      .select("status, total, shipment_id")
      .eq("shipment_id", shipmentData.id)
      .maybeSingle();

    if (invoiceError) {
      console.error("INVOICE FETCH ERROR:", invoiceError);
      return res.status(500).send("Gagal membaca data invoice");
    }

    const cleanStatus = String(invoiceRecord?.status || "Unpaid").trim();
    const roundedInvoiceTotal =
      invoiceRecord?.total != null ? roundRupiah(invoiceRecord.total) : null;

    const { data: items, error: itemsError } = await supabase
      .from("shipment_items")
      .select("*")
      .eq("shipment_id", shipmentData.id);

    if (itemsError) {
      console.error("ITEMS FETCH ERROR:", itemsError);
      return res.status(500).send("Gagal membaca item pengiriman");
    }

    const roundedShipment = {
      ...shipmentData,
      weight: roundRupiah(shipmentData.weight),
      price:
        shipmentData.price != null ? roundRupiah(shipmentData.price) : shipmentData.price,
      cost:
        shipmentData.cost != null ? roundRupiah(shipmentData.cost) : shipmentData.cost,
      item_value:
        shipmentData.item_value != null
          ? roundRupiah(shipmentData.item_value)
          : shipmentData.item_value,
    };

    const roundedItems = (items || []).map((item) => ({
      ...item,
      qty: roundRupiah(item.qty),
      price: roundRupiah(item.price),
      item_value: roundRupiah(item.item_value),
      nominal: item.nominal != null ? roundRupiah(item.nominal) : item.nominal,
    }));

    const invoice = {
      ...roundedShipment,
      shipments: roundedShipment,
      status: cleanStatus,
      total: roundedInvoiceTotal,
    };

    const pdfBuffer = await generateInvoicePDF(invoice, roundedItems);

    // 3. Kirim ke Browser tanpa cache lama
    const safeSj =
      String(shipmentData.sj_number || "INVOICE")
        .trim()
        .replace(/[\/\\]+/g, "-")
        .replace(/\s+/g, "-")
        .replace(/[^a-zA-Z0-9._-]/g, "") || "INVOICE";

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Cache-Control", "no-store");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="INVOICE-${safeSj}.pdf"`
    );
    res.send(pdfBuffer);
  } catch (err) {
    console.error("INVOICE PDF API ERROR:", err);
    res.status(500).send("Gagal");
  }
}
