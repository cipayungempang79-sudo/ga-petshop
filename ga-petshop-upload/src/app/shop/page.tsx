"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Search,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  PhoneCall,
  X,
} from "lucide-react";
import { createOrder, getProducts } from "@/lib/data-store";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { QrisPaymentCard } from "@/components/QrisPaymentCard";
import type { CartItem, Product } from "@/lib/types";
import { buildWhatsAppLink, cn, formatDateTimeID, formatRupiah } from "@/lib/utils";

const CATEGORIES = [
  { key: "semua", label: "Semua" },
  { key: "makanan", label: "Makanan" },
  { key: "eksotis", label: "Hewan Eksotis" },
  { key: "vitamin", label: "Vitamin" },
  { key: "grooming", label: "Grooming Kit" },
  { key: "aksesoris", label: "Aksesoris" },
] as const;

export default function ShopPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<string>("semua");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState<"ambil_toko" | "kirim_kurir">("kirim_kurir");
  const [address, setAddress] = useState("");
  const [orderDone, setOrderDone] = useState<{
    id: string;
    waUrl: string;
    isCourierQris: boolean;
    subtotal: number;
    uniqueCode: number;
    totalAmount: number;
    createdAt: string;
  } | null>(null);

  useEffect(() => {
    getProducts()
      .then(setProducts)
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchCat = category === "semua" || p.category === category;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.species_tag.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [products, category, search]);

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const exists = prev.find((c) => c.product.id === product.id);
      if (exists) {
        return prev.map((c) =>
          c.product.id === product.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.product.id === id ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const totalItems = cart.reduce((sum, c) => sum + c.quantity, 0);
  const totalAmount = cart.reduce((sum, c) => sum + c.product.price * c.quantity, 0);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const isCourierQris = deliveryMethod === "kirim_kurir";
    const uniqueCode = isCourierQris ? Math.floor(101 + Math.random() * 899) : 0;
    const finalTotal = totalAmount + uniqueCode;

    const order = await createOrder({
      customer_name: customerName,
      customer_phone: customerPhone,
      delivery_method: deliveryMethod,
      address: isCourierQris ? address : "Ambil di toko G.A Petshop",
      total_amount: finalTotal,
      unique_code: uniqueCode,
      payment_method: isCourierQris ? "qris" : "bayar_toko",
      payment_status: "belum_bayar",
      items_json: cart.map((c) => ({
        name: c.product.name,
        price: c.product.price,
        quantity: c.quantity,
      })),
    });

    const itemLines = cart
      .map((c) => `- ${c.product.name} x${c.quantity} (${formatRupiah(c.product.price * c.quantity)})`)
      .join("\n");

    const waUrl = buildWhatsAppLink(
      `Halo G.A Petshop! Saya memesan produk Pet Shop:\n` +
        `• ID Order: ${order.id}\n` +
        `• Waktu Order: ${formatDateTimeID(order.created_at)}\n` +
        `• Nama: ${customerName} (${customerPhone})\n` +
        `• Pengiriman: ${isCourierQris ? `Kirim ke ${address}` : "Ambil di Toko"}\n` +
        `• Daftar:\n${itemLines}\n` +
        (isCourierQris
          ? `• Subtotal: ${formatRupiah(totalAmount)}\n• Kode Unik QRIS: ${uniqueCode}\n`
          : "") +
        `• Total Transfer: ${formatRupiah(finalTotal)}`
    );

    setOrderDone({
      id: order.id,
      waUrl,
      isCourierQris,
      subtotal: totalAmount,
      uniqueCode,
      totalAmount: finalTotal,
      createdAt: order.created_at,
    });
    setCart([]);
    setCartOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#0b3970] md:text-3xl">
            G.A Pet Shop
          </h1>
          <p className="text-sm text-slate-600">
            Kebutuhan harian untuk kucing, anjing, sugar glider, musang/ferret & hewan eksotis.
          </p>
        </div>

        <button
          onClick={() => setCartOpen(true)}
          className="btn-orange inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm"
        >
          <ShoppingBag className="h-4 w-4" />
          Keranjang ({totalItems})
        </button>
      </div>

      {orderDone && (
        <div className="space-y-4">
          <div className="card-soft rounded-3xl border-emerald-200 bg-emerald-50 p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-8 w-8 text-emerald-600 shrink-0" />
              <div>
                <p className="text-sm font-black text-emerald-900">
                  Pesanan #{orderDone.id.slice(0, 8)} Berhasil Dibuat!
                </p>
                <p className="text-xs text-emerald-800">
                  Waktu transaksi: <strong>{formatDateTimeID(orderDone.createdAt)}</strong> •{" "}
                  {orderDone.isCourierQris
                    ? "Silakan scan QRIS di bawah sesuai nominal tepat hingga 3 digit terakhir lalu upload bukti transfer."
                    : "Lanjutkan konfirmasi pembayaran & pengambilan di toko via WhatsApp."}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/pets#pesanan-shop"
                className="btn-orange inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs"
              >
                Lacak Pesanan
              </Link>
              <a
                href={orderDone.waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                Konfirmasi WA
              </a>
            </div>
          </div>

          {orderDone.isCourierQris && (
            <QrisPaymentCard
              orderId={orderDone.id}
              subtotal={orderDone.subtotal}
              uniqueCode={orderDone.uniqueCode}
              totalAmount={orderDone.totalAmount}
              createdAt={orderDone.createdAt}
            />
          )}
        </div>
      )}

      {/* Search & Category Filter */}
      <div className="card-soft rounded-2xl p-4 space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari makanan kucing, sugar glider, vitamin, sampo..."
            className="w-full rounded-xl border border-sky-200 bg-white py-2.5 pl-9 pr-4 text-sm outline-none focus:border-[#0088ee]"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setCategory(cat.key)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-extrabold transition",
                category === cat.key
                  ? "bg-[#0088ee] text-white"
                  : "bg-sky-50 text-[#0b3970] hover:bg-sky-100"
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="card-soft rounded-3xl">
          <LoadingSpinner label="Memuat katalog produk Pet Shop..." />
        </div>
      ) : (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {filtered.map((product) => (
          <div key={product.id} className="card-soft flex flex-col rounded-3xl p-4">
            <div className="flex h-28 items-center justify-center rounded-2xl bg-gradient-to-br from-[#eaf6ff] to-sky-100 text-5xl">
              {product.image_emoji}
            </div>
            <div className="mt-3 flex-1 space-y-1">
              <span className="inline-block rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-extrabold text-[#e87500]">
                {product.species_tag}
              </span>
              <h3 className="text-sm font-black text-[#0b3970] leading-snug">
                {product.name}
              </h3>
              <p className="text-[11px] text-slate-500 line-clamp-2">
                {product.description}
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between gap-2">
              <div>
                <div className="text-sm font-black text-[#0088ee]">
                  {formatRupiah(product.price)}
                </div>
                <div className="text-[10px] text-slate-400">
                  Stok: {product.stock} {product.unit}
                </div>
              </div>
              <button
                onClick={() => addToCart(product)}
                className="btn-primary rounded-xl px-3 py-2 text-xs inline-flex items-center gap-1"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah
              </button>
            </div>
          </div>
        ))}
      </div>
      )}

      {/* Cart Drawer Modal */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-sky-100 p-4">
              <h2 className="text-lg font-black text-[#0b3970]">
                Keranjang Belanja ({totalItems})
              </h2>
              <button
                onClick={() => setCartOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {cart.length === 0 ? (
                <p className="py-12 text-center text-sm text-slate-500">
                  Keranjang masih kosong. Yuk tambahkan kebutuhan anabul Anda!
                </p>
              ) : (
                <>
                  {cart.map(({ product, quantity }) => (
                    <div
                      key={product.id}
                      className="flex items-center gap-3 rounded-2xl border border-sky-100 p-3"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-50 text-2xl">
                        {product.image_emoji}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-black text-[#0b3970]">
                          {product.name}
                        </p>
                        <p className="text-xs font-bold text-[#0088ee]">
                          {formatRupiah(product.price)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => updateQty(product.id, -1)}
                          className="rounded-lg border border-sky-200 p-1 text-slate-600 hover:bg-sky-50"
                        >
                          {quantity === 1 ? (
                            <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                          ) : (
                            <Minus className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <span className="w-5 text-center text-xs font-black">
                          {quantity}
                        </span>
                        <button
                          onClick={() => updateQty(product.id, 1)}
                          className="rounded-lg border border-sky-200 p-1 text-slate-600 hover:bg-sky-50"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  <form onSubmit={handleCheckout} className="space-y-3 pt-3 border-t border-sky-100">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
                      Data Pemesan
                    </h3>
                    <input
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Nama lengkap *"
                      className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm outline-none focus:border-[#0088ee]"
                    />
                    <input
                      required
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="No. WhatsApp *"
                      className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm outline-none focus:border-[#0088ee]"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setDeliveryMethod("kirim_kurir")}
                        className={cn(
                          "rounded-xl border-2 py-2 text-xs font-bold",
                          deliveryMethod === "kirim_kurir"
                            ? "border-[#0088ee] bg-sky-50 text-[#0b3970]"
                            : "border-sky-100 text-slate-500"
                        )}
                      >
                        Kirim Kurir
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeliveryMethod("ambil_toko")}
                        className={cn(
                          "rounded-xl border-2 py-2 text-xs font-bold",
                          deliveryMethod === "ambil_toko"
                            ? "border-[#0088ee] bg-sky-50 text-[#0b3970]"
                            : "border-sky-100 text-slate-500"
                        )}
                      >
                        Ambil di Toko
                      </button>
                    </div>
                    {deliveryMethod === "kirim_kurir" && (
                      <textarea
                        required
                        rows={2}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Alamat pengiriman *"
                        className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm outline-none focus:border-[#0088ee]"
                      />
                    )}

                    <div className="flex items-center justify-between rounded-2xl bg-[#eaf6ff] p-3">
                      <span className="text-xs font-bold text-slate-600">Total Bayar</span>
                      <span className="text-lg font-black text-[#0b3970]">
                        {formatRupiah(totalAmount)}
                      </span>
                    </div>

                    <button type="submit" className="btn-orange w-full rounded-2xl py-3 text-sm">
                      Checkout Pesanan
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
