"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Layers,
  LayoutDashboard,
  PackageCheck,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import type {
  CategoryRecord,
  GarmentArchetype,
  OrderStatus,
  OrderWithItems,
  ProductWithDetails,
} from "@/types/database";
import { Button } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { useUIStore } from "@/lib/store/ui";
import { cn, formatCurrency, slugify } from "@/lib/utils";

type AdminTab = "overview" | "products" | "categories" | "orders";

const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "tailoring",
  "shipped",
  "delivered",
  "cancelled",
];

export function AdminDashboardClient({
  initialProducts,
  initialCategories,
  initialOrders,
  adminEmail,
  subscriberCount,
}: {
  initialProducts: ProductWithDetails[];
  initialCategories: CategoryRecord[];
  initialOrders: OrderWithItems[];
  adminEmail: string;
  subscriberCount: number;
}) {
  const router = useRouter();
  const pushToast = useUIStore((s) => s.pushToast);

  const [tab, setTab] = useState<AdminTab>("overview");
  const [products, setProducts] = useState(initialProducts);
  const [categories, setCategories] = useState(initialCategories);
  const [orders, setOrders] = useState(initialOrders);
  const [busy, setBusy] = useState(false);

  // Add Product form state
  const [pName, setPName] = useState("");
  const [pSku, setPSku] = useState("");
  const [pPrice, setPPrice] = useState("1850");
  const [pStock, setPStock] = useState("6");
  const [pCategory, setPCategory] = useState(categories[0]?.id ?? "");
  const [pArchetype, setPArchetype] = useState<GarmentArchetype>("trench");
  const [pFinish, setPFinish] = useState("obsidian-wool");
  const [pDescription, setPDescription] = useState("");
  const [pImageUrl, setPImageUrl] = useState("/images/capsule-obsidian.jpg");
  const [pModelUrl, setPModelUrl] = useState("");

  // Add Category form state
  const [cCode, setCCode] = useState("05");
  const [cName, setCName] = useState("");
  const [cSubtitle, setCSubtitle] = useState("");
  const [cPreset, setCPreset] = useState("obsidian");

  // Metrics
  const totalRevenueCents = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.total_cents, 0);
  const totalStockUnits = products.reduce(
    (sum, p) => sum + p.variants.reduce((vs, v) => vs + v.stock_quantity, 0),
    0
  );
  const pendingOrdersCount = orders.filter(
    (o) => o.status === "pending" || o.status === "confirmed"
  ).length;
  const lowStockVariants = products.flatMap((p) =>
    p.variants
      .filter((v) => v.stock_quantity <= 3)
      .map((v) => ({ product: p.name, sku: v.sku, stock: v.stock_quantity }))
  );

  async function handleUpload(
    file: File,
    bucket: "product-images" | "product-models"
  ) {
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("bucket", bucket);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) {
        pushToast({ title: "Upload Failed", description: json.error, tone: "error" });
        return;
      }
      if (bucket === "product-images") {
        setPImageUrl(json.url);
      } else {
        setPModelUrl(json.url);
      }
      pushToast({ title: "Asset Uploaded", description: json.path, tone: "accent" });
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateProduct(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: pName,
          slug: slugify(pName),
          sku: pSku.toUpperCase(),
          category_id: pCategory || null,
          base_price_cents: Math.round(Number(pPrice) * 100),
          stock_quantity: Math.max(0, Math.floor(Number(pStock))),
          model_archetype: pArchetype,
          default_finish: pFinish,
          description: pDescription,
          image_url: pImageUrl,
          model_url: pModelUrl || null,
          featured: true,
          is_active: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        pushToast({ title: "Error", description: json.error, tone: "error" });
        return;
      }
      setPName("");
      setPSku("");
      setPDescription("");
      setPModelUrl("");
      pushToast({ title: "Product Created", description: json.product.name, tone: "accent" });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteProduct(id: string) {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/products?id=${id}`, { method: "DELETE" });
      if (!res.ok) {
        pushToast({ title: "Delete Failed", tone: "error" });
        return;
      }
      setProducts((prev) => prev.filter((p) => p.id !== id));
      pushToast({ title: "Product Removed" });
    } finally {
      setBusy(false);
    }
  }

  async function handleStockChange(variantId: string, nextStock: number) {
    const res = await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ variant_id: variantId, stock_quantity: nextStock }),
    });
    if (!res.ok) {
      pushToast({ title: "Stock Update Failed", tone: "error" });
      return;
    }
    setProducts((prev) =>
      prev.map((p) => ({
        ...p,
        variants: p.variants.map((v) =>
          v.id === variantId ? { ...v, stock_quantity: nextStock } : v
        ),
      }))
    );
    pushToast({ title: "Inventory Updated" });
  }

  async function handleCreateCategory(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: cCode,
          name: cName,
          slug: slugify(cName),
          subtitle: cSubtitle || null,
          environment_preset: cPreset,
          sort_order: categories.length + 1,
          is_active: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        pushToast({ title: "Error", description: json.error, tone: "error" });
        return;
      }
      setCategories((prev) => [...prev, json.category]);
      setCName("");
      setCSubtitle("");
      pushToast({ title: "Category Created", description: json.category.name, tone: "accent" });
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteCategory(id: string) {
    const res = await fetch(`/api/admin/categories?id=${id}`, { method: "DELETE" });
    if (!res.ok) {
      pushToast({ title: "Delete Failed", tone: "error" });
      return;
    }
    setCategories((prev) => prev.filter((c) => c.id !== id));
    pushToast({ title: "Category Removed" });
  }

  async function handleOrderStatus(orderId: string, status: OrderStatus) {
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order_id: orderId, status }),
    });
    if (!res.ok) {
      pushToast({ title: "Status Update Failed", tone: "error" });
      return;
    }
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
    pushToast({ title: "Order Status Updated", description: status });
  }

  return (
    <div className="pt-24 pb-24 bg-alabaster text-ink min-h-screen">
      <div className="khora-container space-y-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-sand-dark pb-6">
          <div className="space-y-2">
            <SectionLabel>Protected Admin Console</SectionLabel>
            <h1 className="font-serif text-4xl sm:text-5xl text-ink">
              Atelier Operations
            </h1>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-subtle">
              Signed in as {adminEmail} · Live Supabase PostgreSQL
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "overview", label: "Overview", icon: LayoutDashboard },
                { id: "products", label: "Products", icon: Box },
                { id: "categories", label: "Capsules", icon: Layers },
                { id: "orders", label: "Orders", icon: PackageCheck },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={cn(
                  "h-10 px-4 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] border cursor-pointer transition-colors",
                  tab === id
                    ? "bg-navy text-alabaster border-navy"
                    : "bg-paper text-ink-muted border-sand-dark hover:border-ink"
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* OVERVIEW */}
        {tab === "overview" && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-paper border border-sand-dark p-6 space-y-2">
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-subtle">
                  Gross Revenue
                </p>
                <p className="font-serif text-4xl text-ink">
                  {formatCurrency(totalRevenueCents)}
                </p>
                <p className="font-mono text-[9px] uppercase text-ink-muted">
                  {orders.length} total orders
                </p>
              </div>
              <div className="bg-paper border border-sand-dark p-6 space-y-2">
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-subtle">
                  Pending Fulfillment
                </p>
                <p className="font-serif text-4xl text-coral">
                  {pendingOrdersCount}
                </p>
                <p className="font-mono text-[9px] uppercase text-ink-muted">
                  Awaiting atelier dispatch
                </p>
              </div>
              <div className="bg-paper border border-sand-dark p-6 space-y-2">
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-subtle">
                  Inventory Units
                </p>
                <p className="font-serif text-4xl text-ink">{totalStockUnits}</p>
                <p className="font-mono text-[9px] uppercase text-ink-muted">
                  Across {products.length} silhouettes
                </p>
              </div>
              <div className="bg-paper border border-sand-dark p-6 space-y-2">
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-subtle">
                  Dispatch Subscribers
                </p>
                <p className="font-serif text-4xl text-ink">{subscriberCount}</p>
                <p className="font-mono text-[9px] uppercase text-ink-muted">
                  Private client list
                </p>
              </div>
            </div>

            {lowStockVariants.length > 0 && (
              <div className="bg-paper border border-sand-dark p-6 space-y-4">
                <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-coral">
                  Low Stock Alerts (≤ 3 units)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {lowStockVariants.map((item) => (
                    <div
                      key={item.sku}
                      className="flex items-center justify-between px-4 py-3 bg-sand/50 border border-sand-dark text-xs"
                    >
                      <div>
                        <p className="font-medium text-ink">{item.product}</p>
                        <p className="font-mono text-[9px] text-ink-subtle">
                          {item.sku}
                        </p>
                      </div>
                      <span className="font-mono text-xs text-coral font-medium">
                        {item.stock} left
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* PRODUCTS & INVENTORY */}
        {tab === "products" && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleCreateProduct}
              className="xl:col-span-4 bg-paper border border-sand-dark p-6 space-y-4"
            >
              <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink flex items-center gap-2">
                <Plus className="w-3.5 h-3.5 text-coral" /> Add Silhouette
              </h2>

              <input
                required
                placeholder="Product Name"
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                className="w-full h-10 px-3 border border-sand-dark text-sm outline-none focus:border-navy"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder="SKU (KH-MT-07)"
                  value={pSku}
                  onChange={(e) => setPSku(e.target.value)}
                  className="h-10 px-3 border border-sand-dark text-sm outline-none focus:border-navy"
                />
                <input
                  required
                  type="number"
                  min={1}
                  placeholder="Price (USD)"
                  value={pPrice}
                  onChange={(e) => setPPrice(e.target.value)}
                  className="h-10 px-3 border border-sand-dark text-sm outline-none focus:border-navy"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <select
                  value={pCategory}
                  onChange={(e) => setPCategory(e.target.value)}
                  className="h-10 px-3 border border-sand-dark text-xs outline-none focus:border-navy"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={0}
                  placeholder="Stock / size"
                  value={pStock}
                  onChange={(e) => setPStock(e.target.value)}
                  className="h-10 px-3 border border-sand-dark text-sm outline-none focus:border-navy"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <select
                  value={pArchetype}
                  onChange={(e) =>
                    setPArchetype(e.target.value as GarmentArchetype)
                  }
                  className="h-10 px-3 border border-sand-dark text-xs outline-none focus:border-navy"
                >
                  <option value="trench">3D: Trench</option>
                  <option value="shell">3D: Shell</option>
                  <option value="cape">3D: Cape</option>
                  <option value="knit">3D: Knit</option>
                  <option value="hoodie">3D: Hoodie</option>
                  <option value="pants">3D: Cargo Pants</option>
                  <option value="jogger">3D: Cargo Joggers</option>
                  <option value="shirt">3D: Overshirt</option>
                  <option value="tee">3D: Crewneck Tee</option>
                  <option value="compression-ss">3D: Compression Tee (SS)</option>
                  <option value="compression-ls">3D: Compression Shirt (LS)</option>
                </select>
                <select
                  value={pFinish}
                  onChange={(e) => setPFinish(e.target.value)}
                  className="h-10 px-3 border border-sand-dark text-xs outline-none focus:border-navy"
                >
                  <option value="obsidian-wool">Obsidian Wool</option>
                  <option value="liquid-chrome">Liquid Chrome</option>
                  <option value="slate-navy">Midnight Navy</option>
                  <option value="crimson-oxide">Coral Oxide</option>
                  <option value="void-slate">Void Slate</option>
                  <option value="cotton-fleece">Washed Cotton Fleece</option>
                  <option value="oxblood-burgundy">Oxblood Burgundy</option>
                  <option value="utility-black">Utility Black Twill</option>
                  <option value="khaki-olive">Khaki Olive Twill</option>
                  <option value="compression-black">Compression Black</option>
                  <option value="navy-jersey">Deep Navy Cotton</option>
                  <option value="heavy-twill">Washed Black Twill</option>
                  <option value="crisp-poplin">Bone Cotton Poplin</option>
                  <option value="olive-earth">Stone Olive</option>
                </select>
              </div>

              <textarea
                required
                minLength={10}
                rows={3}
                placeholder="Editorial product description..."
                value={pDescription}
                onChange={(e) => setPDescription(e.target.value)}
                className="w-full p-3 border border-sand-dark text-sm outline-none focus:border-navy"
              />

              <div className="space-y-2">
                <label className="block font-mono text-[9px] uppercase tracking-[0.18em] text-ink-subtle">
                  Image URL or Upload
                </label>
                <input
                  value={pImageUrl}
                  onChange={(e) => setPImageUrl(e.target.value)}
                  className="w-full h-9 px-3 border border-sand-dark text-xs"
                />
                <label className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.16em] text-navy cursor-pointer hover:text-coral">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Image to Storage</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUpload(f, "product-images");
                    }}
                  />
                </label>
              </div>

              <div className="space-y-2">
                <label className="block font-mono text-[9px] uppercase tracking-[0.18em] text-ink-subtle">
                  Optional GLB/GLTF Model URL
                </label>
                <input
                  value={pModelUrl}
                  placeholder="https://.../garment.glb"
                  onChange={(e) => setPModelUrl(e.target.value)}
                  className="w-full h-9 px-3 border border-sand-dark text-xs"
                />
                <label className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.16em] text-navy cursor-pointer hover:text-coral">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload GLB to Storage</span>
                  <input
                    type="file"
                    accept=".glb,.gltf"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUpload(f, "product-models");
                    }}
                  />
                </label>
              </div>

              <Button
                type="submit"
                variant="primary"
                className="w-full"
                disabled={busy}
              >
                {busy ? "Saving..." : "Create Product"}
              </Button>
            </form>

            <div className="xl:col-span-8 space-y-4">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="bg-paper border border-sand-dark p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-sand-dark pb-3">
                    <div>
                      <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-subtle">
                        {product.sku} · {product.category?.name ?? "Archive"} · 3D:{" "}
                        {product.model_archetype}
                      </p>
                      <h3 className="font-serif text-2xl text-ink">
                        {product.name}
                      </h3>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm text-ink">
                        {formatCurrency(product.base_price_cents)}
                      </span>
                      <button
                        onClick={() => handleDeleteProduct(product.id)}
                        className="p-2 text-ink-subtle hover:text-coral cursor-pointer"
                        aria-label={`Delete ${product.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                    {product.variants.map((v) => (
                      <div
                        key={v.id}
                        className="p-2.5 bg-sand/40 border border-sand-dark space-y-1.5"
                      >
                        <div className="flex items-center justify-between font-mono text-[9px] uppercase">
                          <span className="truncate">{v.color_name.split(" ")[0]}</span>
                          <span className="font-medium">{v.size}</span>
                        </div>
                        <input
                          type="number"
                          min={0}
                          defaultValue={v.stock_quantity}
                          onBlur={(e) => {
                            const next = Number(e.target.value);
                            if (next !== v.stock_quantity) {
                              handleStockChange(v.id, next);
                            }
                          }}
                          className="w-full h-8 px-2 bg-paper border border-sand-dark font-mono text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CATEGORIES */}
        {tab === "categories" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleCreateCategory}
              className="lg:col-span-4 bg-paper border border-sand-dark p-6 space-y-4"
            >
              <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink flex items-center gap-2">
                <Plus className="w-3.5 h-3.5 text-coral" /> Add Capsule
              </h2>
              <div className="grid grid-cols-3 gap-3">
                <input
                  required
                  value={cCode}
                  onChange={(e) => setCCode(e.target.value)}
                  placeholder="05"
                  className="h-10 px-3 border border-sand-dark text-sm"
                />
                <input
                  required
                  value={cName}
                  onChange={(e) => setCName(e.target.value)}
                  placeholder="Capsule Name"
                  className="col-span-2 h-10 px-3 border border-sand-dark text-sm"
                />
              </div>
              <input
                value={cSubtitle}
                onChange={(e) => setCSubtitle(e.target.value)}
                placeholder="Material Subtitle"
                className="w-full h-10 px-3 border border-sand-dark text-sm"
              />
              <select
                value={cPreset}
                onChange={(e) => setCPreset(e.target.value)}
                className="w-full h-10 px-3 border border-sand-dark text-xs"
              >
                <option value="obsidian">Stage: Obsidian</option>
                <option value="chrome">Stage: Chrome</option>
                <option value="atelier">Stage: Atelier</option>
              </select>
              <Button
                type="submit"
                variant="primary"
                className="w-full"
                disabled={busy}
              >
                Create Capsule
              </Button>
            </form>

            <div className="lg:col-span-8 divide-y divide-sand-dark border border-sand-dark bg-paper">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="p-5 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-subtle">
                      {cat.code} · {cat.slug} · Stage: {cat.environment_preset}
                    </p>
                    <h3 className="font-serif text-2xl text-ink">{cat.name}</h3>
                    {cat.subtitle && (
                      <p className="text-xs text-ink-muted">{cat.subtitle}</p>
                    )}
                  </div>
                  <button
                    onClick={() => handleDeleteCategory(cat.id)}
                    className="p-2 text-ink-subtle hover:text-coral cursor-pointer"
                    aria-label={`Delete ${cat.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ORDERS */}
        {tab === "orders" && (
          <div className="bg-paper border border-sand-dark overflow-x-auto">
            {orders.length === 0 ? (
              <p className="p-12 text-center text-sm text-ink-muted">
                No orders recorded yet.
              </p>
            ) : (
              <table className="w-full text-left border-collapse min-w-[760px]">
                <thead>
                  <tr className="border-b border-sand-dark font-mono text-[9px] uppercase tracking-[0.2em] text-ink-subtle bg-sand/40">
                    <th className="py-3.5 px-4">Order</th>
                    <th className="py-3.5 px-4">Client</th>
                    <th className="py-3.5 px-4">Items</th>
                    <th className="py-3.5 px-4">Total</th>
                    <th className="py-3.5 px-4">Payment</th>
                    <th className="py-3.5 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-dark text-xs">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-sand/25">
                      <td className="py-4 px-4 font-mono">
                        <p className="text-ink font-medium">
                          {order.order_number}
                        </p>
                        <p className="text-[9px] text-ink-subtle">
                          {new Date(order.created_at).toLocaleDateString()}
                        </p>
                      </td>
                      <td className="py-4 px-4">
                        <p className="text-ink font-medium">
                          {order.customer_name}
                        </p>
                        <p className="text-ink-muted">{order.guest_email}</p>
                        <p className="text-ink-subtle">{order.customer_phone}</p>
                      </td>
                      <td className="py-4 px-4 text-ink-muted">
                        {order.items.length} line(s)
                      </td>
                      <td className="py-4 px-4 font-mono text-ink">
                        {formatCurrency(order.total_cents, order.currency)}
                      </td>
                      <td className="py-4 px-4 font-mono uppercase text-[10px]">
                        {order.payment_method} / {order.payment_status}
                      </td>
                      <td className="py-4 px-4">
                        <select
                          value={order.status}
                          onChange={(e) =>
                            handleOrderStatus(
                              order.id,
                              e.target.value as OrderStatus
                            )
                          }
                          className="h-8 px-2 border border-sand-dark bg-paper font-mono text-[10px] uppercase"
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
