import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/router";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const roundRupiah = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.round(num) || 0;
};

const formatRupiahNumber = (value) =>
  roundRupiah(value).toLocaleString("id-ID", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

const createEmptyItem = () => ({
  name: "",
  qty: 1,
  unit: "Pcs",
  price: "",
  nominal: "",
  insurance: false,
  keterangan: "",
});

export default function CreateShipment() {
  const router = useRouter();

  const [vehicles, setVehicles] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [tokoPenerima, setTokoPenerima] = useState([]);
  const [customerType, setCustomerType] = useState("langganan_pt");
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    tracking_number: "",
    customer_name: "",
    phone: "",
    address: "",
    vehicle_id: "",
    weight: "",
    recipient_name: "",
    recipient_phone: "",
    recipient_address: "",
  });

  const [isDifferentAddress, setIsDifferentAddress] = useState(false);
  const [recipientMode, setRecipientMode] = useState("toko"); // "toko" | "manual"
  const [selectedToko, setSelectedToko] = useState("");
  const [saveNewToko, setSaveNewToko] = useState(false);

  const [items, setItems] = useState([createEmptyItem()]);

  useEffect(() => {
    loadVehicles();
    loadCustomers();
    loadTokoPenerima();
  }, []);

  const loadTokoPenerima = async () => {
    const { data, error } = await supabase
      .from("toko_penerima")
      .select("*")
      .order("nama_toko");

    if (error) console.error("Error load toko:", error);

    setTokoPenerima(data || []);
  };

  const loadVehicles = async () => {
    const { data } = await supabase.from("vehicles").select("*");
    setVehicles(data || []);
  };

  const loadCustomers = async () => {
    const { data } = await supabase
      .from("customers")
      .select("nama_pt, phone, address")
      .order("nama_pt");

    setCustomers(data || []);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCustomerTypeChange = (e) => {
    setCustomerType(e.target.value);
    setForm((prev) => ({
      ...prev,
      customer_name: "",
      phone: "",
      address: "",
    }));
  };

  const handleCustomerSelect = (e) => {
    const selected = e.target.value;
    const customer = customers.find((c) => c.nama_pt === selected);

    if (customer) {
      setForm((prev) => ({
        ...prev,
        customer_name: customer.nama_pt,
        phone: customer.phone || "",
        address: customer.address || "",
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        customer_name: selected,
        phone: "",
        address: "",
      }));
    }
  };

  const handleRecipientSelect = (e) => {
    const selected = e.target.value;
    setSelectedToko(selected);

    if (selected === "__manual__") {
      setRecipientMode("manual");
      setForm((prev) => ({
        ...prev,
        recipient_name: "",
        recipient_phone: "",
        recipient_address: "",
      }));
      return;
    }

    setRecipientMode("toko");
    const toko = tokoPenerima.find((t) => t.nama_toko === selected);

    if (toko) {
      setForm((prev) => ({
        ...prev,
        recipient_name: toko.nama_toko,
        recipient_phone: toko.phone || "",
        recipient_address: toko.address || "",
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        recipient_name: "",
        recipient_phone: "",
        recipient_address: "",
      }));
    }
  };

  const handleItemChange = (index, field, value) => {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const addItem = () => {
    setItems((prev) => [...prev, createEmptyItem()]);
  };

  const removeItem = (index) => {
    setItems((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, i) => i !== index);
    });
  };

  // Hitungan disamakan persis dengan utils/generateInvoicePDF.js
  const calculateTotals = () => {
    const isPTOase = (form.customer_name || "").toLowerCase().includes("oase");
    const berat = roundRupiah(form.weight);

    let subtotalTotal = 0;
    let insuranceTotal = 0;

    items.forEach((item) => {
      const hargaDasar = roundRupiah(item.price);
      const hargaPerKg = isPTOase
        ? roundRupiah((hargaDasar * 1025) / 1000)
        : hargaDasar;

      const subtotal = roundRupiah(berat * hargaPerKg);
      const nominal = roundRupiah(item.nominal);
      const ins = item.insurance ? roundRupiah((nominal * 2) / 1000) : 0;

      subtotalTotal += subtotal;
      insuranceTotal += ins;
    });

    const grandTotal = subtotalTotal + insuranceTotal;

    return {
      isPTOase,
      berat,
      subtotalTotal,
      insuranceTotal,
      grandTotal,
    };
  };

  const totals = calculateTotals();

  const handleSubmit = async () => {
    if (!form.tracking_number.trim() || !form.customer_name.trim()) {
      alert("Tracking & Customer wajib diisi");
      return;
    }

    if (totals.berat <= 0) {
      alert("Berat wajib diisi dan harus lebih dari 0");
      return;
    }

    setLoading(true);

    if (
      isDifferentAddress &&
      recipientMode === "manual" &&
      saveNewToko &&
      form.recipient_name.trim()
    ) {
      const namaBaru = form.recipient_name.trim();
      const sudahAda = tokoPenerima.some(
        (t) => (t.nama_toko || "").toLowerCase() === namaBaru.toLowerCase()
      );
      if (!sudahAda) {
        const { error: tokoError } = await supabase
          .from("toko_penerima")
          .insert([
            {
              nama_toko: namaBaru,
              phone: form.recipient_phone || "",
              address: form.recipient_address || "",
            },
          ]);
        if (tokoError) {
          console.error("SAVE TOKO ERROR:", tokoError);
        }
      }
    }

    const roundedWeight = totals.berat;
    const roundedTotal = totals.grandTotal;
    const roundedInsuranceTotal = totals.insuranceTotal;

    const { data: shipment, error } = await supabase
      .from("shipments")
      .insert([
        {
          tracking_number: form.tracking_number.trim(),
          customer_name: form.customer_name.trim(),
          phone: form.phone,
          address: form.address,
          recipient_name: isDifferentAddress ? form.recipient_name : null,
          recipient_phone: isDifferentAddress ? form.recipient_phone : null,
          recipient_address: isDifferentAddress ? form.recipient_address : null,
          vehicle_id: form.vehicle_id || null,
          weight: roundedWeight,
          price: roundedTotal,
          cost: roundedTotal,
          item_value: roundRupiah(
            items.reduce((sum, item) => sum + roundRupiah(item.nominal), 0)
          ),
          status: "Diproses",
        },
      ])
      .select()
      .single();

    if (error) {
      alert(error.message);
      setLoading(false);
      return;
    }

    // Simpan harga DASAR di shipment_items agar generateInvoicePDF.js tidak menghitung PPh 2,5% dua kali
    const itemsToInsert = items.map((item) => ({
      shipment_id: shipment.id,
      name: item.name || "-",
      qty: roundRupiah(item.qty),
      unit: item.unit || "-",
      price: roundRupiah(item.price),
      item_value: roundRupiah(item.nominal),
      insurance: Boolean(item.insurance),
      keterangan: item.keterangan || "",
    }));

    const { error: itemError } = await supabase
      .from("shipment_items")
      .insert(itemsToInsert);

    if (itemError) {
      console.error("ITEM INSERT ERROR:", itemError);
      alert("Gagal simpan item: " + itemError.message);
      setLoading(false);
      return;
    }

    const { error: invoiceError } = await supabase.from("invoices").insert([
      {
        shipment_id: shipment.id,
        total: roundedTotal,
        insurance_total: roundedInsuranceTotal,
        status: "Unpaid",
      },
    ]);

    if (invoiceError) {
      console.error("INVOICE INSERT ERROR:", invoiceError);
      alert("Shipment tersimpan, tapi gagal buat invoice: " + invoiceError.message);
      setLoading(false);
      return;
    }

    alert("Shipment & Invoice berhasil dibuat 🚀");
    router.push("/dashboard/shipments");
  };

  return (
    <div className="adminWrapper">
      <div className="adminContainer">
        <h1>Create Shipment</h1>

        <input
          name="tracking_number"
          placeholder="Tracking"
          value={form.tracking_number}
          onChange={handleChange}
        />

        <select value={customerType} onChange={handleCustomerTypeChange}>
          <option value="langganan_pt">Customer Langganan (PT)</option>
          <option value="langganan_individu">Customer Langganan (Individu)</option>
          <option value="umum">Customer Umum</option>
        </select>

        {customerType.startsWith("langganan") ? (
          <select
            name="customer_name"
            value={form.customer_name}
            onChange={handleCustomerSelect}
          >
            <option value="">
              {customerType === "langganan_pt"
                ? "Pilih PT"
                : "Pilih Customer Individu"}
            </option>

            {customers
              .filter((c) => {
                const nama = (c.nama_pt || "").toUpperCase();
                return customerType === "langganan_pt"
                  ? nama.includes("PT")
                  : !nama.includes("PT");
              })
              .map((c, i) => (
                <option key={i} value={c.nama_pt}>
                  {c.nama_pt}
                </option>
              ))}
          </select>
        ) : (
          <input
            name="customer_name"
            placeholder="Nama Customer"
            value={form.customer_name}
            onChange={handleChange}
          />
        )}

        <input
          name="phone"
          placeholder="Phone"
          value={form.phone}
          onChange={handleChange}
        />

        <input
          name="address"
          placeholder="Alamat"
          value={form.address}
          onChange={handleChange}
        />

        <div style={{ marginTop: 20, marginBottom: 20 }}>
          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            <input
              type="checkbox"
              checked={isDifferentAddress}
              onChange={(e) => {
                const checked = e.target.checked;
                setIsDifferentAddress(checked);
                if (!checked) {
                  setRecipientMode("toko");
                  setSelectedToko("");
                  setSaveNewToko(false);
                  setForm((prev) => ({
                    ...prev,
                    recipient_name: "",
                    recipient_phone: "",
                    recipient_address: "",
                  }));
                }
              }}
              style={{ width: "20px", height: "20px" }}
            />
            Kirim ke alamat berbeda? (Dropship / Cabang)
          </label>
        </div>

        {isDifferentAddress && (
          <div
            style={{
              padding: 15,
              border: "1px dashed #ccc",
              marginBottom: 20,
              borderRadius: 8,
            }}
          >
            <h4 style={{ marginTop: 0 }}>
              Data Penerima (Tampil di Surat Jalan)
            </h4>

            <div
              style={{
                display: "flex",
                gap: 8,
                marginBottom: 10,
                flexWrap: "wrap",
              }}
            >
              <select
                value={selectedToko}
                onChange={handleRecipientSelect}
                style={{ flex: 1, minWidth: 220 }}
              >
                <option value="">-- Pilih Toko Langganan Oase --</option>
                <option value="__manual__">
                  + Input Manual (Tidak ada di daftar)
                </option>
                {tokoPenerima.map((c, i) => (
                  <option key={i} value={c.nama_toko}>
                    {c.nama_toko}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => {
                  setRecipientMode("manual");
                  setSelectedToko("__manual__");
                  setForm((prev) => ({
                    ...prev,
                    recipient_name: "",
                    recipient_phone: "",
                    recipient_address: "",
                  }));
                }}
              >
                Input Manual
              </button>
            </div>

            {recipientMode === "manual" && (
              <div style={{ fontSize: 12, marginBottom: 8, opacity: 0.85 }}>
                Mode Input Manual aktif — isi nama, no HP, dan alamat penerima di
                bawah.
              </div>
            )}

            <input
              name="recipient_name"
              placeholder="Nama Penerima (contoh: Seven Cell Atambua)"
              value={form.recipient_name}
              onChange={handleChange}
            />
            <input
              name="recipient_phone"
              placeholder="No HP Penerima"
              value={form.recipient_phone}
              onChange={handleChange}
            />
            <input
              name="recipient_address"
              placeholder="Alamat Penerima"
              value={form.recipient_address}
              onChange={handleChange}
            />

            {recipientMode === "manual" && (
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  marginTop: 8,
                  fontSize: 13,
                }}
              >
                <input
                  type="checkbox"
                  checked={saveNewToko}
                  onChange={(e) => setSaveNewToko(e.target.checked)}
                />
                Simpan toko ini ke daftar Toko Langganan Oase
              </label>
            )}
          </div>
        )}

        <input
          name="weight"
          type="number"
          placeholder="Berat (Kg)"
          value={form.weight}
          onChange={handleChange}
        />

        <select
          name="vehicle_id"
          value={form.vehicle_id}
          onChange={handleChange}
        >
          <option value="">Pilih Kendaraan</option>

          {vehicles.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name} - {v.plate_number}
            </option>
          ))}
        </select>

        <h3>Items</h3>

        {totals.isPTOase && (
          <div style={{ fontSize: 13, marginBottom: 8, opacity: 0.9 }}>
            PT Oase terdeteksi — isi <b>Harga Dasar / Kg</b> (mis. 16000). Sistem
            otomatis menambahkan PPh 2,5% (menjadi Rp 16.400/kg) di total &amp; PDF.
          </div>
        )}

        {items.map((item, index) => (
          <div key={index}>
            <input
              placeholder="Nama Barang"
              value={item.name}
              onChange={(e) => handleItemChange(index, "name", e.target.value)}
            />

            <input
              type="number"
              placeholder="Jumlah Unit"
              value={item.qty}
              onChange={(e) => handleItemChange(index, "qty", e.target.value)}
            />

            <input
              placeholder="Satuan"
              value={item.unit}
              onChange={(e) => handleItemChange(index, "unit", e.target.value)}
            />

            <input
              placeholder="Keterangan (contoh: 11 koli / 2 dos)"
              value={item.keterangan}
              onChange={(e) =>
                handleItemChange(index, "keterangan", e.target.value)
              }
            />

            <input
              type="number"
              placeholder={totals.isPTOase ? "Harga Dasar / Kg" : "Harga / Kg"}
              value={item.price}
              onChange={(e) => handleItemChange(index, "price", e.target.value)}
            />

            <input
              type="number"
              placeholder="Nominal Barang"
              value={item.nominal}
              onChange={(e) =>
                handleItemChange(index, "nominal", e.target.value)
              }
            />

            <label>
              <input
                type="checkbox"
                checked={item.insurance}
                onChange={(e) =>
                  handleItemChange(index, "insurance", e.target.checked)
                }
              />
              Asuransi 0.2%
            </label>

            <button
              type="button"
              onClick={() => removeItem(index)}
              disabled={items.length <= 1}
            >
              Hapus
            </button>
          </div>
        ))}

        <button type="button" onClick={addItem}>
          + Tambah Item
        </button>

        <div style={{ marginTop: 12, lineHeight: 1.6 }}>
          <div>Subtotal Ongkir: Rp {formatRupiahNumber(totals.subtotalTotal)}</div>
          <div>Asuransi (0,2%): Rp {formatRupiahNumber(totals.insuranceTotal)}</div>
          <h3 style={{ marginTop: 4 }}>
            Total: Rp {formatRupiahNumber(totals.grandTotal)}
          </h3>
        </div>

        <button type="button" onClick={handleSubmit} disabled={loading}>
          {loading ? "Menyimpan..." : "Simpan Shipment"}
        </button>
      </div>
    </div>
  );
}
