"use client";

import { useState, useEffect, useRef } from "react";

import type { Product, Review, ReviewStatus, HeroSlide } from "@/lib/types";
import {
  loadAdminDataFS, saveAdminDataFS, onAdminDataChange, type AdminData,
  loadOrdersFS, saveOrderFS, updateOrderFS, onOrdersChange, type Order, type OrderItem, type OrderStatus,
  loadReviewsFS, addReviewFS, updateReviewFS, deleteReviewFS, onReviewsChange,
  loadPromosFS, savePromoFS, deletePromoFS, type PromoCode,
  loadProductsFS, loadCategoriesFS, saveCategoriesFS,
  loadAllowedAdminsFS, saveAllowedAdminsFS, onAllowedAdminsChange,
  onHeroSlidesChange, saveHeroSlideFS, deleteHeroSlideFS,
} from "@/lib/firestore";
import { DEFAULT_HERO_SLIDES } from "@/lib/heroSlides";
import { getFirebaseAuth } from "@/lib/firebase";
import VideoManager from "./VideoManager";
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  type User,
} from "firebase/auth";

// ── Types (still needed locally) ──────────────────────────────────────────────
type DiscountType = "percent" | "fixed";

// ── CSV helpers ────────────────────────────────────────────────────────────────
function csvEscape(v: unknown): string {
  const s = String(v ?? "");
  return s.includes(",") || s.includes('"') || s.includes("\n") ? `"${s.replace(/"/g, '""')}"` : s;
}
function downloadCSV(filename: string, rows: unknown[][]) {
  const content = rows.map(r => r.map(csvEscape).join(",")).join("\n");
  const blob = new Blob([content], { type: "text/csv" });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement("a"); a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

function exportProductsCSV(prods: Product[]) {
  const header = ["ID","Name","Category","Price","Original Price","Badge","Rating","Reviews","Stock","Description"];
  const rows   = prods.map(p => [p.id, p.name, p.category, p.price, p.originalPrice ?? "", p.badge ?? "", p.rating, p.reviews, p.quantity, p.description]);
  downloadCSV("kb_products.csv", [header, ...rows]);
}

function exportOrdersCSV(orders: Order[]) {
  const header = ["Order ID","Date","Customer","Email","Phone","Address","City","State","ZIP","Items","Total","Status","Tracking","Notes"];
  const rows   = orders.map(o => [
    o.id, o.date, o.customer.name, o.customer.email, o.customer.phone,
    o.customer.address, o.customer.city, o.customer.state, o.customer.zip,
    o.items.map(i => `${i.qty}x ${i.name}`).join(" | "),
    o.total, o.status, o.tracking ?? "", o.notes ?? "",
  ]);
  downloadCSV("kb_orders.csv", [header, ...rows]);
}

function exportReviewsCSV(reviews: Review[]) {
  const header = ["ID","Date","Product ID","Product","Author","Email","Rating","Title","Review","Status","Reply"];
  const rows   = reviews.map(r => [r.id, r.date, r.productId, r.productName, r.author, r.email, r.rating, r.title, r.body, r.status, r.reply ?? ""]);
  downloadCSV("kb_reviews.csv", [header, ...rows]);
}

function mergeAll(d: AdminData, prods: Product[]): Product[] {
  const base = prods.filter((p: Product) => !d.deleted.includes(p.id)).map((p: Product) => ({ ...p, ...(d.overrides[p.id] ?? {}) }));
  return [...base, ...d.added];
}

// ── Misc constants ─────────────────────────────────────────────────────────────
const BLANK: Omit<Product, "id"> = { name:"", category:"Women's Bags", price:0, originalPrice:undefined, image:"", images:[], description:"", badge:undefined, rating:4.5, reviews:0, quantity:100, sortOrder:0 };

const BLANK_HERO: Omit<HeroSlide, "id"> = {
  badge:"", title:"", highlight:"", desc:"",
  cta:{ label:"Shop Now", href:"/products" }, secondary:{ label:"View All", href:"/products" },
  image:"", bg:"from-rose-50 via-white to-pink-50", active:true,
};
const HERO_BG_PRESETS = [
  "from-rose-50 via-white to-pink-50",
  "from-blue-50 via-white to-indigo-50",
  "from-amber-50 via-white to-orange-50",
  "from-green-50 via-white to-teal-50",
  "from-zinc-100 via-white to-zinc-50",
];

const BADGE_STYLES: Record<string, string> = { Hot:"bg-red-100 text-red-600", New:"bg-blue-100 text-blue-600", Sale:"bg-amber-100 text-amber-600", Popular:"bg-purple-100 text-purple-600" };

const STATUS_STYLES: Record<OrderStatus, string> = {
  Pending:"bg-amber-100 text-amber-700 w-24 inline-block text-center", Processing:"bg-blue-100 text-blue-700 w-24 inline-block text-center",
  Shipped:"bg-purple-100 text-purple-700 w-24 inline-block text-center", Delivered:"bg-green-100 text-green-700 w-24 inline-block text-center", Cancelled:"bg-red-100 text-red-600 w-24 inline-block text-center",
};
const REV_STATUS_STYLES: Record<ReviewStatus, string> = {
  Pending:"bg-amber-100 text-amber-700", Approved:"bg-green-100 text-green-700", Rejected:"bg-red-100 text-red-600",
};

const STATUS_FLOW: OrderStatus[] = ["Pending","Processing","Shipped","Delivered","Cancelled"];
const fmt = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month:"short", day:"numeric", year:"numeric" });
const Stars = ({ n }: { n: number }) => <span className="text-amber-400 text-sm">{"★".repeat(n)}{"☆".repeat(5-n)}</span>;

// ── Admin panel ────────────────────────────────────────────────────────────────
type Page = "dashboard"|"products"|"add"|"orders"|"order-detail"|"reviews"|"settings"|"stock"|"videos";

