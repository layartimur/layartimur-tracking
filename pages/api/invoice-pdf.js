import { createClient } from "@supabase/supabase-js";
import { generateInvoicePDF } from "../../utils/generateInvoicePDF";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const roundRupiah = (value) => Math.round(Number(value) || 0);

export default async function handler(req, res) {
  try {
    const { shipment } = req.query;
    if (!shipment) return res.status(400).send("Shipment ID required");

    // 1. Ambil data Shipment
    const { data: shipmentData } = await supabase
      .from("shipments")
      .select("*")
      .eq("id", shipment)
      .single();
    if (!shipmentData) return res.status(404).send("Shipment tidak ditemukan");

    // 2. Ambil record invoice yang cocok (lebih ringan + ambil total jika ada)
    const { data: invoiceRecord } = await supabase
      .from("invoices")
      .select("status, total, shipment_id")
      .eq("shipment_id", shipmentData.id)
      .maybeSingle();

    const cleanStatus = String(invoiceRecord?.status || "Unpaid").trim();
    const roundedInvoiceTotal =
      invoiceRecord?.total != null ? roundRupiah(invoiceRecord.total) : null;

    // Log terminal untuk memastikan
    console.log("--- DEBUG FINAL ---");
    console.log("STATUS DITEMUKAN:", cleanStatus);

    const { data: items } = await supabase
      .from("shipment_items")
      .select("*")
      .eq("shipment_id", shipmentData.id);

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

    // 3. Kirim ke Browser dengan nama file yang benar
    const safeSj = (shipmentData.sj_number || "INVOICE").replace(/\//g, "-");
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=INVOICE-${safeSj}.pdf`);
    res.send(pdfBuffer);
  } catch (err) {
    console.error(err);
    res.status(500).send("Gagal");
  }
}