export default function AdminPanel() {
  const [authed, setAuthed]     = useState(false);
  const [user, setUser]         = useState<User | null>(null);
  const [email, setEmail]       = useState("");
  const [pw, setPw]             = useState("");
  const [authError, setAuthError] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [authLoading, setAuthLoading]     = useState(true);

  // Admin whitelist (loaded from Firestore)
  const [allowedAdmins, setAllowedAdmins] = useState<string[]>([]);
  const [newAdminEmail, setNewAdminEmail] = useState("");

  // Products
  const [firestoreProds, setFirestoreProds] = useState<Product[]>([]);
  const [prodData, setProdData]       = useState<AdminData>({ overrides:{}, added:[], deleted:[], hidden:[] });
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [search, setSearch]           = useState(""); const [catFilter, setCatFilter] = useState("All");
  const [prodPage, setProdPage]       = useState(1);
  const [visFilter, setVisFilter]     = useState<"All"|"Visible"|"Hidden">("All");
  const [stockFilter, setStockFilter]     = useState<"All"|"In Stock"|"Low Stock"|"Out of Stock">("All");
  const [stockSearch, setStockSearch]     = useState("");
  const [stockPage, setStockPage]         = useState(1);
  const [stockQtyOp, setStockQtyOp]       = useState<"off"|"lt"|"lte"|"gt"|"gte">("off");
  const [stockQtyVal, setStockQtyVal]     = useState(10);
  const [editingQty, setEditingQty]       = useState<number|null>(null);
  const [editingQtyVal, setEditingQtyVal] = useState("");
  const [editing, setEditing]         = useState<Product|null>(null);
  const [form, setForm]               = useState<Omit<Product,"id">>(BLANK);
  const [imgMode, setImgMode]         = useState<"url"|"upload">("url");
  const [extraImgUrl, setExtraImgUrl] = useState("");
  const [deleteId, setDeleteId]       = useState<number|null>(null);
  const fileRef      = useRef<HTMLInputElement>(null);
  const extraFileRef = useRef<HTMLInputElement>(null);

  // Orders
  const [orders, setOrders]               = useState<Order[]>([]);
  const [orderSearch, setOrderSearch]     = useState("");
  const [orderFilter, setOrderFilter]     = useState<OrderStatus|"All">("All");
  const [orderPage, setOrderPage]         = useState(1);
  const [selOrder, setSelOrder]           = useState<Order|null>(null);
  const [trackingInput, setTrackingInput] = useState("");
  const [notesInput, setNotesInput]       = useState("");

  // Reviews
  const [reviews, setReviews]             = useState<Review[]>([]);
  const [revFilter, setRevFilter]         = useState<ReviewStatus|"All">("All");
  const [revSearch, setRevSearch]         = useState("");
  const [revPage, setRevPage]             = useState(1);
  const [selReview, setSelReview]         = useState<Review|null>(null);
  const [replyInput, setReplyInput]       = useState("");

  // Custom categories
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [categoryMeta, setCategoryMeta]         = useState<Record<string, {image:string, desc:string, media?:string[]}>>({});
  const [catMgrInput, setCatMgrInput]           = useState("");
  const [catMgrImage, setCatMgrImage]           = useState("");
  const [catMgrDesc, setCatMgrDesc]             = useState("");
  const [catMgrMedia, setCatMgrMedia]           = useState<string[]>([]);
  const [catMgrEditing, setCatMgrEditing]       = useState<string|null>(null);
  const [catMgrEditVal, setCatMgrEditVal]       = useState("");
  const [catMgrEditImage, setCatMgrEditImage]   = useState("");
  const [catMgrEditDesc, setCatMgrEditDesc]     = useState("");
  const [catMgrEditMedia, setCatMgrEditMedia]   = useState<string[]>([]);
  const [deleteCatId, setDeleteCatId]           = useState<string|null>(null);
  
  const catFileRef = useRef<HTMLInputElement>(null);
  const catEditFileRef = useRef<HTMLInputElement>(null);
  const heroFileRef  = useRef<HTMLInputElement>(null);

  // Promos
  const [promos, setPromos]               = useState<PromoCode[]>([]);
  const [promoModal, setPromoModal]       = useState(false);
  const [editPromo, setEditPromo]         = useState<PromoCode|null>(null);
  const [promoForm, setPromoForm]         = useState<Omit<PromoCode,"id">>({
    code:"", description:"", type:"percent", value:0, minOrder:undefined,
    startAt:"", expiresAt:"", active:true,
  });
  const [promoFilter, setPromoFilter]     = useState<"All"|"Active"|"Scheduled"|"Expired"|"Inactive">("All");
  const [promoSearch, setPromoSearch]     = useState("");
  const [promoPage, setPromoPage]         = useState(1);

  // Hero Slides
  const [heroSlides, setHeroSlides]     = useState<HeroSlide[]>([]);
  const [heroModal, setHeroModal]       = useState(false);
  const [editHero, setEditHero]         = useState<HeroSlide|null>(null);
  const [heroForm, setHeroForm]         = useState<Omit<HeroSlide,"id">>(BLANK_HERO);
  const [deleteHeroId, setDeleteHeroId] = useState<number|null>(null);

  // Nav + toast
  const [page, setPage] = useState<Page>("dashboard");
  const [toast, setToast] = useState("");

  useEffect(() => { /* sessionStorage removed — using Firebase auth only */ }, []);
  useEffect(() => {
    if (!authed) return;

    // ── Firestore real-time listeners ──────────────────────────────────────
    let fsProds: Product[] = [];
    loadProductsFS().then((ps: Product[]) => { fsProds = ps; setFirestoreProds(ps); }).catch(console.error);

    const unsubAdmin = onAdminDataChange((d: AdminData) => {
      setProdData(d);
      setAllProducts(mergeAll(d, fsProds));
    });

    const unsubOrders = onOrdersChange(os => setOrders(os));
    const unsubReviews = onReviewsChange(rs => setReviews(rs));

    // ── Promos ─────────────────────
    loadPromosFS().then(setPromos).catch(console.error);

    // --- Hero Slides (real-time) ---
    const unsubHero = onHeroSlidesChange(slides => setHeroSlides(slides));

    // ── Categories ────────────────────────────────
    loadCategoriesFS().then((state) => {
      setCustomCategories(state.list);
      setCategoryMeta(state.meta);
    }).catch(console.error);

    // ── Admin whitelist (real-time) ───────────────
    const unsubAdmins = onAllowedAdminsChange(emails => setAllowedAdmins(emails));

    return () => { unsubAdmin(); unsubOrders(); unsubReviews(); unsubAdmins(); unsubHero(); };
  }, [authed]);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 3000); };
  const savePromos = async (list: PromoCode[]) => {
    setPromos(list);
    for (const p of list) await savePromoFS(p);
  };
  const saveCustomCats = async (list: string[], metaObj: Record<string, {image:string, desc:string, media?:string[]}> = categoryMeta) => {
    setCustomCategories(list);
    setCategoryMeta(metaObj);
    await saveCategoriesFS({ list, meta: metaObj });
  };
  const addCustomCat = () => {
    const v = catMgrInput.trim();
    if (!v) return;
    if (customCategories.map(c=>c.toLowerCase()).includes(v.toLowerCase())) { showToast("Category already exists."); return; }
    const newMeta = { ...categoryMeta, [v]: { image: catMgrImage.trim(), desc: catMgrDesc.trim() || "View products", media: catMgrMedia } };
    saveCustomCats([...customCategories, v], newMeta);
    setCatMgrInput(""); setCatMgrImage(""); setCatMgrDesc(""); setCatMgrMedia([]);
    showToast(`Category "${v}" added.`);
  };
  const deleteCustomCat = (cat: string) => {
    const newMeta = { ...categoryMeta };
    delete newMeta[cat];
    saveCustomCats(customCategories.filter(c=>c!==cat), newMeta);
    setDeleteCatId(null);
    showToast("Category deleted.");
  };
  const startEditCat = (cat: string) => {
    setCatMgrEditing(cat);
    setCatMgrEditVal(cat);
    const meta = categoryMeta[cat] || {};
    setCatMgrEditImage(meta?.image || "");
    setCatMgrEditDesc(meta?.desc || "");
    setCatMgrEditMedia(meta?.media || []);
  };
  const saveEditCat = () => {
    if (!catMgrEditing) return;
    const v = catMgrEditVal.trim();
    if (!v) { setCatMgrEditing(null); return; }
    const allCats = customCategories.filter(c=>c!==catMgrEditing);
    if (v !== catMgrEditing && allCats.map(c=>c.toLowerCase()).includes(v.toLowerCase())) { showToast("Name already exists."); return; }
    const newMeta = { ...categoryMeta };
    if (v !== catMgrEditing) delete newMeta[catMgrEditing];
    newMeta[v] = { image: catMgrEditImage.trim(), desc: catMgrEditDesc.trim() || "View products", media: catMgrEditMedia };
    saveCustomCats(customCategories.map(c=>c===catMgrEditing?v:c), newMeta);
    setCatMgrEditing(null);
    showToast(`Category "${v}" updated.`);
  };

  const handleCatImgUpload = (e: React.ChangeEvent<HTMLInputElement>, isEdit: boolean) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file, index) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          if (index === 0) {
            if (isEdit) setCatMgrEditImage(ev.target.result as string);
            else setCatMgrImage(ev.target.result as string);
          } else {
            if (isEdit) setCatMgrEditMedia(prev => [...prev, ev.target!.result as string]);
            else setCatMgrMedia(prev => [...prev, ev.target!.result as string]);
          }
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  const handleCatMediaUpload = (e: React.ChangeEvent<HTMLInputElement>, isEdit: boolean) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          if (isEdit) setCatMgrEditMedia(prev => [...prev, ev.target!.result as string]);
          else setCatMgrMedia(prev => [...prev, ev.target!.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  const openAddPromo = () => {
    setEditPromo(null);
    setPromoForm({ code:"", description:"", type:"percent", value:0, minOrder:undefined, startAt:"", expiresAt:"", active:true });
    setPromoModal(true);
  };
  const openEditPromo = (p: PromoCode) => {
    setEditPromo(p);
    setPromoForm({ code:p.code, description:p.description, type:p.type, value:p.value, minOrder:p.minOrder,
      startAt:p.startAt??"", expiresAt:p.expiresAt??"", active:p.active });
    setPromoModal(true);
  };
  const handleSavePromo = () => {
    if (!promoForm.code.trim()) { showToast("Code is required."); return; }
    if (promoForm.value <= 0)   { showToast("Value must be > 0."); return; }
    const code = promoForm.code.trim().toUpperCase();
    if (editPromo) {
      savePromos(promos.map(p => p.id===editPromo.id ? { ...promoForm, code, id:editPromo.id } : p));
      showToast("Promo updated.");
    } else {
      const id = "p" + Date.now();
      savePromos([...promos, { ...promoForm, code, id }]);
      showToast("Promo created.");
    }
    setPromoModal(false);
  };
  const deletePromo = (id: string) => { savePromos(promos.filter(p=>p.id!==id)); showToast("Promo deleted."); };
  const togglePromo = (id: string) => savePromos(promos.map(p=>p.id===id?{...p,active:!p.active}:p));

  // Promo status helper
  const promoStatus = (p: PromoCode): "Scheduled"|"Active"|"Expired"|"Inactive" => {
    const now = new Date();
    if (!p.active) return "Inactive";
    if (p.startAt && new Date(p.startAt) > now) return "Scheduled";
    if (p.expiresAt && new Date(p.expiresAt) < now) return "Expired";
    return "Active";
  };

  // --- Hero slide helpers ---
  const openAddHero  = () => { setEditHero(null); setHeroForm(BLANK_HERO); setHeroModal(true); };
  const openEditHero = (s: HeroSlide) => {
    setEditHero(s);
    setHeroForm({
      badge: s.badge, title: s.title, highlight: s.highlight, desc: s.desc,
      cta: { ...s.cta }, secondary: s.secondary ? { ...s.secondary } : undefined,
      image: s.image, bg: s.bg || HERO_BG_PRESETS[0], active: s.active !== false,
    });
    setHeroModal(true);
  };
  const handleHeroImgFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setHeroForm(f => ({ ...f, image: reader.result as string }));
    reader.readAsDataURL(file);
  };
  const handleSaveHero = async () => {
    if (!heroForm.title.trim() || !heroForm.highlight.trim()) { showToast("Title and highlight are required."); return; }
    if (!heroForm.image.trim()) { showToast("Image is required (URL or upload)."); return; }
    const nextId = editHero ? editHero.id : (heroSlides.length ? Math.max(...heroSlides.map(s => s.id)) + 1 : 1);
    const toSave: HeroSlide = { ...heroForm, secondary: (heroForm.secondary && heroForm.secondary.label.trim()) ? heroForm.secondary : undefined, id: nextId };
    if (!toSave.secondary) delete toSave.secondary;
    await saveHeroSlideFS(toSave);
    showToast(editHero ? "Slide updated." : "Slide created.");
    setHeroModal(false);
  };
  const toggleHero = async (s: HeroSlide) => {
    await saveHeroSlideFS({ ...s, active: !(s.active !== false) });
    showToast(s.active !== false ? "Slide hidden from storefront." : "Slide is now visible.");
  };
  const removeHero = async (id: number) => { await deleteHeroSlideFS(id); setDeleteHeroId(null); showToast("Slide deleted."); };
  const seedHeroDefaults = async () => {
    for (const s of DEFAULT_HERO_SLIDES) await saveHeroSlideFS(s);
    showToast("Default slides loaded - now fully editable.");
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(getFirebaseAuth(), async (u) => {
      if (u) {
        // Fetch latest whitelist from Firestore at login time
        const admins = await loadAllowedAdminsFS();
        setAllowedAdmins(admins);
        if (u.email && admins.map(e => e.toLowerCase()).includes(u.email.toLowerCase())) {
          setUser(u);
          setAuthed(true);
        } else {
          await signOut(getFirebaseAuth());
          setUser(null);
          setAuthed(false);
          setAuthError("Unauthorized: You do not have admin privileges.");
        }
      } else {
        setUser(null);
        setAuthed(false);
      }
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  const handleResetPassword = async () => {
    setAuthError("");
    if (!email.trim()) {
      setAuthError("Please enter your email to reset password.");
      return;
    }
    try {
      const { sendPasswordResetEmail } = await import("firebase/auth");
      await sendPasswordResetEmail(getFirebaseAuth(), email.trim());
      showToast("Password reset email sent! Check your inbox.");
    } catch (err: any) {
      setAuthError(err.message || "Failed to send reset email.");
    }
  };

  const handleAuth = async () => {
    setAuthError("");
    if (!email.trim() || !pw.trim()) {
      setAuthError("Email and password are required.");
      return;
    }
    try {
      // Always fetch latest whitelist from Firestore before checking
      const latestAdmins = await loadAllowedAdminsFS();
      if (!latestAdmins.map(e => e.toLowerCase()).includes(email.trim().toLowerCase())) {
        setAuthError("Unauthorized: This email is not permitted as admin.");
        return;
      }
      if (isRegistering) {
        await createUserWithEmailAndPassword(getFirebaseAuth(), email.trim(), pw.trim());
        showToast("Admin account created & signed in!");
      } else {
        await signInWithEmailAndPassword(getFirebaseAuth(), email.trim(), pw.trim());
        showToast("Signed in successfully!");
      }
    } catch (err: any) {
      if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password" || err.code === "auth/user-not-found") {
        setAuthError("Invalid email or password.");
      } else if (err.code === "auth/email-already-in-use") {
        setAuthError("An account with this email already exists.");
      } else if (err.code === "auth/weak-password") {
        setAuthError("Password should be at least 6 characters.");
      } else {
        setAuthError(err.message || "Authentication failed.");
      }
    }
  };

  const handleLogout = async () => {
    await signOut(getFirebaseAuth());
    showToast("Signed out.");
  };

  // Product helpers
  const updateProd = (d: AdminData) => { setProdData(d); saveAdminDataFS(d); setAllProducts(mergeAll(d, firestoreProds)); };
  const openAdd  = () => { setEditing(null); setForm(BLANK); setImgMode("url"); setExtraImgUrl(""); setPage("add"); };
  const openEdit = (p: Product) => { setEditing(p); setForm({...p, images: p.images ?? []}); setImgMode("url"); setExtraImgUrl(""); setPage("add"); };
  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const r = new FileReader(); r.onload = () => setForm(f => ({...f, image: r.result as string})); r.readAsDataURL(file);
  };
  const handleExtraFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    Array.from(files).forEach(file => {
      const r = new FileReader(); 
      r.onload = () => {
        const url = r.result as string;
        setForm(f => ({...f, images: [...(f.images ?? []), url]}));
      }; 
      r.readAsDataURL(file);
    });
    e.target.value = "";
  };
  const addExtraUrl = () => {
    const url = extraImgUrl.trim(); if (!url) return;
    setForm(f => ({...f, images: [...(f.images ?? []), url]}));
    setExtraImgUrl("");
  };
  const removeExtraImg = (idx: number) => setForm(f => ({...f, images: (f.images ?? []).filter((_,i) => i !== idx)}));
  const handleSaveProd = () => {
    if (!form.name.trim()||!form.price){ showToast("Name and price required."); return; }
    if (editing){
      if (firestoreProds.some((p: Product) => p.id===editing.id)) updateProd({...prodData, overrides:{...prodData.overrides,[editing.id]:form}});
      else updateProd({...prodData, added:prodData.added.map(p=>p.id===editing.id?{...form,id:editing.id}:p)});
    } else {
      const newId = Math.max(...allProducts.map(p=>p.id),1000)+1;
      updateProd({...prodData, added:[...prodData.added,{...form,id:newId,sortOrder:form.sortOrder??0}]});
    }
    showToast(editing?"Product updated.":"Product added."); setPage("products"); setEditing(null);
  };
  const handleDeleteProd = (id: number) => {
    if (firestoreProds.some((p: Product) => p.id===id)) updateProd({...prodData, deleted:[...prodData.deleted,id]});
    else updateProd({...prodData, added:prodData.added.filter(p=>p.id!==id)});
    setDeleteId(null); showToast("Product deleted.");
  };
  const handleToggleHideProd = (id: number) => {
    const hidden = prodData.hidden || [];
    if (hidden.includes(id)) updateProd({...prodData, hidden: hidden.filter(h=>h!==id)});
    else updateProd({...prodData, hidden: [...hidden, id]});
    showToast(hidden.includes(id) ? "Product unhidden." : "Product hidden from store.");
  };

  // Order helpers
  const setOrderStatus = async (id: string, status: OrderStatus) => {
    await updateOrderFS(id, { status });
    if (selOrder?.id===id) setSelOrder(p=>p?{...p,status}:null);
    showToast(`Order ${id} → ${status}`);
  };
  const saveOrderDetails = async () => {
    if (!selOrder) return;
    await updateOrderFS(selOrder.id, { tracking: trackingInput||undefined, notes: notesInput||undefined });
    setSelOrder(p=>p?{...p,tracking:trackingInput||undefined,notes:notesInput||undefined}:null);
    showToast("Order updated.");
  };
  const openOrder = (o: Order) => { setSelOrder(o); setTrackingInput(o.tracking??""); setNotesInput(o.notes??""); setPage("order-detail"); };

  // Review helpers
  const setRevStatus = async (id: string, status: ReviewStatus) => {
    await updateReviewFS(id, { status });
    if (selReview?.id===id) setSelReview(p=>p?{...p,status}:null);
    showToast(`Review ${status.toLowerCase()}.`);
  };
  const saveReply = async () => {
    if (!selReview) return;
    await updateReviewFS(selReview.id, { reply: replyInput||undefined });
    setSelReview(p=>p?{...p,reply:replyInput||undefined}:null);
    showToast("Reply saved.");
  };
  const deleteReview = async (id: string) => {
    await deleteReviewFS(id);
    if (selReview?.id===id){ setSelReview(null); setPage("reviews"); }
    showToast("Review deleted.");
  };

  // Computed
  const allCategories = ["All", ...customCategories];
  const filteredProductsAll = allProducts.filter(p=>{
    if (catFilter!=="All" && p.category!==catFilter) return false;
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (visFilter==="Hidden" && !prodData.hidden?.includes(p.id)) return false;
    if (visFilter==="Visible" && prodData.hidden?.includes(p.id)) return false;
    return true;
  });
  const totalProdPages = Math.max(1, Math.ceil(filteredProductsAll.length / 15));
  const filteredProducts = filteredProductsAll.slice((prodPage - 1) * 15, prodPage * 15);
  const filteredOrdersAll  = orders.filter(o=>(orderFilter==="All"||o.status===orderFilter)&&(!orderSearch||o.id.toLowerCase().includes(orderSearch.toLowerCase())||o.customer.name.toLowerCase().includes(orderSearch.toLowerCase())||o.customer.email.toLowerCase().includes(orderSearch.toLowerCase())));
  const totalOrderPages = Math.max(1, Math.ceil(filteredOrdersAll.length / 10));
  const filteredOrders  = filteredOrdersAll.slice((orderPage - 1) * 10, orderPage * 10);
  const filteredReviewsAll = reviews.filter(r=>(revFilter==="All"||r.status===revFilter)&&(!revSearch||r.author.toLowerCase().includes(revSearch.toLowerCase())||r.productName.toLowerCase().includes(revSearch.toLowerCase())));
  const totalRevPages = Math.max(1, Math.ceil(filteredReviewsAll.length / 10));
  const filteredReviews = filteredReviewsAll.slice((revPage - 1) * 10, revPage * 10);
  const filteredPromosAll = promos.filter(p=>{
    if (promoFilter !== "All" && promoStatus(p) !== promoFilter) return false;
    if (promoSearch && !p.code.toLowerCase().includes(promoSearch.toLowerCase()) && !p.description.toLowerCase().includes(promoSearch.toLowerCase())) return false;
    return true;
  });
  const totalPromoPages = Math.max(1, Math.ceil(filteredPromosAll.length / 6));
  const paginatedPromos = filteredPromosAll.slice((promoPage - 1) * 6, promoPage * 6);

  const stats = {
    products: allProducts.length,
    orders:   orders.length,
    pending:  orders.filter(o=>o.status==="Pending").length,
    revenue:  orders.filter(o=>o.status!=="Cancelled").reduce((s,o)=>s+o.total,0),
    pendingRevs: reviews.filter(r=>r.status==="Pending").length,
  };

  // ── KB Icon ────────────────────────────────────────────────────────────────
  const KBIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" className="w-8 h-8 flex-shrink-0">
      <rect width="32" height="32" rx="7" fill="#f43f5e"/><rect x="16" width="16" height="32" fill="#18181b"/>
      <text x="2" y="23" fontFamily="Arial Black, Arial, sans-serif" fontSize="15" fontWeight="900" fill="white">K</text>
      <text x="17" y="23" fontFamily="Arial Black, Arial, sans-serif" fontSize="15" fontWeight="900" fill="white">B</text>
    </svg>
  );

  // ── Sidebar nav item ───────────────────────────────────────────────────────
  const NavBtn = ({ k, label, icon, badge }: { k: Page; label: string; icon: string; badge?: number }) => (
    <button onClick={() => setPage(k)}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${(page===k||(page==="add"&&k==="products")||(page==="order-detail"&&k==="orders"))?"bg-rose-50 text-rose-600":"text-zinc-600 hover:bg-zinc-50"}`}>
      <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icon}/></svg>
      {label}
      {!!badge && <span className="ml-auto bg-amber-400 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">{badge}</span>}
    </button>
  );

  // ── LOGIN ──────────────────────────────────────────────────────────────────
  if (authLoading) return (
    <div className="fixed inset-0 z-[100] bg-zinc-900 flex items-center justify-center">
      <div className="text-center text-white space-y-3">
        <svg className="w-10 h-10 animate-spin text-rose-500 mx-auto" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p className="text-sm font-medium text-zinc-400">Verifying session...</p>
      </div>
    </div>
  );

  if (!authed) return (
    <div className="fixed inset-0 z-[100] bg-zinc-900 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl p-8 w-full max-w-sm shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" className="w-11 h-11 flex-shrink-0">
            <rect width="32" height="32" rx="7" fill="#f43f5e"/><rect x="16" width="16" height="32" fill="#18181b"/>
            <text x="2" y="23" fontFamily="Arial Black, Arial, sans-serif" fontSize="15" fontWeight="900" fill="white">K</text>
            <text x="17" y="23" fontFamily="Arial Black, Arial, sans-serif" fontSize="15" fontWeight="900" fill="white">B</text>
          </svg>
          <div>
            <p className="font-bold text-zinc-900 text-lg leading-tight">KB Admin Panel</p>
            <p className="text-xs text-zinc-400">Firebase Authenticated</p>
          </div>
        </div>

        <h3 className="font-bold text-zinc-800 text-base mb-4">
          {isRegistering ? "Create Admin Account" : "Sign In to Dashboard"}
        </h3>

        <div className="space-y-3.5 mb-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Admin Email</label>
            <input
              type="email"
              value={email}
              onChange={e => { setEmail(e.target.value); setAuthError(""); }}
              onKeyDown={e => e.key === "Enter" && handleAuth()}
              placeholder="admin@kareembaksh.com"
              className="w-full border border-zinc-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-600 mb-1">Password</label>
            <input
              type="password"
              value={pw}
              onChange={e => { setPw(e.target.value); setAuthError(""); }}
              onKeyDown={e => e.key === "Enter" && handleAuth()}
              placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
              className="w-full border border-zinc-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
          </div>
        </div>

        {authError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl">
            <p className="text-xs font-medium text-red-600 leading-snug">{authError}</p>
          </div>
        )}

        <button
          onClick={handleAuth}
          className="w-full bg-rose-500 hover:bg-rose-600 text-white font-bold py-3 rounded-xl transition-colors text-sm shadow-md shadow-rose-200"
        >
          {isRegistering ? "Create & Sign In" : "Sign In"}
        </button>

        <div className="mt-4 text-center space-y-3">
          <button
            onClick={() => { setIsRegistering(!isRegistering); setAuthError(""); }}
            className="text-xs text-rose-500 font-semibold hover:underline block w-full"
          >
            {isRegistering ? "Already have an admin account? Sign In" : "First time? Create Admin Account"}
          </button>
          {!isRegistering && (
            <button
              onClick={handleResetPassword}
              className="text-xs text-zinc-500 font-medium hover:text-zinc-700 hover:underline block w-full"
            >
              Forgot Password?
            </button>
          )}
        </div>
      </div>
    </div>
  );

  // ── LAYOUT ─────────────────────────────────────────────────────────────────
  return (
    <div className="fixed inset-0 z-[100] bg-zinc-50 flex flex-col overflow-hidden">

      {/* Header */}
      <header className="bg-zinc-900 text-white px-6 py-3 flex items-center justify-between z-30">
        <div className="flex items-center gap-3"><KBIcon/><span className="font-bold text-base">KB Admin Panel</span></div>
        <div className="flex items-center gap-5 text-sm">
          <span className="text-xs text-zinc-400 font-mono hidden sm:inline">{user?.email}</span>
          <a href="/" target="_blank" className="text-zinc-400 hover:text-white transition-colors">View Store â†—</a>
          <button onClick={handleLogout} className="text-zinc-400 hover:text-white transition-colors">Sign Out</button>
        </div>
      </header>

      {/* Toast */}
      {toast&&<div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-zinc-900 text-white text-sm px-5 py-2.5 rounded-full shadow-lg">{toast}</div>}

      <div className="flex flex-1 overflow-hidden">

        {/* Sidebar */}
        <aside className="w-56 bg-white border-r border-zinc-200 flex-shrink-0 hidden md:flex flex-col pt-6 pb-4 px-3 overflow-y-auto">
          <nav className="space-y-1">
            <NavBtn k="dashboard" label="Dashboard"  icon="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
            <NavBtn k="videos"   label="Videos"      icon="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/>
            <NavBtn k="products" label="Products"    icon="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/>
            <NavBtn k="stock"    label="Stock Manager" icon="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
            <NavBtn k="orders"   label="Orders"      icon="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" badge={stats.pending||undefined}/>
            <NavBtn k="reviews"  label="Reviews"     icon="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" badge={stats.pendingRevs||undefined}/>
            <NavBtn k="settings" label="Settings"    icon="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
          </nav>

          <div className="mt-auto space-y-1 pt-4 border-t border-zinc-100">
            <button onClick={()=>exportProductsCSV(allProducts)} className="w-full flex items-center gap-2 px-3 py-2 text-xs text-zinc-500 hover:text-zinc-800 hover:bg-zinc-50 rounded-lg transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
              Export Products CSV
            </button>
            <button onClick={()=>exportOrdersCSV(orders)} className="w-full flex items-center gap-2 px-3 py-2 text-xs text-zinc-500 hover:text-zinc-800 hover:bg-zinc-50 rounded-lg transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
              Export Orders CSV
            </button>
            <button onClick={()=>exportReviewsCSV(reviews)} className="w-full flex items-center gap-2 px-3 py-2 text-xs text-zinc-500 hover:text-zinc-800 hover:bg-zinc-50 rounded-lg transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
              Export Reviews CSV
            </button>
            <button onClick={()=>{updateProd({overrides:{},added:[],deleted:[],hidden:[]});showToast("Products reset.");}} className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
              Reset to Defaults
            </button>
          </div>
        </aside>

        {/* Main */}
        <main className={`flex-1 flex flex-col min-h-0 p-4 pb-20 md:p-6 md:pb-6 ${["products","orders","reviews","stock"].includes(page) ? "overflow-hidden" : "overflow-auto"}`}>

          {/* ── DASHBOARD ─────────────────────────────────────────────── */}
          {page==="dashboard"&&(
            <div className="space-y-6">
              {/* Page title */}
              <div>
                <h2 className="text-xl font-bold text-zinc-900">Dashboard</h2>
                <p className="text-xs text-zinc-400 mt-0.5">Welcome back — here's your store overview</p>
              </div>

              {/* Stat cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {label:"Total Products", value:stats.products,     icon:"M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4",    accent:"bg-zinc-900",   text:"text-zinc-900"},
                  {label:"Total Orders",   value:stats.orders,       icon:"M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2", accent:"bg-blue-500",   text:"text-blue-600"},
                  {label:"Pending Orders", value:stats.pending,      icon:"M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",                           accent:"bg-amber-400",  text:"text-amber-600"},
                  {label:"Total Revenue",  value:`$${stats.revenue.toFixed(2)}`, icon:"M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z", accent:"bg-green-500", text:"text-green-600"},
                ].map(({label,value,icon,accent,text})=>(
                  <div key={label} className="bg-white rounded-2xl border border-zinc-200 p-5 shadow-sm hover:shadow-md transition-shadow">
                    <div className={`w-9 h-9 ${accent} rounded-xl flex items-center justify-center mb-4`}>
                      <svg className="w-4.5 h-4.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d={icon}/>
                      </svg>
                    </div>
                    <p className={`text-2xl font-bold tracking-tight ${text}`}>{value}</p>
                    <p className="text-xs text-zinc-400 font-medium mt-1">{label}</p>
                  </div>
                ))}
              </div>

              {/* Two panels */}
              <div className="grid lg:grid-cols-2 gap-5">
                {/* Recent orders */}
                <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-100">
                    <div>
                      <h3 className="font-bold text-zinc-900 text-sm">Recent Orders</h3>
                      <p className="text-xs text-zinc-400 mt-0.5">{orders.length} total orders</p>
                    </div>
                    <button onClick={()=>setPage("orders")} className="text-xs text-rose-500 font-semibold hover:text-rose-600 transition-colors">View all →</button>
                  </div>
                  <div className="divide-y divide-zinc-50">
                    {orders.length===0 && <p className="px-5 py-8 text-xs text-zinc-400 text-center">No orders yet.</p>}
                    {orders.slice(0,5).map(o=>(
                      <div key={o.id} className="flex items-center px-5 py-3.5 hover:bg-zinc-50 cursor-pointer transition-colors gap-3" onClick={()=>openOrder(o)}>
                        {/* Avatar */}
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-rose-400 to-rose-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                          {o.customer.name.charAt(0)}
                        </div>
                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-zinc-900 truncate">{o.customer.name}</p>
                          <p className="text-[11px] text-zinc-400 truncate">{o.id}</p>
                        </div>
                        {/* Amount */}
                        <span className="text-xs font-bold text-zinc-800 flex-shrink-0">${o.total.toFixed(2)}</span>
                        {/* Status */}
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold flex-shrink-0 ${STATUS_STYLES[o.status]}`}>{o.status}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pending reviews */}
                <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-100">
                    <div>
                      <h3 className="font-bold text-zinc-900 text-sm">Pending Reviews</h3>
                      <p className="text-xs text-zinc-400 mt-0.5">{reviews.filter(r=>r.status==="Pending").length} awaiting action</p>
                    </div>
                    <button onClick={()=>{setRevFilter("Pending");setPage("reviews");}} className="text-xs text-rose-500 font-semibold hover:text-rose-600 transition-colors">View all →</button>
                  </div>
                  <div className="divide-y divide-zinc-50">
                    {reviews.filter(r=>r.status==="Pending").length===0 && <p className="px-5 py-8 text-xs text-zinc-400 text-center">No pending reviews.</p>}
                    {reviews.filter(r=>r.status==="Pending").slice(0,5).map(r=>(
                      <div key={r.id} className="flex items-center px-5 py-3.5 hover:bg-zinc-50 cursor-pointer transition-colors gap-3" onClick={()=>{setSelReview(r);setReplyInput(r.reply??"");setPage("reviews");}}>
                        {/* Avatar */}
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                          {r.author.charAt(0)}
                        </div>
                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-zinc-900 truncate">{r.productName}</p>
                          <p className="text-[11px] text-zinc-400 truncate">{r.author} Â· <Stars n={r.rating}/></p>
                        </div>
                        {/* Actions */}
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <button
                            onClick={e=>{e.stopPropagation();setRevStatus(r.id,"Approved");}}
                            className="w-7 h-7 rounded-lg bg-green-100 hover:bg-green-200 text-green-700 font-bold text-sm flex items-center justify-center transition-colors"
                            title="Approve"
                          >âœ“</button>
                          <button
                            onClick={e=>{e.stopPropagation();setRevStatus(r.id,"Rejected");}}
                            className="w-7 h-7 rounded-lg bg-red-100 hover:bg-red-200 text-red-600 font-bold text-sm flex items-center justify-center transition-colors"
                            title="Reject"
                          >âœ•</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── PRODUCTS ──────────────────────────────────────────────── */}
          {page==="videos"&&<VideoManager showToast={showToast}/>}

          {page==="products"&&(
            <div className="flex flex-col h-full min-h-0 gap-4">
              {/* Toolbar */}
              <div className="flex flex-col sm:flex-row gap-2.5 flex-shrink-0">
                {/* Search */}
                <div className="relative flex-1">
                  <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                  <input
                    type="text"
                    value={search}
                    onChange={e=>{setSearch(e.target.value);setProdPage(1);}}
                    placeholder="Search products..."
                    className="w-full bg-white border border-zinc-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-zinc-800 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-rose-400 focus:border-transparent shadow-sm"
                  />
                </div>
                {/* Filters row */}
                <div className="flex items-center gap-2">
                  <select
                    value={catFilter}
                    onChange={e=>{setCatFilter(e.target.value);setProdPage(1);}}
                    className="bg-white border border-zinc-200 rounded-xl px-3 py-2.5 text-sm text-zinc-700 focus:outline-none focus:ring-2 focus:ring-rose-400 shadow-sm cursor-pointer"
                  >
                    {allCategories.map(c=><option key={c}>{c}</option>)}
                  </select>
                  <select
                    value={visFilter}
                    onChange={e=>{setVisFilter(e.target.value as "All"|"Visible"|"Hidden");setProdPage(1);}}
                    className="bg-white border border-zinc-200 rounded-xl px-3 py-2.5 text-sm text-zinc-700 focus:outline-none focus:ring-2 focus:ring-rose-400 shadow-sm cursor-pointer"
                  >
                    <option value="All">All ({allProducts.length})</option>
                    <option value="Visible">Visible ({allProducts.filter(p=>!prodData.hidden?.includes(p.id)).length})</option>
                    <option value="Hidden">Hidden ({prodData.hidden?.length||0})</option>
                  </select>
                  <button
                    onClick={openAdd}
                    className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600 active:bg-rose-700 text-white font-semibold px-4 py-2.5 rounded-xl text-sm transition-colors shadow-sm shadow-rose-200 whitespace-nowrap"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4"/></svg>
                    Add Product
                  </button>
                </div>
              </div>

              {/* Table card */}
              <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm flex flex-col flex-1 min-h-0">
                <div className="overflow-x-auto overflow-y-auto flex-1">
                  <table className="w-full text-sm">
                    <thead className="bg-zinc-50 border-b border-zinc-200 sticky top-0 z-10">
                      <tr>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider w-[40%]">Product</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Category</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Price</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Stock</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Badge</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {filteredProducts.map(p=>{
                        const isHidden = prodData.hidden?.includes(p.id);
                        const isNew    = prodData.added.some(a=>a.id===p.id);
                        const isEdited = !!prodData.overrides[p.id];
                        return (
                          <tr key={p.id} className={`transition-colors ${isHidden ? "bg-zinc-50/60 opacity-70 hover:opacity-100 hover:bg-zinc-50" : "hover:bg-zinc-50/60"}`}>
                            {/* Product */}
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="w-11 h-11 rounded-xl overflow-hidden bg-zinc-100 flex-shrink-0 border border-zinc-200 shadow-sm">
                                  {p.image && <img src={p.image} alt={p.name} className="w-full h-full object-cover"/>}
                                </div>
                                <div className="min-w-0">
                                  <p className="font-semibold text-zinc-900 text-xs leading-snug truncate max-w-[200px]">{p.name}</p>
                                  <div className="flex items-center gap-1.5 mt-0.5">
                                    <span className="text-zinc-400 text-[11px]">#{p.id}</span>
                                    {isNew    && <span className="bg-blue-100 text-blue-600 text-[10px] font-bold px-1.5 py-0.5 rounded">NEW</span>}
                                    {isEdited && <span className="bg-amber-100 text-amber-600 text-[10px] font-bold px-1.5 py-0.5 rounded">EDITED</span>}
                                    {isHidden && <span className="bg-zinc-200 text-zinc-500 text-[10px] font-bold px-1.5 py-0.5 rounded">HIDDEN</span>}
                                  </div>
                                </div>
                              </div>
                            </td>
                            {/* Category */}
                            <td className="px-4 py-3">
                              <span className="inline-flex items-center text-xs text-zinc-600 bg-zinc-100 px-2.5 py-1 rounded-lg font-medium whitespace-nowrap">{p.category}</span>
                            </td>
                            {/* Price */}
                            <td className="px-4 py-3">
                              <p className="font-bold text-zinc-900 text-sm">${p.price.toFixed(2)}</p>
                              {p.originalPrice && <p className="line-through text-zinc-400 text-xs">${p.originalPrice.toFixed(2)}</p>}
                            </td>
                            {/* Stock */}
                            <td className="px-4 py-3">
                              <span className="text-xs font-medium text-zinc-600">
                                {p.quantity?.toLocaleString() ?? "—"}
                              </span>
                            </td>
                            {/* Badge */}
                            <td className="px-4 py-3">
                              {p.badge && <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${BADGE_STYLES[p.badge]??""}`}>{p.badge}</span>}
                            </td>
                            {/* Actions */}
                            <td className="px-4 py-3">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  onClick={()=>openEdit(p)}
                                  className="text-xs font-medium text-zinc-600 hover:text-blue-600 hover:bg-blue-50 border border-zinc-200 hover:border-blue-200 min-w-[48px] py-1.5 rounded-lg transition-colors text-center"
                                >Edit</button>
                                <button
                                  onClick={()=>handleToggleHideProd(p.id)}
                                  className={`text-xs font-medium min-w-[58px] py-1.5 rounded-lg border transition-colors text-center ${isHidden ? "text-green-600 border-green-200 bg-green-50 hover:bg-green-100" : "text-zinc-600 border-zinc-200 hover:bg-zinc-100"}`}
                                >{isHidden ? "Unhide" : "Hide"}</button>
                                <button
                                  onClick={()=>setDeleteId(p.id)}
                                  className="text-xs font-medium text-zinc-500 hover:text-red-600 hover:bg-red-50 border border-zinc-200 hover:border-red-200 min-w-[52px] py-1.5 rounded-lg transition-colors text-center"
                                >Delete</button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                      {filteredProducts.length===0&&(
                        <tr>
                          <td colSpan={6} className="px-5 py-16 text-center">
                            <svg className="w-10 h-10 mx-auto mb-3 text-zinc-200" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>
                            <p className="text-sm font-medium text-zinc-400">No products found</p>
                            <p className="text-xs text-zinc-300 mt-1">Try adjusting your filters</p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination footer */}
                <div className="px-5 py-3.5 border-t border-zinc-100 bg-zinc-50/50 flex flex-wrap items-center justify-between gap-3 flex-shrink-0">
                  <p className="text-xs text-zinc-500">
                    Showing <span className="font-semibold text-zinc-800">{filteredProducts.length > 0 ? (prodPage - 1) * 15 + 1 : 0}</span>â€“<span className="font-semibold text-zinc-800">{Math.min(prodPage * 15, filteredProductsAll.length)}</span> of <span className="font-semibold text-zinc-800">{filteredProductsAll.length}</span> products
                    {totalProdPages > 1 && <span className="ml-2 text-zinc-400">Â· Page <span className="font-semibold text-zinc-600">{prodPage}</span> of {totalProdPages}</span>}
                  </p>
                  <div className="flex items-center gap-1">
                    <button onClick={()=>setProdPage(p=>Math.max(1, p-1))} disabled={prodPage===1} className="px-3 py-1.5 text-xs font-semibold bg-white border border-zinc-200 text-zinc-600 rounded-lg disabled:opacity-40 hover:bg-zinc-100 transition-colors">â† Prev</button>
                    {Array.from({length: totalProdPages}, (_,i)=>i+1).filter(n=>n===1||n===totalProdPages||Math.abs(n-prodPage)<=1).reduce<(number|string)[]>((acc,n,idx,arr)=>{ if(idx>0&&(n as number)-(arr[idx-1] as number)>1) acc.push('...'); acc.push(n); return acc; },[]).map((n,i)=>
                      typeof n==='string' ? <span key={i} className="px-2 text-zinc-400 text-xs">…</span> :
                      <button key={i} onClick={()=>setProdPage(n as number)} className={`min-w-[32px] h-8 text-xs font-semibold rounded-lg border transition-colors ${prodPage===n?'bg-rose-500 border-rose-500 text-white shadow-sm shadow-rose-200':'bg-white border-zinc-200 text-zinc-600 hover:bg-zinc-100'}`}>{n}</button>
                    )}
                    <button onClick={()=>setProdPage(p=>Math.min(totalProdPages, p+1))} disabled={prodPage===totalProdPages} className="px-3 py-1.5 text-xs font-semibold bg-white border border-zinc-200 text-zinc-600 rounded-lg disabled:opacity-40 hover:bg-zinc-100 transition-colors">Next →</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── ADD/EDIT PRODUCT ──────────────────────────────────────── */}
          {page==="add"&&(
            <div className="max-w-3xl mx-auto">
              <div className="flex items-center gap-4 mb-6">
                <button onClick={()=>{setPage("products");setEditing(null);}} className="text-zinc-400 hover:text-zinc-700"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/></svg></button>
                <h2 className="text-xl font-bold text-zinc-900">{editing?"Edit Product":"Add New Product"}</h2>
              </div>
              <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
                {/* Image */}
                <div className="p-6 border-b border-zinc-100">
                  <p className="text-sm font-semibold text-zinc-800 mb-3">Product Image</p>
                  <div className="flex gap-2 mb-4">
                    {(["url","upload"] as const).map(m=><button key={m} onClick={()=>setImgMode(m)} className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${imgMode===m?"bg-rose-500 text-white":"bg-zinc-100 text-zinc-600 hover:bg-zinc-200"}`}>{m==="url"?"Image URL":"Upload File"}</button>)}
                  </div>
                  <div className="flex gap-5 items-start">
                    <div className="flex-1">
                      {imgMode==="url"
                        ?<input type="text" value={form.image} onChange={e=>setForm(f=>({...f,image:e.target.value}))} placeholder="https://..." className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"/>
                        :<div><input ref={fileRef} type="file" accept="image/*,video/*" onChange={handleFile} className="hidden"/><button onClick={()=>fileRef.current?.click()} className="w-full border-2 border-dashed border-zinc-300 rounded-xl py-8 text-sm text-zinc-400 hover:border-rose-400 hover:text-rose-400 transition-colors flex flex-col items-center gap-2"><svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>Click to upload</button></div>}
                    </div>
                    {form.image&&<img src={form.image} alt="preview" className="w-28 h-28 object-cover rounded-xl border border-zinc-200 flex-shrink-0"/>}
                  </div>
                </div>
                {/* Additional Images */}
                <div className="p-6 border-b border-zinc-100">
                  <p className="text-sm font-semibold text-zinc-800 mb-1">Additional Media <span className="text-zinc-400 font-normal text-xs">(optional — shown as gallery thumbnails, supports video)</span></p>
                  {(form.images ?? []).length > 0 && (
                    <div className="flex flex-wrap gap-3 mb-4">
                      {(form.images ?? []).map((src, i) => {
                        const isVideo = src.match(/\.(mp4|webm)$/i) || src.startsWith("data:video");
                        return (
                          <div key={i} className="relative group">
                            {isVideo ? (
                              <video src={src} className="w-20 h-20 object-cover rounded-xl border border-zinc-200" muted playsInline />
                            ) : (
                              <img src={src} alt={`extra ${i+1}`} className="w-20 h-20 object-cover rounded-xl border border-zinc-200"/>
                            )}
                            <button type="button" onClick={() => removeExtraImg(i)}
                              className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">âœ•</button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  <div className="flex gap-2">
                    <input type="text" value={extraImgUrl} onChange={e => setExtraImgUrl(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addExtraUrl())}
                      placeholder="Paste media URL and press Add..."
                      className="flex-1 border border-zinc-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"/>
                    <button type="button" onClick={addExtraUrl} className="px-4 py-2.5 bg-zinc-900 hover:bg-zinc-700 text-white text-xs font-semibold rounded-xl transition-colors">Add URL</button>
                    <button type="button" onClick={() => extraFileRef.current?.click()} className="px-4 py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold rounded-xl transition-colors">Upload</button>
                    <input ref={extraFileRef} type="file" multiple accept="image/*,video/*" onChange={handleExtraFile} className="hidden"/>
                  </div>
                </div>
                {/* Details */}
                <div className="p-6 border-b border-zinc-100 space-y-5">
                  <p className="text-sm font-semibold text-zinc-800">Product Details</p>
                  <div><label className="block text-xs font-medium text-zinc-600 mb-1.5">Name <span className="text-red-500">*</span></label><input type="text" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"/></div>
                  <div><label className="block text-xs font-medium text-zinc-600 mb-1.5">Category <span className="text-red-500">*</span></label><select value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))} className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400">{allCategories.filter(c=>c!=="All").map(c=><option key={c}>{c}</option>)}</select></div>
                  <div><label className="block text-xs font-medium text-zinc-600 mb-1.5">Description</label><textarea value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} rows={4} className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400 resize-none"/></div>
                </div>
                {/* Pricing */}
                <div className="p-6 border-b border-zinc-100 space-y-5">
                  <p className="text-sm font-semibold text-zinc-800">Pricing &amp; Inventory</p>
                  <div className="grid grid-cols-2 gap-4">
                    <div><label className="block text-xs font-medium text-zinc-600 mb-1.5">Price (USD) <span className="text-red-500">*</span></label><div className="relative"><span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 text-sm">$</span><input type="number" step="0.01" min="0" value={form.price||""} onChange={e=>setForm(f=>({...f,price:parseFloat(e.target.value)||0}))} className="w-full border border-zinc-300 rounded-xl pl-8 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"/></div></div>
                    <div><label className="block text-xs font-medium text-zinc-600 mb-1.5">Original Price</label><div className="relative"><span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 text-sm">$</span><input type="number" step="0.01" min="0" value={form.originalPrice||""} onChange={e=>setForm(f=>({...f,originalPrice:e.target.value?parseFloat(e.target.value):undefined}))} placeholder="Optional" className="w-full border border-zinc-300 rounded-xl pl-8 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"/></div></div>
                    <div><label className="block text-xs font-medium text-zinc-600 mb-1.5">Stock Qty</label><input type="number" min="0" value={form.quantity} onChange={e=>setForm(f=>({...f,quantity:parseInt(e.target.value)||0}))} className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"/></div>
                    <div><label className="block text-xs font-medium text-zinc-600 mb-1.5">Badge</label><select value={form.badge??""} onChange={e=>setForm(f=>({...f,badge:(e.target.value as Product["badge"])||undefined}))} className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"><option value="">No Badge</option><option>New</option><option>Sale</option><option>Popular</option><option>Hot</option></select></div>
                  </div>
                </div>
                {/* Ratings & Position */}
                <div className="p-6 border-b border-zinc-100 space-y-4">
                  <p className="text-sm font-semibold text-zinc-800">Ratings & Display Position</p>
                  <div className="grid grid-cols-2 gap-4">
                    <div><label className="block text-xs font-medium text-zinc-600 mb-1.5">Rating (1â€“5)</label><input type="number" step="0.1" min="1" max="5" value={form.rating} onChange={e=>setForm(f=>({...f,rating:parseFloat(e.target.value)||4.5}))} className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"/></div>
                    <div><label className="block text-xs font-medium text-zinc-600 mb-1.5">Review Count</label><input type="number" min="0" value={form.reviews} onChange={e=>setForm(f=>({...f,reviews:parseInt(e.target.value)||0}))} className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"/></div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-600 mb-1.5">
                      Sort Position
                      <span className="ml-1.5 text-zinc-400 font-normal">(0 = top, 1 = second, etc. — applies in All &amp; category view)</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={form.sortOrder ?? 0}
                      onChange={e => setForm(f => ({...f, sortOrder: parseInt(e.target.value) || 0}))}
                      className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"
                      placeholder="0 (top)"
                    />
                    <p className="text-xs text-zinc-400 mt-1">Default: 0 (new products appear at the top)</p>
                  </div>
                </div>
                <div className="p-6 flex gap-3 justify-end bg-zinc-50">
                  <button onClick={()=>{setPage("products");setEditing(null);}} className="px-6 py-2.5 rounded-xl border border-zinc-300 text-sm font-semibold text-zinc-600 hover:bg-zinc-100 transition-colors">Cancel</button>
                  <button onClick={handleSaveProd} className="px-8 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-sm transition-colors">{editing?"Save Changes":"Add Product"}</button>
                </div>
              </div>
            </div>
          )}

          {/* ── STOCK MANAGER ─────────────────────────────────────────────── */}
          {page==="stock"&&(() => {
            const PER_PAGE = 15;

            const stockProducts = allProducts.filter(p => {
              // status filter
              if (stockFilter === "In Stock"     && (p.quantity < 10)) return false;
              if (stockFilter === "Low Stock"    && (p.quantity >= 10 || p.quantity === 0)) return false;
              if (stockFilter === "Out of Stock" && p.quantity > 0) return false;
              // name search
              if (stockSearch && !p.name.toLowerCase().includes(stockSearch.toLowerCase())) return false;
              // quantity range filter
              if (stockQtyOp === "lt"  && !(p.quantity <  stockQtyVal)) return false;
              if (stockQtyOp === "lte" && !(p.quantity <= stockQtyVal)) return false;
              if (stockQtyOp === "gt"  && !(p.quantity >  stockQtyVal)) return false;
              if (stockQtyOp === "gte" && !(p.quantity >= stockQtyVal)) return false;
              return true;
            });
            const totalStockPages = Math.max(1, Math.ceil(stockProducts.length / PER_PAGE));
            const paginated = stockProducts.slice((stockPage-1)*PER_PAGE, stockPage*PER_PAGE);

            const updateStock = (id: number, newQty: number) => {
              if (newQty < 0) newQty = 0;
              const newData: typeof prodData = {
                ...prodData,
                overrides: { ...prodData.overrides },
                added:     prodData.added.map(a => a.id === id ? { ...a, quantity: newQty } : a),
              };
              const isStatic = firestoreProds.some(p => p.id === id);
              if (isStatic) {
                newData.overrides = { ...newData.overrides, [id]: { ...(newData.overrides[id] || {}), quantity: newQty } };
              }
              setProdData(newData);
              saveAdminDataFS(newData);
              setAllProducts(mergeAll(newData, firestoreProds));
              showToast("Stock updated.");
            };

            const commitEdit = (id: number) => {
              const val = parseInt(editingQtyVal);
              if (!isNaN(val)) updateStock(id, val);
              setEditingQty(null);
            };

            return (
              <div className="flex flex-col h-full min-h-0">
                {/* ─ Stat cards ─ */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4 flex-shrink-0">
                  {(["All","In Stock","Low Stock","Out of Stock"] as const).map(s => {
                    const count = allProducts.filter(p => s==="In Stock"?p.quantity>=10:s==="Low Stock"?p.quantity>0&&p.quantity<10:s==="Out of Stock"?p.quantity===0:true).length;
                    const active = stockFilter===s;
                    return (
                      <button key={s} onClick={()=>{setStockFilter(s);setStockPage(1);}} className={`rounded-xl p-3.5 text-left border-2 transition-all ${active?"border-rose-400 bg-rose-50":"border-zinc-200 bg-white hover:border-zinc-300"}`}>
                        <p className={`text-2xl font-bold ${s==="All"?"text-zinc-900":s==="In Stock"?"text-green-600":s==="Low Stock"?"text-amber-500":"text-red-500"}`}>{count}</p>
                        <p className="text-xs text-zinc-400 mt-0.5 font-medium">{s}</p>
                      </button>
                    );
                  })}
                </div>

                {/* ─ Filters bar ─ */}
                <div className="flex flex-wrap gap-3 mb-4 flex-shrink-0">
                  {/* Name search */}
                  <div className="relative flex-1 min-w-[180px]">
                    <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                    <input type="text" value={stockSearch} onChange={e=>{setStockSearch(e.target.value);setStockPage(1);}} placeholder="Search product name…" className="w-full border border-zinc-300 rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"/>
                  </div>
                  {/* Qty operator */}
                  <select value={stockQtyOp} onChange={e=>{setStockQtyOp(e.target.value as any);setStockPage(1);}} className="border border-zinc-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400 bg-white text-zinc-700">
                    <option value="off">Quantity (any)</option>
                    <option value="lt">Qty &lt; …</option>
                    <option value="lte">Qty â‰¤ …</option>
                    <option value="gt">Qty &gt; …</option>
                    <option value="gte">Qty â‰¥ …</option>
                  </select>
                  {/* Qty value input (only shown when op selected) */}
                  {stockQtyOp !== "off" && (
                    <input type="number" min={0} value={stockQtyVal} onChange={e=>{setStockQtyVal(parseInt(e.target.value)||0);setStockPage(1);}} className="w-24 border border-zinc-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"/>
                  )}
                </div>

                {/* ─ Table card ─ */}
                <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm flex flex-col flex-1 min-h-0">
                  <div className="overflow-x-auto overflow-y-auto flex-1">
                    <table className="w-full text-sm">
                      <thead className="bg-zinc-50 border-b border-zinc-200 sticky top-0 z-10 shadow-sm">
                        <tr>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider w-[40%]">Product</th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Category</th>
                          <th className="text-left px-4 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Status</th>
                          <th className="text-right px-4 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Stock / Update</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100">
                        {paginated.map(p => (
                          <tr key={p.id} className="hover:bg-zinc-50/60 transition-colors">
                            {/* Product */}
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl overflow-hidden bg-zinc-100 flex-shrink-0 border border-zinc-200">
                                  {p.image && <img src={p.image} alt={p.name} className="w-full h-full object-cover"/>}
                                </div>
                                <div className="min-w-0">
                                  <p className="font-semibold text-zinc-900 text-xs leading-snug truncate max-w-[200px]">{p.name}</p>
                                  <p className="text-zinc-400 text-[11px] mt-0.5">#{p.id}</p>
                                </div>
                              </div>
                            </td>
                            {/* Category */}
                            <td className="px-4 py-3">
                              <span className="inline-flex text-xs text-zinc-600 bg-zinc-100 px-2.5 py-1 rounded-lg font-medium whitespace-nowrap">{p.category}</span>
                            </td>
                            {/* Status badge */}
                            <td className="px-4 py-3">
                              <span className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${p.quantity>=10?"bg-green-100 text-green-700":p.quantity>0?"bg-amber-100 text-amber-700":"bg-red-100 text-red-700"}`}>
                                {p.quantity>=10?"In Stock":p.quantity>0?"Low Stock":"Out of Stock"}
                              </span>
                            </td>
                            {/* Stock update controls */}
                            <td className="px-4 py-3">
                              <div className="flex items-center justify-end gap-1.5">
                                <button onClick={()=>updateStock(p.id, p.quantity-10)} className="px-2 py-1 text-xs font-semibold bg-zinc-100 text-zinc-600 hover:bg-zinc-200 rounded-lg transition-colors">-10</button>
                                <button onClick={()=>updateStock(p.id, p.quantity-1)} className="w-8 h-8 flex items-center justify-center rounded-lg bg-zinc-100 text-zinc-600 hover:bg-zinc-200 font-bold text-base transition-colors">âˆ’</button>
                                {/* Inline editable qty */}
                                {editingQty === p.id ? (
                                  <input
                                    autoFocus
                                    type="number"
                                    min={0}
                                    value={editingQtyVal}
                                    onChange={e=>setEditingQtyVal(e.target.value)}
                                    onBlur={()=>commitEdit(p.id)}
                                    onKeyDown={e=>{if(e.key==="Enter")commitEdit(p.id);if(e.key==="Escape")setEditingQty(null);}}
                                    className="w-16 text-center font-bold text-zinc-900 border-2 border-rose-400 rounded-lg px-1 py-1 text-sm focus:outline-none"
                                  />
                                ) : (
                                  <button
                                    title="Click to edit directly"
                                    onClick={()=>{setEditingQty(p.id);setEditingQtyVal(String(p.quantity));}}
                                    className="w-16 h-8 text-center font-bold text-zinc-900 border border-dashed border-zinc-300 rounded-lg hover:border-rose-400 hover:text-rose-600 hover:bg-rose-50 transition-all text-sm"
                                  >
                                    {p.quantity}
                                  </button>
                                )}
                                <button onClick={()=>updateStock(p.id, p.quantity+1)} className="w-8 h-8 flex items-center justify-center rounded-lg bg-zinc-100 text-zinc-600 hover:bg-zinc-200 font-bold text-base transition-colors">+</button>
                                <button onClick={()=>updateStock(p.id, p.quantity+10)} className="px-2 py-1 text-xs font-semibold bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors">+10</button>
                              </div>
                            </td>
                          </tr>
                        ))}
                        {stockProducts.length===0&&(
                          <tr><td colSpan={4} className="px-5 py-16 text-center">
                            <svg className="w-10 h-10 mx-auto mb-3 text-zinc-200" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                            <p className="text-sm font-medium text-zinc-400">No products match your filters</p>
                          </td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* ─ Pagination footer (same style as Products) ─ */}
                  <div className="px-5 py-3.5 border-t border-zinc-100 bg-zinc-50/50 flex flex-wrap items-center justify-between gap-3 flex-shrink-0">
                    <p className="text-xs text-zinc-500">
                      Showing <span className="font-semibold text-zinc-800">{stockProducts.length>0?(stockPage-1)*PER_PAGE+1:0}</span>â€“<span className="font-semibold text-zinc-800">{Math.min(stockPage*PER_PAGE,stockProducts.length)}</span> of <span className="font-semibold text-zinc-800">{stockProducts.length}</span> products
                      {totalStockPages>1&&<span className="ml-2 text-zinc-400">Â· Page <span className="font-semibold text-zinc-600">{stockPage}</span> of {totalStockPages}</span>}
                    </p>
                    <div className="flex items-center gap-1">
                      <button onClick={()=>setStockPage(p=>Math.max(1,p-1))} disabled={stockPage===1} className="px-3 py-1.5 text-xs font-semibold bg-white border border-zinc-200 text-zinc-600 rounded-lg disabled:opacity-40 hover:bg-zinc-100 transition-colors">â† Prev</button>
                      {Array.from({length:totalStockPages},(_,i)=>i+1).filter(n=>n===1||n===totalStockPages||Math.abs(n-stockPage)<=1).reduce<(number|string)[]>((acc,n,idx,arr)=>{if(idx>0&&(n as number)-(arr[idx-1] as number)>1)acc.push('...');acc.push(n);return acc;},[]).map((n,i)=>
                        typeof n==='string'
                          ? <span key={i} className="px-2 text-zinc-400 text-xs">…</span>
                          : <button key={i} onClick={()=>setStockPage(n as number)} className={`min-w-[32px] h-8 text-xs font-semibold rounded-lg border transition-colors ${stockPage===n?'bg-rose-500 border-rose-500 text-white shadow-sm shadow-rose-200':'bg-white border-zinc-200 text-zinc-600 hover:bg-zinc-100'}`}>{n}</button>
                      )}
                      <button onClick={()=>setStockPage(p=>Math.min(totalStockPages,p+1))} disabled={stockPage===totalStockPages} className="px-3 py-1.5 text-xs font-semibold bg-white border border-zinc-200 text-zinc-600 rounded-lg disabled:opacity-40 hover:bg-zinc-100 transition-colors">Next →</button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}


          {/* ── ORDERS LIST ──────────────────────────────────────────────── */}
          {page==="orders"&&(
            <div className="flex flex-col h-full min-h-0">
              {/* Status filter pills */}
              <div className="flex-shrink-0 mb-4">
                <div className="grid grid-cols-3 lg:grid-cols-6 gap-3 mb-4">
                  {(["All","Pending","Processing","Shipped","Delivered","Cancelled"] as const).map(s=>{
                    const count = s==="All"?orders.length:orders.filter(o=>o.status===s).length;
                    return <button key={s} onClick={()=>{setOrderFilter(s);setOrderPage(1);}} className={`rounded-xl p-3 text-left border transition-all ${orderFilter===s?"border-rose-300 bg-rose-50":"border-zinc-200 bg-white hover:border-zinc-300"}`}><p className={`text-xl font-bold ${s==="All"?"text-zinc-900":STATUS_STYLES[s as OrderStatus]?.split(" ")[1]}`}>{count}</p><p className="text-xs text-zinc-400 mt-0.5 truncate">{s==="All"?"All":s}</p></button>;
                  })}
                </div>
                <div className="flex gap-3">
                  <div className="relative flex-1"><svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg><input type="text" value={orderSearch} onChange={e=>{setOrderSearch(e.target.value);setOrderPage(1);}} placeholder="Search order ID, customer name or email..." className="w-full border border-zinc-300 rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"/></div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm flex flex-col flex-1 min-h-0">
                <div className="overflow-x-auto overflow-y-auto flex-1">
                  <table className="w-full text-sm relative">
                    <thead className="bg-zinc-50 border-b border-zinc-200 sticky top-0 z-10 shadow-sm">
                      <tr>{["Order","Customer","Date","Items","Total","Status","Update"].map(h=><th key={h} className={`${h==="Update"?"text-right":"text-left"} px-4 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider bg-zinc-50`}>{h}</th>)}</tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {filteredOrders.map(o=>(
                        <tr key={o.id} className="hover:bg-zinc-50 cursor-pointer transition-colors" onClick={()=>openOrder(o)}>
                          <td className="px-4 py-3"><p className="font-mono text-xs font-semibold text-zinc-900">{o.id}</p>{o.tracking&&<p className="text-xs text-zinc-400 truncate max-w-[130px]">ðŸšš {o.tracking}</p>}</td>
                          <td className="px-4 py-3"><p className="font-medium text-zinc-900 text-xs">{o.customer.name}</p><p className="text-zinc-400 text-xs">{o.customer.email}</p></td>
                          <td className="px-4 py-3 text-xs text-zinc-500 whitespace-nowrap">{fmt(o.date)}</td>
                          <td className="px-4 py-3 text-xs text-zinc-600">{o.items.length} item{o.items.length!==1?"s":""}</td>
                          <td className="px-4 py-3 font-semibold text-zinc-900">${o.total.toFixed(2)}</td>
                          <td className="px-4 py-3"><span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_STYLES[o.status]}`}>{o.status}</span></td>
                          <td className="px-4 py-3 text-right" onClick={e=>e.stopPropagation()}>
                            <select value={o.status} onChange={e=>setOrderStatus(o.id,e.target.value as OrderStatus)} className="text-xs border border-zinc-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-rose-400 bg-white">
                              {STATUS_FLOW.map(s=><option key={s}>{s}</option>)}
                            </select>
                          </td>
                        </tr>
                      ))}
                      {filteredOrders.length===0&&<tr><td colSpan={7} className="px-5 py-12 text-center text-zinc-400 text-sm">No orders found.</td></tr>}
                    </tbody>
                  </table>
                </div>
                <div className="px-5 py-4 border-t border-zinc-100 bg-zinc-50 flex flex-wrap items-center justify-between gap-3 flex-shrink-0">
                  <div className="text-xs text-zinc-500">
                    Showing <span className="font-semibold text-zinc-900">{filteredOrders.length > 0 ? (orderPage - 1) * 10 + 1 : 0}</span>â€“<span className="font-semibold text-zinc-900">{Math.min(orderPage * 10, filteredOrdersAll.length)}</span> of <span className="font-semibold text-zinc-900">{filteredOrdersAll.length}</span> orders
                    {totalOrderPages > 1 && <span className="ml-2 text-zinc-400">Â· Page <span className="font-semibold text-zinc-700">{orderPage}</span> of <span className="font-semibold text-zinc-700">{totalOrderPages}</span></span>}
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={()=>setOrderPage(p=>Math.max(1,p-1))} disabled={orderPage===1} className="px-3 py-1.5 text-xs font-semibold bg-white border border-zinc-200 text-zinc-600 rounded-lg disabled:opacity-40 hover:bg-zinc-100 transition-colors">â† Prev</button>
                    {Array.from({length: totalOrderPages}, (_,i)=>i+1).filter(n=>n===1||n===totalOrderPages||Math.abs(n-orderPage)<=1).reduce<(number|string)[]>((acc,n,idx,arr)=>{ if(idx>0&&(n as number)-(arr[idx-1] as number)>1) acc.push('...'); acc.push(n); return acc; },[]).map((n,i)=>
                      typeof n==='string' ? <span key={i} className="px-2 text-zinc-400 text-xs">…</span> :
                      <button key={i} onClick={()=>setOrderPage(n as number)} className={`min-w-[32px] h-8 text-xs font-semibold rounded-lg border transition-colors ${orderPage===n?'bg-rose-500 border-rose-500 text-white':'bg-white border-zinc-200 text-zinc-600 hover:bg-zinc-100'}`}>{n}</button>
                    )}
                    <button onClick={()=>setOrderPage(p=>Math.min(totalOrderPages,p+1))} disabled={orderPage===totalOrderPages} className="px-3 py-1.5 text-xs font-semibold bg-white border border-zinc-200 text-zinc-600 rounded-lg disabled:opacity-40 hover:bg-zinc-100 transition-colors">Next →</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── ORDER DETAIL ──────────────────────────────────────────── */}
          {page==="order-detail"&&selOrder&&(
            <div className="max-w-3xl mx-auto">
              <div className="flex items-center gap-4 mb-6">
                <button onClick={()=>setPage("orders")} className="text-zinc-400 hover:text-zinc-700"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/></svg></button>
                <div className="flex-1"><h2 className="text-xl font-bold text-zinc-900">{selOrder.id}</h2><p className="text-sm text-zinc-400">{fmt(selOrder.date)}</p></div>
                <span className={`px-3 py-1.5 rounded-full text-sm font-bold ${STATUS_STYLES[selOrder.status]}`}>{selOrder.status}</span>
              </div>
              <div className="space-y-5">
                <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6">
                  <p className="text-sm font-semibold text-zinc-800 mb-4">Update Status</p>
                  <div className="flex flex-wrap gap-2">
                    {STATUS_FLOW.map(s=><button key={s} onClick={()=>setOrderStatus(selOrder.id,s)} className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${selOrder.status===s?STATUS_STYLES[s]+" border-transparent":"bg-white border-zinc-200 text-zinc-500 hover:border-zinc-300"}`}>{s}</button>)}
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6">
                  <p className="text-sm font-semibold text-zinc-800 mb-4">Customer</p>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div><p className="text-xs text-zinc-400 mb-0.5">Name</p><p className="font-medium text-zinc-900">{selOrder.customer.name}</p></div>
                    <div><p className="text-xs text-zinc-400 mb-0.5">Email</p><a href={`mailto:${selOrder.customer.email}`} className="font-medium text-rose-500 hover:underline">{selOrder.customer.email}</a></div>
                    <div><p className="text-xs text-zinc-400 mb-0.5">Phone</p><p className="font-medium text-zinc-900">{selOrder.customer.phone}</p></div>
                    <div><p className="text-xs text-zinc-400 mb-0.5">Ship To</p><p className="font-medium text-zinc-900">{selOrder.customer.address}, {selOrder.customer.city}, {selOrder.customer.state} {selOrder.customer.zip}</p></div>
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
                  <p className="text-sm font-semibold text-zinc-800 px-6 py-4 border-b border-zinc-100">Items</p>
                  <div className="divide-y divide-zinc-50">
                    {selOrder.items.map((item,i)=>(
                      <div key={i} className="flex items-center gap-4 px-6 py-4">
                        <div className="w-14 h-14 rounded-xl overflow-hidden bg-zinc-100 flex-shrink-0 border border-zinc-200"><img src={item.image} alt={item.name} className="w-full h-full object-cover"/></div>
                        <div className="flex-1 min-w-0"><p className="font-medium text-zinc-900 text-sm truncate">{item.name}</p><p className="text-xs text-zinc-400">Qty: {item.qty} Ã— ${item.price.toFixed(2)}</p></div>
                        <p className="font-semibold text-zinc-900 text-sm flex-shrink-0">${(item.price*item.qty).toFixed(2)}</p>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between px-6 py-4 border-t border-zinc-100 bg-zinc-50"><span className="font-bold text-zinc-900">Total</span><span className="font-bold text-zinc-900 text-lg">${selOrder.total.toFixed(2)}</span></div>
                </div>
                <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 space-y-5">
                  <p className="text-sm font-semibold text-zinc-800">Shipping & Notes</p>
                  <div><label className="block text-xs font-medium text-zinc-600 mb-1.5">USPS Tracking Number</label><input type="text" value={trackingInput} onChange={e=>setTrackingInput(e.target.value)} placeholder="e.g. 9400111899223197854392" className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"/></div>
                  <div><label className="block text-xs font-medium text-zinc-600 mb-1.5">Internal Notes</label><textarea value={notesInput} onChange={e=>setNotesInput(e.target.value)} rows={3} className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400 resize-none"/></div>
                  <button onClick={saveOrderDetails} className="bg-rose-500 hover:bg-rose-600 text-white font-bold px-6 py-2.5 rounded-xl text-sm transition-colors">Save Changes</button>
                </div>
              </div>
            </div>
          )}

          {/* ── REVIEWS ───────────────────────────────────────────────── */}
          {page==="reviews"&&(
            <div className="flex flex-col h-full min-h-0">
              {/* Filter tabs - fixed */}
              <div className="flex-shrink-0 flex flex-wrap gap-2 mb-4">
                {(["All","Pending","Approved","Rejected"] as const).map(s=>{
                  const count = s==="All"?reviews.length:reviews.filter(r=>r.status===s).length;
                  return <button key={s} onClick={()=>{setRevFilter(s);setRevPage(1);}} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${revFilter===s?"border-rose-300 bg-rose-50 text-rose-600":"border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300"}`}>{s}<span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${revFilter===s?"bg-rose-200 text-rose-700":"bg-zinc-100 text-zinc-500"}`}>{count}</span></button>;
                })}
                <div className="relative ml-auto">
                  <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                  <input type="text" value={revSearch} onChange={e=>{setRevSearch(e.target.value);setRevPage(1);}} placeholder="Search reviews..." className="border border-zinc-300 rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"/>
                </div>
              </div>

              {/* Scrollable list */}
              <div className="flex-1 overflow-y-auto min-h-0 space-y-3 pr-1">
                {filteredReviews.map(r=>(
                  <div key={r.id} className={`bg-white rounded-2xl border shadow-sm overflow-hidden ${selReview?.id===r.id?"border-rose-300":"border-zinc-200"}`}>
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                          <div className="w-9 h-9 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 font-bold text-sm flex-shrink-0">{r.author[0]}</div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-semibold text-zinc-900 text-sm">{r.author}</p>
                              <Stars n={r.rating}/>
                              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${REV_STATUS_STYLES[r.status]}`}>{r.status}</span>
                            </div>
                            <p className="text-xs text-zinc-400 mt-0.5">{r.email} Â· {fmt(r.date)} Â· <span className="text-zinc-500 font-medium">{r.productName}</span></p>
                          </div>
                        </div>
                        {/* Quick actions */}
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {r.status!=="Approved" &&<button onClick={()=>setRevStatus(r.id,"Approved")} className="text-xs bg-green-100 text-green-700 hover:bg-green-200 px-3 py-1.5 rounded-lg font-semibold transition-colors">Approve</button>}
                          {r.status!=="Rejected" &&<button onClick={()=>setRevStatus(r.id,"Rejected")} className="text-xs bg-amber-100 text-amber-700 hover:bg-amber-200 px-3 py-1.5 rounded-lg font-semibold transition-colors">Reject</button>}
                          <button onClick={()=>deleteReview(r.id)} className="text-xs bg-red-100 text-red-600 hover:bg-red-200 px-3 py-1.5 rounded-lg font-semibold transition-colors">Delete</button>
                        </div>
                      </div>

                      <div className="pl-12">
                        <p className="font-semibold text-zinc-900 text-sm mb-1">{r.title}</p>
                        <p className="text-zinc-500 text-sm leading-relaxed">{r.body}</p>

                        {/* Existing reply */}
                        {r.reply&&(
                          <div className="mt-3 bg-zinc-50 border border-zinc-200 rounded-xl p-3">
                            <p className="text-xs font-semibold text-zinc-700 mb-1">Store Reply</p>
                            <p className="text-xs text-zinc-500">{r.reply}</p>
                          </div>
                        )}

                        {/* Reply toggle */}
                        {selReview?.id===r.id ? (
                          <div className="mt-3 space-y-2">
                            <textarea value={replyInput} onChange={e=>setReplyInput(e.target.value)} rows={2} placeholder="Write a reply to this customer review..." className="w-full border border-zinc-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400 resize-none"/>
                            <div className="flex gap-2">
                              <button onClick={saveReply} className="text-xs bg-rose-500 hover:bg-rose-600 text-white font-bold px-4 py-2 rounded-lg transition-colors">Post Reply</button>
                              <button onClick={()=>setSelReview(null)} className="text-xs border border-zinc-300 text-zinc-600 hover:bg-zinc-50 px-4 py-2 rounded-lg transition-colors">Cancel</button>
                            </div>
                          </div>
                        ):(
                          <button onClick={()=>{setSelReview(r);setReplyInput(r.reply??"");}} className="mt-3 text-xs text-rose-500 hover:text-rose-600 font-semibold transition-colors flex items-center gap-1">
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"/></svg>
                            {r.reply?"Edit Reply":"Reply"}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {filteredReviews.length===0&&<div className="bg-white rounded-2xl border border-zinc-200 py-16 text-center text-zinc-400 text-sm">No reviews match your filter.</div>}
              </div>

              {/* Pagination */}
              <div className="flex-shrink-0 mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-zinc-500">
                  Showing <span className="font-semibold text-zinc-900">{filteredReviews.length > 0 ? (revPage - 1) * 10 + 1 : 0}</span>â€“<span className="font-semibold text-zinc-900">{Math.min(revPage * 10, filteredReviewsAll.length)}</span> of <span className="font-semibold text-zinc-900">{filteredReviewsAll.length}</span> reviews
                  {totalRevPages > 1 && <span className="ml-2 text-zinc-400">Â· Page <span className="font-semibold text-zinc-700">{revPage}</span> of <span className="font-semibold text-zinc-700">{totalRevPages}</span></span>}
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={()=>setRevPage(p=>Math.max(1,p-1))} disabled={revPage===1} className="px-3 py-1.5 text-xs font-semibold bg-white border border-zinc-200 text-zinc-600 rounded-lg disabled:opacity-40 hover:bg-zinc-100 transition-colors">â† Prev</button>
                  {Array.from({length: totalRevPages}, (_,i)=>i+1).filter(n=>n===1||n===totalRevPages||Math.abs(n-revPage)<=1).reduce<(number|string)[]>((acc,n,idx,arr)=>{ if(idx>0&&(n as number)-(arr[idx-1] as number)>1) acc.push('...'); acc.push(n); return acc; },[]).map((n,i)=>
                    typeof n==='string' ? <span key={i} className="px-2 text-zinc-400 text-xs">…</span> :
                    <button key={i} onClick={()=>setRevPage(n as number)} className={`min-w-[32px] h-8 text-xs font-semibold rounded-lg border transition-colors ${revPage===n?'bg-rose-500 border-rose-500 text-white':'bg-white border-zinc-200 text-zinc-600 hover:bg-zinc-100'}`}>{n}</button>
                  )}
                  <button onClick={()=>setRevPage(p=>Math.min(totalRevPages,p+1))} disabled={revPage===totalRevPages} className="px-3 py-1.5 text-xs font-semibold bg-white border border-zinc-200 text-zinc-600 rounded-lg disabled:opacity-40 hover:bg-zinc-100 transition-colors">Next →</button>
                </div>
              </div>
            </div>
          )}

          {/* ── SETTINGS ─────────────────────────────────────────────── */}
          {page==="settings"&&(
            <div className="w-full">
              <h2 className="text-xl font-bold text-zinc-900 mb-6">Settings</h2>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
                {/* Left Column */}
                <div className="space-y-6">
                  {/* Stripe Status Card */}
              <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
                <div className="flex items-center gap-3 px-6 py-4 border-b border-zinc-100">
                  <div className="w-9 h-9 bg-violet-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-violet-600" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/>
                    </svg>
                  </div>
                  <div>
                    <p className="font-bold text-zinc-900 text-sm">Stripe Payments</p>
                    <p className="text-xs text-zinc-400">Configure live payment processing</p>
                  </div>
                  <div className="ml-auto">
                    {process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ? (
                      <span className="bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full">
                        {process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY.startsWith("pk_live") ? "Live" : "Test Mode"}
                      </span>
                    ) : (
                      <span className="bg-amber-100 text-amber-700 text-xs font-bold px-3 py-1 rounded-full">Not Configured</span>
                    )}
                  </div>
                </div>

                <div className="p-6 space-y-5">
                  <p className="text-sm text-zinc-600">
                    To accept real payments, add the following environment variables in your{" "}
                    <a href="https://vercel.com/dashboard" target="_blank" rel="noopener noreferrer" className="text-violet-600 font-semibold hover:underline">Vercel Dashboard</a>{" "}
                    under <strong>Settings → Environment Variables</strong>.
                  </p>

                  {/* Env var rows */}
                  {[
                    { key:"NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY", label:"Publishable Key", hint:"Starts with pk_live_...", secret:false },
                    { key:"STRIPE_SECRET_KEY",                  label:"Secret Key",      hint:"Starts with sk_live_...", secret:true },
                    { key:"STRIPE_WEBHOOK_SECRET",              label:"Webhook Secret",  hint:"Starts with whsec_...",  secret:true },
                    { key:"NEXT_PUBLIC_BASE_URL",               label:"Site URL",        hint:"https://www.kareembaksh.com", secret:false },
                  ].map(({key, label, hint, secret})=>(
                    <div key={key} className="flex items-start gap-3 p-3 bg-zinc-50 rounded-xl">
                      <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${process.env[key] || (!secret && process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) ? "bg-green-400" : "bg-zinc-300"}`}/>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-zinc-800 font-mono">{key}</p>
                        <p className="text-xs text-zinc-400 mt-0.5">{label} — {hint}</p>
                      </div>
                      {secret && <span className="text-xs bg-zinc-200 text-zinc-500 px-2 py-0.5 rounded font-medium">Server-only</span>}
                    </div>
                  ))}

                  {/* Where to find keys */}
                  <div className="bg-violet-50 border border-violet-100 rounded-xl p-4 space-y-2">
                    <p className="text-xs font-bold text-violet-800">Where to find your Stripe keys:</p>
                    <ol className="text-xs text-violet-700 space-y-1 list-decimal list-inside">
                      <li>Go to <strong>dashboard.stripe.com → Developers → API Keys</strong></li>
                      <li>Copy your <strong>Publishable key</strong> and <strong>Secret key</strong></li>
                      <li>For the Webhook Secret: go to <strong>Developers → Webhooks → Add endpoint</strong></li>
                      <li>Set endpoint URL to: <code className="bg-violet-100 px-1 rounded">https://www.kareembaksh.com/api/webhook</code></li>
                      <li>Select event: <code className="bg-violet-100 px-1 rounded">checkout.session.completed</code></li>
                      <li>Copy the <strong>Signing secret</strong> (whsec_...)</li>
                    </ol>
                  </div>

                  <a
                    href="https://dashboard.stripe.com/apikeys"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 w-full justify-center py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold rounded-xl transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
                    </svg>
                    Open Stripe Dashboard
                  </a>
                </div>
              </div>

              {/* Business Info Card */}
              <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
                <div className="flex items-center gap-3 px-6 py-4 border-b border-zinc-100">
                  <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
                    </svg>
                  </div>
                  <div><p className="font-bold text-zinc-900 text-sm">Business Info</p><p className="text-xs text-zinc-400">Company and contact details</p></div>
                </div>
                <div className="p-6 space-y-2 text-sm text-zinc-600">
                  <p><span className="font-medium text-zinc-800">Business:</span> Kareem Baksh LLC</p>
                  <p><span className="font-medium text-zinc-800">Address:</span> 30 N Gould St #55212, Sheridan, WY 82801, USA</p>
                  <p><span className="font-medium text-zinc-800">Phone:</span> 307-430-1170</p>
                  <p><span className="font-medium text-zinc-800">Email:</span> {process.env.NEXT_PUBLIC_ADMIN_EMAIL || "admin@kareembaksh.com"}</p>
                  <p><span className="font-medium text-zinc-800">Site:</span> kareembaksh.com</p>
                </div>
              </div>

              {/* Account Card */}
              <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
                <div className="flex items-center gap-3 px-6 py-4 border-b border-zinc-100">
                  <div className="w-9 h-9 bg-zinc-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                  </div>
                  <div><p className="font-bold text-zinc-900 text-sm">Account</p><p className="text-xs text-zinc-400">Sign out of the admin panel</p></div>
                </div>
                <div className="p-6">
                  <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-white font-bold py-2.5 rounded-xl text-sm transition-colors">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
                    Sign Out
                  </button>
                </div>
              </div>
            </div>
            {/* Right Column */}
            <div className="space-y-6">
              {/* Admin Whitelist Management */}
              <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
                <div className="flex items-center gap-3 px-6 py-4 border-b border-zinc-100">
                  <div className="w-9 h-9 bg-amber-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                    </svg>
                  </div>
                  <div><p className="font-bold text-zinc-900 text-sm">Admin Access</p><p className="text-xs text-zinc-400">Who can log into the admin panel</p></div>
                </div>
                <div className="p-6 space-y-3">
                  <div className="space-y-2">
                    {allowedAdmins.map(adminEmail => (
                      <div key={adminEmail} className="flex items-center justify-between bg-zinc-50 rounded-xl px-4 py-2.5 border border-zinc-200">
                        <span className="text-sm text-zinc-700 font-medium">{adminEmail}</span>
                        {allowedAdmins.length > 1 && (
                          <button
                            onClick={async () => {
                              const updated = allowedAdmins.filter(e => e !== adminEmail);
                              await saveAllowedAdminsFS(updated);
                              showToast("Admin removed.");
                            }}
                            className="text-xs text-red-500 hover:text-red-700 font-semibold"
                          >Remove</button>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="email"
                      value={newAdminEmail}
                      onChange={e => setNewAdminEmail(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && e.preventDefault()}
                      placeholder="new-admin@example.com"
                      className="flex-1 px-3 py-2 text-sm border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                    <button
                      onClick={async () => {
                        const em = newAdminEmail.trim().toLowerCase();
                        if (!em || !em.includes("@")) return;
                        if (allowedAdmins.map(e => e.toLowerCase()).includes(em)) { showToast("Already in list."); return; }
                        await saveAllowedAdminsFS([...allowedAdmins, em]);
                        setNewAdminEmail("");
                        showToast("Admin added!");
                      }}
                      className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl transition-colors"
                    >Add</button>
                  </div>
                  <p className="text-xs text-zinc-400">Only emails in this list can sign in. Changes take effect immediately.</p>
                </div>
              </div>

              {/* Promo Codes Manager */}
              <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden flex flex-col">
                <div className="p-5 border-b border-zinc-100 flex-shrink-0 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-rose-50 rounded-xl flex items-center justify-center">
                        <svg className="w-5 h-5 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"/>
                        </svg>
                      </div>
                      <div>
                        <p className="font-bold text-zinc-900 text-sm">Promo Codes</p>
                        <p className="text-xs text-zinc-400">Create, schedule and manage</p>
                      </div>
                    </div>
                    <button onClick={openAddPromo} className="bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors flex items-center gap-1.5 shadow-sm">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/></svg>
                      New Code
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex bg-zinc-50 p-1 rounded-xl border border-zinc-200">
                      {(["All","Active","Scheduled","Expired","Inactive"] as const).map(s=>(
                        <button key={s} onClick={()=>{setPromoFilter(s);setPromoPage(1);}} className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${promoFilter===s?"bg-white text-zinc-900 shadow-sm border border-zinc-200":"text-zinc-500 hover:text-zinc-700"}`}>
                          {s}
                        </button>
                      ))}
                    </div>
                    <div className="relative flex-1 min-w-[200px]">
                      <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                      <input type="text" value={promoSearch} onChange={e=>{setPromoSearch(e.target.value);setPromoPage(1);}} placeholder="Search codes..." className="w-full border border-zinc-300 rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-rose-400 bg-white"/>
                    </div>
                  </div>
                </div>
                
                <div className="flex-1 overflow-y-auto min-h-0 max-h-[420px] divide-y divide-zinc-50">
                  {paginatedPromos.length === 0 && <p className="text-xs text-zinc-400 text-center py-10">No promo codes found.</p>}
                  {paginatedPromos.map(p => {
                    const status = promoStatus(p);
                    const statusStyle = { Active:"bg-green-100 text-green-700 border-green-200", Scheduled:"bg-blue-100 text-blue-700 border-blue-200", Expired:"bg-zinc-100 text-zinc-500 border-zinc-200", Inactive:"bg-amber-100 text-amber-700 border-amber-200" }[status];
                    return (
                      <div key={p.id} className="flex flex-col sm:flex-row sm:items-center gap-4 px-6 py-4 hover:bg-zinc-50/80 transition-colors">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <span className="font-mono text-sm font-bold text-rose-600 bg-rose-50 border border-rose-100 px-2.5 py-0.5 rounded-md shadow-sm">{p.code}</span>
                            <span className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full border ${statusStyle}`}>{status}</span>
                          </div>
                          <p className="text-xs text-zinc-600 mb-1.5">{p.description} — <strong className="text-zinc-900">{p.type==="percent" ? `${p.value}% off` : `$${p.value} off`}</strong>{p.minOrder ? ` (min $${p.minOrder})` : ""}</p>
                          {(p.startAt || p.expiresAt) && (
                            <div className="flex items-center gap-2 flex-wrap text-xs text-zinc-400">
                              {p.startAt && <span className="flex items-center gap-1"><svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>{new Date(p.startAt).toLocaleString([],{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})}</span>}
                              {p.startAt && p.expiresAt && <span className="text-zinc-300">|</span>}
                              {p.expiresAt && <span className="flex items-center gap-1"><svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>{new Date(p.expiresAt).toLocaleString([],{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})}</span>}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <button onClick={()=>togglePromo(p.id)} className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors border shadow-sm ${p.active?"bg-white border-zinc-200 text-zinc-600 hover:bg-zinc-50":"bg-green-50 border-green-200 text-green-700 hover:bg-green-100"}`}>
                            {p.active ? "Disable" : "Enable"}
                          </button>
                          <button onClick={()=>openEditPromo(p)} className="text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200 shadow-sm px-3 py-1.5 rounded-lg transition-colors">Edit</button>
                          <button onClick={()=>deletePromo(p.id)} className="text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 shadow-sm px-3 py-1.5 rounded-lg transition-colors">Delete</button>
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                {/* Pagination */}
                {totalPromoPages > 1 && (
                  <div className="flex-shrink-0 p-4 border-t border-zinc-100 bg-zinc-50 flex items-center justify-between">
                    <div className="text-xs text-zinc-500">
                      Showing <span className="font-semibold text-zinc-900">{filteredPromosAll.length > 0 ? (promoPage - 1) * 6 + 1 : 0}</span> to <span className="font-semibold text-zinc-900">{Math.min(promoPage * 6, filteredPromosAll.length)}</span> of <span className="font-semibold text-zinc-900">{filteredPromosAll.length}</span>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={()=>setPromoPage(p=>Math.max(1,p-1))} disabled={promoPage===1} className="px-3 py-1.5 text-xs font-semibold bg-white border border-zinc-200 shadow-sm text-zinc-600 rounded-lg disabled:opacity-50 hover:bg-zinc-50 transition-colors">Prev</button>
                      <button onClick={()=>setPromoPage(p=>Math.min(totalPromoPages,p+1))} disabled={promoPage===totalPromoPages} className="px-3 py-1.5 text-xs font-semibold bg-white border border-zinc-200 shadow-sm text-zinc-600 rounded-lg disabled:opacity-50 hover:bg-zinc-50 transition-colors">Next</button>
                    </div>
                  </div>
                )}
              </div>

              {/* Promo Modal */}
              {promoModal && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center px-4" onClick={()=>setPromoModal(false)}>
                  <div className="absolute inset-0 bg-black/40 backdrop-blur-sm"/>
                  <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 z-10" onClick={e=>e.stopPropagation()}>
                    <div className="flex items-center justify-between mb-5">
                      <h3 className="font-bold text-zinc-900 text-base">{editPromo ? "Edit Promo Code" : "New Promo Code"}</h3>
                      <button onClick={()=>setPromoModal(false)} className="text-zinc-400 hover:text-zinc-700 transition-colors">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
                      </button>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-medium text-zinc-600 mb-1.5">Code <span className="text-red-500">*</span></label>
                        <input type="text" value={promoForm.code} onChange={e=>setPromoForm(f=>({...f,code:e.target.value.toUpperCase()}))} placeholder="e.g. SAVE20" className="w-full border border-zinc-300 rounded-xl px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-rose-400 uppercase"/>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-zinc-600 mb-1.5">Description</label>
                        <input type="text" value={promoForm.description} onChange={e=>setPromoForm(f=>({...f,description:e.target.value}))} placeholder="e.g. Summer sale discount" className="w-full border border-zinc-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"/>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-zinc-600 mb-1.5">Discount Type</label>
                          <select value={promoForm.type} onChange={e=>setPromoForm(f=>({...f,type:e.target.value as DiscountType}))} className="w-full border border-zinc-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400">
                            <option value="percent">Percentage (%)</option>
                            <option value="fixed">Fixed Amount ($)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-zinc-600 mb-1.5">Value <span className="text-red-500">*</span></label>
                          <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 text-sm">{promoForm.type==="percent" ? "%" : "$"}</span>
                            <input type="number" min="0" step="0.01" value={promoForm.value||""} onChange={e=>setPromoForm(f=>({...f,value:parseFloat(e.target.value)||0}))} className="w-full border border-zinc-300 rounded-xl pl-7 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"/>
                          </div>
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-zinc-600 mb-1.5">Minimum Order Amount ($) <span className="text-zinc-400 font-normal">optional</span></label>
                        <input type="number" min="0" step="0.01" value={promoForm.minOrder||""} onChange={e=>setPromoForm(f=>({...f,minOrder:e.target.value?parseFloat(e.target.value):undefined}))} placeholder="No minimum" className="w-full border border-zinc-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"/>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-zinc-600 mb-1.5">ðŸ—“ Start Date / Time <span className="text-zinc-400 font-normal">optional</span></label>
                          <input type="datetime-local" value={promoForm.startAt||""} onChange={e=>setPromoForm(f=>({...f,startAt:e.target.value}))} className="w-full border border-zinc-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"/>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-zinc-600 mb-1.5">â° Expiry Date / Time <span className="text-zinc-400 font-normal">optional</span></label>
                          <input type="datetime-local" value={promoForm.expiresAt||""} onChange={e=>setPromoForm(f=>({...f,expiresAt:e.target.value}))} className="w-full border border-zinc-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"/>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 bg-zinc-50 rounded-xl">
                        <label className="text-xs font-medium text-zinc-700 flex-1">Active (visible at checkout)</label>
                        <button onClick={()=>setPromoForm(f=>({...f,active:!f.active}))} className={`w-10 h-6 rounded-full transition-colors relative ${promoForm.active?"bg-rose-500":"bg-zinc-300"}`}>
                          <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${promoForm.active?"right-0.5":"left-0.5"}`}/>
                        </button>
                      </div>
                    </div>
                    <div className="flex gap-3 mt-5">
                      <button onClick={() => {
                        showToast("Categories are fully managed via Firestore.");
                      }} className="flex-1 py-2.5 rounded-xl border border-zinc-300 text-sm font-semibold text-zinc-600 hover:bg-zinc-50 transition-colors">Cancel</button>
                      <button onClick={handleSavePromo} className="flex-1 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-sm transition-colors">{editPromo?"Save Changes":"Create Code"}</button>
                    </div>
                  </div>
                </div>
              )}

              {/* Hero Slider Manager */}
              <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden flex flex-col" style={{minHeight: "420px", maxHeight: "560px"}}>
                <div className="px-5 py-4 border-b border-zinc-100 flex-shrink-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-fuchsia-400 to-fuchsia-600 rounded-xl flex items-center justify-center shadow-sm">
                        <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h12a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM4 10h16m-5 8v-8"/></svg>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-zinc-900 text-sm">Hero Slider</p>
                          <span className="bg-fuchsia-100 text-fuchsia-700 text-xs font-bold px-2 py-0.5 rounded-full">{heroSlides.length}</span>
                        </div>
                        <p className="text-xs text-zinc-400 mt-0.5">Homepage banner slides - live from Firestore</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {heroSlides.length === 0 && (
                        <button onClick={seedHeroDefaults} className="bg-zinc-900 hover:bg-zinc-700 text-white text-xs font-bold px-3 py-2 rounded-xl transition-colors">Load Defaults</button>
                      )}
                      <button onClick={openAddHero} className="bg-fuchsia-500 hover:bg-fuchsia-600 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors flex items-center gap-1.5 shadow-sm">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/></svg>
                        New Slide
                      </button>
                    </div>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto min-h-0">
                  {heroSlides.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-12 text-zinc-400 px-6 text-center">
                      <svg className="w-10 h-10 mb-2 text-zinc-200" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6a2 2 0 012-2h12a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM4 10h16"/></svg>
                      <p className="text-xs font-medium">No slides in database yet</p>
                      <p className="text-xs mt-1">The storefront is showing built-in default slides. Click "Load Defaults" to import them for editing.</p>
                    </div>
                  )}
                  {heroSlides.map((s) => (
                    <div key={s.id} className="flex items-center gap-3 px-5 py-3 hover:bg-zinc-50 transition-colors border-b border-zinc-50 last:border-0">
                      <span className="w-6 h-6 rounded-full bg-zinc-100 text-zinc-400 text-xs font-bold flex items-center justify-center flex-shrink-0">{s.id}</span>
                      {s.image ? (
                        <img src={s.image} alt="" className="w-14 h-10 rounded-lg object-cover border border-zinc-200 flex-shrink-0" />
                      ) : (
                        <div className="w-14 h-10 rounded-lg bg-zinc-100 border border-zinc-200 flex-shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-zinc-800 truncate">{s.title} <span className="text-rose-500">{s.highlight}</span></p>
                        <p className="text-xs text-zinc-400 truncate">{s.badge}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button onClick={() => toggleHero(s)} className={`text-[10px] font-bold px-2 py-1 rounded-full transition-colors ${s.active !== false ? "bg-green-100 text-green-700" : "bg-zinc-200 text-zinc-500"}`}>{s.active !== false ? "Visible" : "Hidden"}</button>
                        <button onClick={() => openEditHero(s)} className="text-xs font-medium text-zinc-600 hover:text-blue-600 hover:bg-blue-50 border border-zinc-200 hover:border-blue-200 px-3 py-1.5 rounded-lg transition-colors">Edit</button>
                        <button onClick={() => setDeleteHeroId(s.id)} className="text-xs font-medium text-zinc-500 hover:text-red-600 hover:bg-red-50 border border-zinc-200 hover:border-red-200 px-3 py-1.5 rounded-lg transition-colors">Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="px-5 py-3 border-t border-zinc-100 text-[11px] text-zinc-400 flex-shrink-0">Changes appear on the homepage instantly. If every slide is deleted or hidden, the built-in defaults are shown instead.</p>
              </div>

              {/* Hero Slide Modal */}
              {heroModal && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center px-4" onClick={() => setHeroModal(false)}>
                  <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
                  <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 z-10 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                    <div className="flex items-center justify-between mb-5">
                      <h3 className="font-bold text-zinc-900 text-base">{editHero ? "Edit Slide" : "New Slide"}</h3>
                      <button onClick={() => setHeroModal(false)} className="text-zinc-400 hover:text-zinc-700 transition-colors">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
                      </button>
                    </div>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-zinc-600 mb-1.5">Badge</label>
                          <input type="text" value={heroForm.badge} onChange={e => setHeroForm(f => ({ ...f, badge: e.target.value }))} placeholder="e.g. New Collection" className="w-full border border-zinc-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-fuchsia-400" />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-zinc-600 mb-1.5">Background</label>
                          <select value={heroForm.bg} onChange={e => setHeroForm(f => ({ ...f, bg: e.target.value }))} className="w-full border border-zinc-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-fuchsia-400">
                            {HERO_BG_PRESETS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
                          </select>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-zinc-600 mb-1.5">Title <span className="text-red-500">*</span></label>
                          <input type="text" value={heroForm.title} onChange={e => setHeroForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Premium Womens" className="w-full border border-zinc-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-fuchsia-400" />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-zinc-600 mb-1.5">Highlight (rose line) <span className="text-red-500">*</span></label>
                          <input type="text" value={heroForm.highlight} onChange={e => setHeroForm(f => ({ ...f, highlight: e.target.value }))} placeholder="e.g. Bags and Purses" className="w-full border border-zinc-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-fuchsia-400" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-zinc-600 mb-1.5">Description</label>
                        <textarea value={heroForm.desc} onChange={e => setHeroForm(f => ({ ...f, desc: e.target.value }))} rows={2} placeholder="Short banner description..." className="w-full border border-zinc-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-fuchsia-400 resize-none" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-zinc-600 mb-1.5">Image <span className="text-red-500">*</span></label>
                        <div className="flex gap-2">
                          <input type="text" value={heroForm.image.startsWith("data:") ? "" : heroForm.image} onChange={e => setHeroForm(f => ({ ...f, image: e.target.value }))} disabled={heroForm.image.startsWith("data:")} placeholder="https://paste-image-url" className="flex-1 border border-zinc-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-fuchsia-400 disabled:bg-zinc-50" />
                          {heroForm.image.startsWith("data:") ? (
                            <button type="button" onClick={() => setHeroForm(f => ({ ...f, image: "" }))} className="px-3 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap">Remove</button>
                          ) : (
                            <button type="button" onClick={() => heroFileRef.current?.click()} className="px-3 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap">Upload</button>
                          )}
                        </div>
                        <input type="file" ref={heroFileRef} className="hidden" accept="image/*" onChange={handleHeroImgFile} />
                        {heroForm.image && <img src={heroForm.image} alt="" className="mt-2 h-24 w-full object-cover rounded-xl border border-zinc-200" />}
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-zinc-600 mb-1.5">Primary Button</label>
                          <input type="text" value={heroForm.cta.label} onChange={e => setHeroForm(f => ({ ...f, cta: { ...f.cta, label: e.target.value } }))} placeholder="Shop Now" className="w-full border border-zinc-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-fuchsia-400" />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-zinc-600 mb-1.5">Primary Link</label>
                          <input type="text" value={heroForm.cta.href} onChange={e => setHeroForm(f => ({ ...f, cta: { ...f.cta, href: e.target.value } }))} placeholder="/products" className="w-full border border-zinc-300 rounded-xl px-4 py-2.5 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-fuchsia-400" />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-zinc-600 mb-1.5">Secondary Button (optional)</label>
                          <input type="text" value={heroForm.secondary?.label ?? ""} onChange={e => setHeroForm(f => ({ ...f, secondary: { label: e.target.value, href: f.secondary?.href ?? "/products" } }))} placeholder="View All" className="w-full border border-zinc-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-fuchsia-400" />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-zinc-600 mb-1.5">Secondary Link</label>
                          <input type="text" value={heroForm.secondary?.href ?? ""} onChange={e => setHeroForm(f => ({ ...f, secondary: { label: f.secondary?.label ?? "View All", href: e.target.value } }))} placeholder="/products" className="w-full border border-zinc-300 rounded-xl px-4 py-2.5 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-fuchsia-400" />
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 bg-zinc-50 rounded-xl">
                        <label className="text-xs font-medium text-zinc-700 flex-1">Visible on storefront</label>
                        <button onClick={() => setHeroForm(f => ({ ...f, active: !f.active }))} className={`w-10 h-6 rounded-full transition-colors relative ${heroForm.active ? "bg-rose-500" : "bg-zinc-300"}`}>
                          <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${heroForm.active ? "right-0.5" : "left-0.5"}`} />
                        </button>
                      </div>
                    </div>
                    <div className="flex gap-3 mt-5">
                      <button onClick={() => setHeroModal(false)} className="flex-1 py-2.5 rounded-xl border border-zinc-300 text-sm font-semibold text-zinc-600 hover:bg-zinc-50 transition-colors">Cancel</button>
                      <button onClick={handleSaveHero} className="flex-1 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-sm transition-colors">{editHero ? "Save Changes" : "Create Slide"}</button>
                    </div>
                  </div>
                </div>
              )}

              {/* Custom Categories Manager */}
              <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden flex flex-col" style={{minHeight: "420px", maxHeight: "520px"}}>
                {/* Header */}
                <div className="px-5 py-4 border-b border-zinc-100 flex-shrink-0">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-teal-400 to-teal-600 rounded-xl flex items-center justify-center shadow-sm">
                        <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"/>
                        </svg>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-zinc-900 text-sm">Manage Categories</p>
                          <span className="bg-teal-100 text-teal-700 text-xs font-bold px-2 py-0.5 rounded-full">{customCategories.length}</span>
                        </div>
                        <p className="text-xs text-zinc-400 mt-0.5">Add, rename, or remove product categories</p>
                      </div>
                    </div>
                    <button
                      onClick={() => showToast("Categories are fully managed via Firestore.")}
                      className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-teal-600 font-medium border border-zinc-200 hover:border-teal-300 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
                      Reset Defaults
                    </button>
                  </div>
                  {/* Add new category input */}
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1">
                        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/></svg>
                        <input
                          type="text"
                          value={catMgrInput}
                          onChange={e => setCatMgrInput(e.target.value)}
                          placeholder="New category name…"
                          className="w-full border border-zinc-300 rounded-xl pl-8 pr-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-teal-400 bg-white placeholder-zinc-400"
                        />
                      </div>
                      <button
                        onClick={addCustomCat}
                        className="bg-teal-500 hover:bg-teal-600 active:bg-teal-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition-colors shadow-sm whitespace-nowrap flex items-center gap-1.5"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4"/></svg>
                        Add
                      </button>
                    </div>
                    <div className="flex gap-2 items-center">
                      <div className="flex-1 relative">
                        <input
                          type="text"
                          value={catMgrImage}
                          onChange={e => setCatMgrImage(e.target.value)}
                          placeholder="Image URL or upload"
                          className="w-full border border-zinc-300 rounded-xl pl-4 pr-12 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-teal-400 bg-white placeholder-zinc-400"
                        />
                        <button
                          onClick={() => catFileRef.current?.click()}
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-zinc-400 hover:text-teal-500 hover:bg-teal-50 rounded-lg transition-colors"
                          title="Upload Image"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/></svg>
                        </button>
                        <input type="file" ref={catFileRef} className="hidden" accept="image/*,video/*" onChange={(e) => handleCatImgUpload(e, false)} />
                      </div>
                      <input
                        type="text"
                        value={catMgrDesc}
                        onChange={e => setCatMgrDesc(e.target.value)}
                        placeholder="Description (optional)"
                        className="flex-1 border border-zinc-300 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-teal-400 bg-white placeholder-zinc-400"
                        onKeyDown={e => e.key === "Enter" && addCustomCat()}
                      />
                    </div>
                    {/* Extra media for new category */}
                    <div className="border border-zinc-200 rounded-xl p-3 bg-zinc-50">
                      <p className="text-[11px] font-semibold text-zinc-600 mb-2">Extra Media <span className="font-normal text-zinc-400">(additional images/videos for carousel)</span></p>
                      {catMgrMedia.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-3">
                          {catMgrMedia.map((src, i) => {
                            const isVideo = src.match(/\.(mp4|webm)$/i) || src.startsWith("data:video");
                            return (
                              <div key={i} className="relative group">
                                {isVideo ? <video src={src} className="w-16 h-16 object-cover rounded-lg border border-zinc-200" muted playsInline /> : <img src={src} className="w-16 h-16 object-cover rounded-lg border border-zinc-200" />}
                                <button type="button" onClick={() => setCatMgrMedia(prev => prev.filter((_, idx) => idx !== i))} className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">âœ•</button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                      <div className="flex gap-2">
                        <input
                          type="text"
                          id="catExtraUrlAdd"
                          placeholder="Paste media URL..."
                          className="flex-1 border border-zinc-300 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-teal-400 bg-white"
                          onKeyDown={e => { if (e.key === "Enter") { const val = (e.target as HTMLInputElement).value.trim(); if (val) { setCatMgrMedia(prev => [...prev, val]); (e.target as HTMLInputElement).value = ""; } } }}
                        />
                        <button
                          type="button"
                          onClick={() => { const el = document.getElementById("catExtraUrlAdd") as HTMLInputElement; const val = el?.value.trim(); if (val) { setCatMgrMedia(prev => [...prev, val]); el.value = ""; } }}
                          className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-700 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
                        >Add URL</button>
                        <input type="file" id="catExtraFileAdd" className="hidden" accept="image/*,video/*" onChange={(e) => handleCatMediaUpload(e, false)} />
                        <button type="button" onClick={() => document.getElementById("catExtraFileAdd")?.click()} className="px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap">Upload</button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Category list */}
                <div className="flex-1 overflow-y-auto min-h-0">
                  {customCategories.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-12 text-zinc-400">
                      <svg className="w-10 h-10 mb-2 text-zinc-200" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"/></svg>
                      <p className="text-xs font-medium">No categories yet</p>
                      <p className="text-xs mt-0.5">Type a name above and click Add</p>
                    </div>
                  )}
                  {customCategories.map((cat, idx) => {
                    const isDefault = false;
                    const meta = categoryMeta[cat] || {};
                    return (
                      <div key={cat} className="flex items-start gap-3 px-5 py-3 hover:bg-zinc-50 transition-colors border-b border-zinc-50 last:border-0">
                        {/* Index + image */}
                        <div className="flex flex-col items-center gap-1.5 pt-1">
                          <span className="w-6 h-6 rounded-full bg-zinc-100 text-zinc-400 text-xs font-bold flex items-center justify-center flex-shrink-0">{idx + 1}</span>
                          {meta?.image && !catMgrEditing && (
                            <img src={meta.image} alt="" className="w-6 h-6 rounded-md object-cover border border-zinc-200" />
                          )}
                        </div>

                        {catMgrEditing === cat ? (
                          <div className="flex flex-col gap-2 flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={catMgrEditVal}
                                onChange={e => setCatMgrEditVal(e.target.value)}
                                placeholder="Category name"
                                className="flex-1 border border-teal-400 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-teal-300 min-w-0"
                                autoFocus
                              />
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="flex-1 relative">
                                <input
                                  type="text"
                                  value={catMgrEditImage}
                                  onChange={e => setCatMgrEditImage(e.target.value)}
                                  placeholder="Image URL or upload"
                                  className="w-full border border-zinc-300 rounded-lg pl-3 pr-10 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-teal-300 min-w-0"
                                />
                                <button
                                  onClick={() => catEditFileRef.current?.click()}
                                  className="absolute right-1 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-teal-500 hover:bg-teal-50 rounded transition-colors"
                                  title="Upload Image"
                                >
                                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/></svg>
                                </button>
                                <input type="file" ref={catEditFileRef} className="hidden" accept="image/*,video/*" multiple onChange={(e) => handleCatImgUpload(e, true)} />
                              </div>
                              <input
                                type="text"
                                value={catMgrEditDesc}
                                onChange={e => setCatMgrEditDesc(e.target.value)}
                                onKeyDown={e => e.key === "Enter" && saveEditCat()}
                                placeholder="Description"
                                className="flex-1 border border-zinc-300 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-teal-300 min-w-0"
                              />
                            </div>
                            {/* Extra media for editing category */}
                            <div className="border border-zinc-200 rounded-xl p-3 bg-zinc-50">
                              <p className="text-[11px] font-semibold text-zinc-600 mb-2">Extra Media <span className="font-normal text-zinc-400">(carousel images/videos)</span></p>
                              {catMgrEditMedia.length > 0 && (
                                <div className="flex flex-wrap gap-2 mb-3">
                                  {catMgrEditMedia.map((src, i) => {
                                    const isVideo = src.match(/\.(mp4|webm)$/i) || src.startsWith("data:video");
                                    return (
                                      <div key={i} className="relative group">
                                        {isVideo ? <video src={src} className="w-16 h-16 object-cover rounded-lg border border-zinc-200" muted playsInline /> : <img src={src} className="w-16 h-16 object-cover rounded-lg border border-zinc-200" />}
                                        <button type="button" onClick={() => setCatMgrEditMedia(prev => prev.filter((_, idx) => idx !== i))} className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">âœ•</button>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  id={`catExtraUrlEdit-${cat}`}
                                  placeholder="Paste media URL..."
                                  className="flex-1 border border-zinc-300 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-teal-400 bg-white"
                                  onKeyDown={e => { if (e.key === "Enter") { const val = (e.target as HTMLInputElement).value.trim(); if (val) { setCatMgrEditMedia(prev => [...prev, val]); (e.target as HTMLInputElement).value = ""; } } }}
                                />
                                <button
                                  type="button"
                                  onClick={() => { const el = document.getElementById(`catExtraUrlEdit-${cat}`) as HTMLInputElement; const val = el?.value.trim(); if (val) { setCatMgrEditMedia(prev => [...prev, val]); el.value = ""; } }}
                                  className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-700 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
                                >Add URL</button>
                                <input type="file" id={`catExtraFileEdit-${cat}`} className="hidden" accept="image/*,video/*" onChange={(e) => handleCatMediaUpload(e, true)} />
                                <button type="button" onClick={() => document.getElementById(`catExtraFileEdit-${cat}`)?.click()} className="px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap">Upload</button>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <button onClick={saveEditCat} className="text-xs font-semibold bg-teal-500 hover:bg-teal-600 text-white px-4 py-1.5 rounded-lg transition-colors whitespace-nowrap">Save</button>
                              <button onClick={() => setCatMgrEditing(null)} className="text-xs border border-zinc-300 text-zinc-500 hover:bg-zinc-100 px-4 py-1.5 rounded-lg transition-colors whitespace-nowrap">Cancel</button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="flex-1 min-w-0 flex flex-col pt-1">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium text-zinc-800 truncate">{cat}</span>
                                {isDefault && (
                                  <span className="text-[10px] font-semibold bg-zinc-100 text-zinc-500 px-1.5 py-0.5 rounded-md flex-shrink-0">Default</span>
                                )}
                              </div>
                              {meta?.desc && <span className="text-xs text-zinc-400 mt-0.5">{meta.desc}</span>}
                            </div>
                            <div className="flex items-center gap-1.5 flex-shrink-0 pt-1">
                              <button
                                onClick={() => startEditCat(cat)}
                                className="text-xs font-medium text-zinc-600 hover:text-blue-600 hover:bg-blue-50 border border-zinc-200 hover:border-blue-200 px-3 py-1.5 rounded-lg transition-colors"
                              >Edit</button>
                              <button
                                onClick={() => setDeleteCatId(cat)}
                                className="text-xs font-medium text-zinc-500 hover:text-red-600 hover:bg-red-50 border border-zinc-200 hover:border-red-200 px-3 py-1.5 rounded-lg transition-colors"
                              >Delete</button>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-zinc-200 flex items-center justify-around z-40 px-2 pb-[env(safe-area-inset-bottom)]">
        {[
          { k:"dashboard", label:"Dash", icon:"M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" },
          { k:"videos", label:"Videos", icon:"M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" },
          { k:"products", label:"Products", icon:"M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" },
          { k:"orders", label:"Orders", badge:stats.pending, icon:"M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" },
          { k:"reviews", label:"Reviews", badge:stats.pendingRevs, icon:"M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" },
          { k:"settings", label:"Settings", icon:"M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z" },
        ].map(item => {
          const active = page===item.k||(page==="add"&&item.k==="products")||(page==="order-detail"&&item.k==="orders");
          return (
            <button key={item.k} onClick={()=>setPage(item.k as Page)} className={`flex-1 flex flex-col items-center justify-center py-2.5 relative transition-colors ${active?"text-rose-600":"text-zinc-400 hover:text-zinc-600"}`}>
              <svg className="w-5 h-5 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon}/></svg>
              <span className="text-[10px] font-semibold">{item.label}</span>
              {!!item.badge && <span className="absolute top-1 right-[25%] w-2.5 h-2.5 bg-amber-400 rounded-full border-2 border-white"/>}
            </button>
          )
        })}
      </nav>

      {/* Delete product confirm */}
      {deleteId!==null&&(
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4">
          <div className="bg-white rounded-2xl p-7 w-full max-w-sm shadow-2xl">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4"><svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.07 16.5c-.77.833.192 2.5 1.732 2.5z"/></svg></div>
            <h3 className="font-bold text-zinc-900 text-lg mb-2">Delete This Product?</h3>
            <p className="text-sm text-zinc-500 mb-6">This action cannot be undone. The product will be completely removed.</p>
            <div className="flex gap-3">
              <button onClick={()=>setDeleteId(null)} className="flex-1 px-4 py-2.5 rounded-xl border border-zinc-300 text-sm font-semibold text-zinc-600 hover:bg-zinc-50 transition-colors">Cancel</button>
              <button onClick={()=>handleDeleteProd(deleteId)} className="flex-1 px-4 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold text-sm transition-colors">Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete category confirm */}
      {deleteCatId!==null&&(
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4">
          <div className="bg-white rounded-2xl p-7 w-full max-w-sm shadow-2xl">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4"><svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.07 16.5c-.77.833.192 2.5 1.732 2.5z"/></svg></div>
            <h3 className="font-bold text-zinc-900 text-lg mb-2">Delete Category?</h3>
            <p className="text-sm text-zinc-500 mb-6">Are you sure you want to delete the category <strong>"{deleteCatId}"</strong>? Products in this category will keep the category name, but it will be removed from filters and the creation menu.</p>
            <div className="flex gap-3">
              <button onClick={()=>setDeleteCatId(null)} className="flex-1 px-4 py-2.5 rounded-xl border border-zinc-300 text-sm font-semibold text-zinc-600 hover:bg-zinc-50 transition-colors">Cancel</button>
              <button onClick={()=>deleteCustomCat(deleteCatId)} className="flex-1 px-4 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold text-sm transition-colors">Delete</button>
            </div>
          </div>
        </div>
      )}
      {/* Delete hero slide confirm */}
      {deleteHeroId !== null && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4">
          <div className="bg-white rounded-2xl p-7 w-full max-w-sm shadow-2xl">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4"><svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.07 16.5c-.77.833.192 2.5 1.732 2.5z"/></svg></div>
            <h3 className="font-bold text-zinc-900 text-lg mb-2">Delete Slide #{deleteHeroId}?</h3>
            <p className="text-sm text-zinc-500 mb-6">This removes the slide from Firestore. If no slides remain, the storefront falls back to the built-in defaults.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteHeroId(null)} className="flex-1 px-4 py-2.5 rounded-xl border border-zinc-300 text-sm font-semibold text-zinc-600 hover:bg-zinc-50 transition-colors">Cancel</button>
              <button onClick={() => removeHero(deleteHeroId)} className="flex-1 px-4 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold text-sm transition-colors">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
