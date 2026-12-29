"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import Header from "@/components/Header";
import PageIntro from "@/components/PageIntro";
const Footer = dynamic(() => import("@/components/Footer"));
import RightNavbar from "@/components/RightNavbar";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { Minus, Plus, Trash2, Upload, X, Check, Copy, Building2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface Product {
  id: string;
  name: string;
  slug: string | null;
  price: number;
  image: string;
  categoryId: string;
  category: {
    id: string;
    name: string;
    slug: string;
  };
  rating: number;
  reviews: number;
  tag?: string | null;
  isHighlight: boolean;
  description?: string | null;
}

export default function CartPage() {
  const router = useRouter();
  const { cartItems, updateQuantity, removeFromCart, clearCart } = useCart();
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    phone: user?.phone || "",
    email: user?.email || "",
    address: user?.address || "",
    district: user?.district || "",
    province: user?.province || "",
    postalCode: user?.postalCode || "",
    note: "",
  });
  const [paymentSlip, setPaymentSlip] = useState<File | null>(null);
  const [paymentSlipPreview, setPaymentSlipPreview] = useState<string | null>(null);
  const [paymentSlipError, setPaymentSlipError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedAccount, setCopiedAccount] = useState<string | null>(null);
  const [successOrderNumber, setSuccessOrderNumber] = useState<string | null>(null);
  const [copiedOrderNumber, setCopiedOrderNumber] = useState(false);

  const closeSuccessModal = () => {
    setSuccessOrderNumber(null);
    setCopiedOrderNumber(false);
    clearCart();
    router.push("/");
  };

  const copyOrderNumber = async () => {
    if (!successOrderNumber) return;
    try {
      await navigator.clipboard.writeText(successOrderNumber);
      setCopiedOrderNumber(true);
      setTimeout(() => setCopiedOrderNumber(false), 2000);
    } catch {
      const input = document.createElement("input");
      input.value = successOrderNumber;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      input.remove();
      setCopiedOrderNumber(true);
      setTimeout(() => setCopiedOrderNumber(false), 2000);
    }
  };

  const copyToClipboard = async (text: string, accountId: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAccount(accountId);
      setTimeout(() => {
        setCopiedAccount(null);
      }, 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
      alert("ไม่สามารถคัดลอกได้ กรุณาคัดลอกด้วยตนเอง");
    }
  };

  // Fetch products for cart items
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setIsLoading(true);
        const productIds = cartItems.map((item) => item.productId);
        
        if (productIds.length === 0) {
          setIsLoading(false);
          return;
        }

        // Fetch all products and filter
        const response = await fetch("/api/products");
        const data = await response.json();
        if (response.ok) {
          const allProducts = data.products || [];
          const cartProducts = allProducts.filter((p: Product) =>
            productIds.includes(p.id)
          );
          setProducts(cartProducts);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, [cartItems]);

  // Get full product details with quantities
  const getCartProducts = () => {
    return cartItems
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        return product ? { ...product, quantity: item.quantity } : null;
      })
      .filter(Boolean) as Array<Product & { quantity: number }>;
  };

  const cartProducts = getCartProducts();

  const formatPrice = (price: number) => {
    return `฿${price.toLocaleString("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const subtotal = cartProducts.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shippingFee = subtotal > 1000 ? 0 : 50;
  const total = subtotal + shippingFee;

  const ALLOWED_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp", "application/pdf"]);
  const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // reset so same file can be re-selected
    setPaymentSlipError(null);
    if (!file) return;
    if (!ALLOWED_TYPES.has(file.type)) {
      setPaymentSlipError("กรุณาอัพโหลดเฉพาะไฟล์รูปภาพ (JPG, PNG, WebP) หรือ PDF");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setPaymentSlipError("ไฟล์ขนาดเกิน 5MB กรุณาเลือกไฟล์ที่เล็กกว่า");
      return;
    }
    setPaymentSlip(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPaymentSlipPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const removePaymentSlip = () => {
    setPaymentSlip(null);
    setPaymentSlipPreview(null);
    setPaymentSlipError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentSlipError(null);
    if (!paymentSlip) {
      setPaymentSlipError("กรุณาอัพโหลดสลิปการโอนเงินก่อนยืนยันการสั่งซื้อ");
      document.getElementById("payment-slip-upload")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setIsSubmitting(true);

    try {
      const formDataToSend = new FormData();
      
      // Add form fields
      formDataToSend.append("firstName", formData.firstName);
      formDataToSend.append("lastName", formData.lastName);
      formDataToSend.append("phone", formData.phone);
      formDataToSend.append("email", formData.email);
      formDataToSend.append("address", formData.address);
      formDataToSend.append("district", formData.district);
      formDataToSend.append("province", formData.province);
      formDataToSend.append("postalCode", formData.postalCode);
      if (formData.note) {
        formDataToSend.append("note", formData.note);
      }
      
      // Add order totals
      formDataToSend.append("subtotal", subtotal.toString());
      formDataToSend.append("shippingFee", shippingFee.toString());
      formDataToSend.append("total", total.toString());
      
      // Add items
      const items = cartProducts.map((item) => ({
        productId: item.id,
        productName: item.name,
        productImage: item.image,
        price: item.price,
        quantity: item.quantity,
      }));
      formDataToSend.append("items", JSON.stringify(items));
      
      // Add user ID if logged in
      if (user?.id) {
        formDataToSend.append("userId", user.id);
      }
      
      // Add payment slip
      if (paymentSlip) {
        formDataToSend.append("paymentSlip", paymentSlip);
      }

      const response = await fetch("/api/orders", {
        method: "POST",
        body: formDataToSend,
      });

      const data = await response.json();

      if (response.ok) {
        const orderNum = data?.order?.orderNumber ?? data?.orderNumber ?? "";
        if (orderNum) {
          setSuccessOrderNumber(orderNum);
        } else {
          alert("สั่งซื้อสำเร็จ แต่ไม่พบหมายเลขคำสั่งซื้อใน response");
        }
        // ยังไม่ clearCart — จะ clear ตอนปิด modal
      } else {
        alert(data.error || "เกิดข้อผิดพลาดในการสั่งซื้อ");
      }
    } catch (error) {
      console.error("Error submitting order:", error);
      alert("เกิดข้อผิดพลาดในการสั่งซื้อ");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (successOrderNumber) {
    return (
      <div className="min-h-screen">
        <Header />
        <RightNavbar />
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="panel w-full max-w-md p-6">
            <div className="text-center mb-6">
              <div className="inline-flex w-14 h-14 rounded-full bg-green-100 items-center justify-center mb-4">
                <Check className="w-7 h-7 text-green-600" />
              </div>
              <h3 className="mb-2 text-xl font-bold text-green-950">สั่งซื้อสำเร็จ</h3>
              <p className="text-sm text-[#3d4d42]">หมายเลขคำสั่งซื้อของคุณ</p>
            </div>
            <div className="flex items-center justify-center gap-3 mb-4">
              <span className="text-2xl font-mono font-semibold text-gray-900 tracking-wider">
                {successOrderNumber}
              </span>
              <button
                type="button"
                onClick={copyOrderNumber}
                className="p-2 rounded-md border border-gray-200 hover:bg-gray-50 transition-colors"
                title="คัดลอกหมายเลข"
              >
                {copiedOrderNumber ? (
                  <Check className="w-5 h-5 text-green-600" />
                ) : (
                  <Copy className="w-5 h-5 text-gray-600" />
                )}
              </button>
            </div>
            {copiedOrderNumber && (
              <p className="text-center text-xs text-green-600 mb-3">คัดลอกแล้ว!</p>
            )}
            <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-md p-3 mb-6">
              <span className="text-amber-600 mt-0.5 flex-shrink-0">⚠️</span>
              <p className="text-xs font-light text-amber-700">
                กรุณาจดหรือจำหมายเลขคำสั่งซื้อนี้ไว้ เพื่อใช้ตรวจสอบสถานะหรือติดต่อร้านค้าภายหลัง
              </p>
            </div>
            <button
              type="button"
              onClick={closeSuccessModal}
              className="btn-primary w-full"
            >
              ไปหน้าหลัก
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <Header />
        <RightNavbar />
        <div className="container-custom py-24">
          <div className="text-center">
            <p className="text-[#3d4d42]">กำลังโหลด...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (cartProducts.length === 0) {
    return (
      <div className="min-h-screen">
        <Header />
        <RightNavbar />
        <div className="container-custom py-24">
          <div className="text-center max-w-md mx-auto">
            <h1 className="mb-3 text-3xl font-bold text-green-950">ตะกร้าสินค้าว่าง</h1>
            <p className="mb-8 text-sm text-[#3d4d42]">
              ยังไม่มีสินค้าในตะกร้าของคุณ
            </p>
            <Link
              href="/products"
              className="btn-primary"
            >
              ไปเลือกซื้อสินค้า
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />
      <RightNavbar />

      {/* Banner */}
      <PageIntro title="ตะกร้าสินค้า" description="ตรวจสอบรายการ แล้วกรอกข้อมูลจัดส่งและแนบสลิปโอนเงิน" />

      <div className="container-custom py-12">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Cart Items & Form */}
            <div className="lg:col-span-2 space-y-8">
              {/* Cart Items */}
              <div className="panel p-6">
                <h2 className="mb-6 text-lg font-semibold text-green-950">
                  สินค้าในตะกร้า ({cartProducts.length})
                </h2>
                <div className="space-y-6">
                  {cartProducts.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col md:flex-row gap-4 pb-6 border-b border-gray-100 last:border-0 last:pb-0"
                    >
                      {/* Product Image */}
                      <Link
                        href={`/products/${item.slug || item.id}`}
                          className="h-24 w-full shrink-0 overflow-hidden rounded-xl bg-[#f3f6f2] md:w-24"
                      >
                        <Image
                          src={item.image}
                          alt={item.name}
                          width={96}
                          height={96}
                          sizes="(max-width: 768px) 100vw, 96px"
                          loading="lazy"
                          className="h-full w-full object-contain p-1"
                        />
                      </Link>

                      {/* Product Info */}
                      <div className="flex-1 min-w-0">
                        <Link
                          href={`/products/${item.slug || item.id}`}
                          className="mb-2 block text-base font-medium text-green-950 hover:text-green-800"
                        >
                          {item.name}
                        </Link>
                        <div className="mb-4 text-lg font-bold text-green-900">
                          {formatPrice(item.price)}
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex items-center gap-4">
                          <div className="flex items-center rounded-xl border border-green-900/15">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="p-2 hover:bg-gray-50 transition-colors"
                            >
                              <Minus className="w-4 h-4 text-gray-600" />
                            </button>
                            <span className="min-w-[3rem] px-4 py-2 text-center text-sm font-semibold text-green-950">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="p-2 hover:bg-gray-50 transition-colors"
                            >
                              <Plus className="w-4 h-4 text-gray-600" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.id)}
                            className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <div className="ml-auto text-base font-semibold text-green-950">
                            {formatPrice(item.price * item.quantity)}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Shipping Information Form */}
              <div className="panel p-6">
                <h2 className="mb-6 text-lg font-semibold text-green-950">
                  ข้อมูลการจัดส่ง
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="field-label">
                      ชื่อ *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.firstName}
                      onChange={(e) =>
                        setFormData({ ...formData, firstName: e.target.value })
                      }
                      className="field"
                      placeholder="ชื่อ"
                    />
                  </div>
                  <div>
                    <label className="field-label">
                      นามสกุล *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.lastName}
                      onChange={(e) =>
                        setFormData({ ...formData, lastName: e.target.value })
                      }
                      className="field"
                      placeholder="นามสกุล"
                    />
                  </div>
                  <div>
                    <label className="field-label">
                      เบอร์โทรศัพท์ *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      className="field"
                      placeholder="081-234-5678"
                    />
                  </div>
                  <div>
                    <label className="field-label">
                      LINE *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className="field"
                      placeholder="@lineid หรือ เบอร์โทรที่ใช้ LINE"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="field-label">
                      ที่อยู่ *
                    </label>
                    <textarea
                      required
                      value={formData.address}
                      onChange={(e) =>
                        setFormData({ ...formData, address: e.target.value })
                      }
                      rows={3}
                      className="field resize-none"
                      placeholder="ที่อยู่"
                    />
                  </div>
                  <div>
                    <label className="field-label">
                      อำเภอ/เขต *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.district}
                      onChange={(e) =>
                        setFormData({ ...formData, district: e.target.value })
                      }
                      className="field"
                      placeholder="อำเภอ/เขต"
                    />
                  </div>
                  <div>
                    <label className="field-label">
                      จังหวัด *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.province}
                      onChange={(e) =>
                        setFormData({ ...formData, province: e.target.value })
                      }
                      className="field"
                      placeholder="จังหวัด"
                    />
                  </div>
                  <div>
                    <label className="field-label">
                      รหัสไปรษณีย์ *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.postalCode}
                      onChange={(e) =>
                        setFormData({ ...formData, postalCode: e.target.value })
                      }
                      className="field"
                      placeholder="10110"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="field-label">
                      หมายเหตุ (ถ้ามี)
                    </label>
                    <textarea
                      value={formData.note}
                      onChange={(e) =>
                        setFormData({ ...formData, note: e.target.value })
                      }
                      rows={3}
                      className="field resize-none"
                      placeholder="เช่น ขอใบเสนอราคา/ใบส่งของ/ใบเสร็จ"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Slip Upload */}
              <div id="payment-slip-upload" className="panel p-6">
                <h2 className="mb-6 text-lg font-semibold text-green-950">
                  อัพโหลดสลิปการโอนเงิน *
                </h2>
                {!paymentSlipPreview ? (
                  <label className="block cursor-pointer">
                    <div
                      className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
                        paymentSlipError
                          ? "border-red-500 bg-red-50 hover:bg-red-50"
                          : "border-green-900/20 hover:border-green-800/40"
                      }`}
                    >
                      <Upload className={`w-12 h-12 mx-auto mb-4 ${paymentSlipError ? "text-red-400" : "text-gray-400"}`} />
                      <p className={`mb-2 text-sm font-medium ${paymentSlipError ? "text-red-700" : "text-[#3d4d42]"}`}>
                        คลิกเพื่ออัพโหลดสลิปการโอนเงิน
                      </p>
                      <p className="text-xs text-[#3d4d42]">
                        รองรับไฟล์ JPG, PNG, WebP, PDF (ขนาดไม่เกิน 5MB)
                      </p>
                    </div>
                    <input
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/webp,application/pdf"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                ) : (
                  <div className="relative">
                    <div className={`rounded-lg p-4 flex items-center gap-4 border ${paymentSlipError ? "border-red-500 bg-red-50" : "border-gray-200"}`}>
                      {paymentSlipPreview && paymentSlip?.type.startsWith("image/") && (
                        <Image
                          src={paymentSlipPreview}
                          alt="Payment slip preview"
                          width={96}
                          height={96}
                          sizes="96px"
                          unoptimized
                          className="w-24 h-24 object-cover rounded"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-light text-gray-900 truncate">
                          {paymentSlip?.name}
                        </p>
                        <p className="text-xs font-light text-gray-400">
                          {((paymentSlip?.size || 0) / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={removePaymentSlip}
                        className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                )}
                {paymentSlipError && (
                  <p className="mt-3 text-sm text-red-600 font-light flex items-center gap-2" role="alert">
                    <span className="inline-flex w-5 h-5 rounded-full bg-red-100 items-center justify-center text-red-600 flex-shrink-0">!</span>
                    {paymentSlipError}
                  </p>
                )}
              </div>

              {/* Bank Account Information */}
              <div className="panel p-6">
                <h2 className="mb-6 text-lg font-semibold text-green-950">
                  ข้อมูลบัญชีธนาคาร
                </h2>
                <div className="space-y-4">
                  <div className="flex items-center gap-3 mb-4">
                    <Building2 className="w-5 h-5 text-gray-600" />
                    <h3 className="text-base font-semibold text-green-950">
                      ธนาคารกรุงไทย สาขาสุพรรณบุรี
                    </h3>
                  </div>
                  
                  {/* Account 1 */}
                  <div className="rounded-xl border border-green-900/10 bg-[#f3f6f2] p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <p className="mb-1 text-sm text-[#3d4d42]">ชื่อบัญชี</p>
                        <p className="mb-3 text-base font-medium text-green-950">
                          เอสพี โปร ซัพพลาย
                        </p>
                        <p className="mb-1 text-sm text-[#3d4d42]">เลขบัญชี</p>
                        <p className="text-lg font-mono font-semibold text-gray-900">
                          7100395089
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyToClipboard("7100395089", "account1")}
                        className="btn-primary shrink-0 px-4 py-2"
                      >
                        {copiedAccount === "account1" ? (
                          <>
                            <Check className="w-4 h-4" />
                            คัดลอกแล้ว
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            คัดลอก
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Account 2 */}
                  <div className="rounded-xl border border-green-900/10 bg-[#f3f6f2] p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <p className="mb-1 text-sm text-[#3d4d42]">ชื่อบัญชี</p>
                        <p className="mb-3 text-base font-medium text-green-950">
                          ร้าน เอส พี ซัพพลาย
                        </p>
                        <p className="mb-1 text-sm text-[#3d4d42]">เลขบัญชี</p>
                        <p className="text-lg font-mono font-semibold text-gray-900">
                          7100414350
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyToClipboard("7100414350", "account2")}
                        className="btn-primary shrink-0 px-4 py-2"
                      >
                        {copiedAccount === "account2" ? (
                          <>
                            <Check className="w-4 h-4" />
                            คัดลอกสำเร็จ
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            คัดลอก
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Order Summary */}
            <div className="lg:col-span-1">
              <div className="panel sticky top-32 p-6">
                <h2 className="mb-6 text-lg font-semibold text-green-950">
                  สรุปการสั่งซื้อ
                </h2>
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-sm text-[#3d4d42]">
                    <span>ยอดรวมสินค้า</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-[#3d4d42]">
                    <span>ค่าจัดส่ง</span>
                    <span>
                      {shippingFee === 0 ? (
                        <span className="text-green-600">ฟรี</span>
                      ) : (
                        formatPrice(shippingFee)
                      )}
                    </span>
                  </div>
                  <div className="border-t border-gray-100 pt-4">
                    <div className="flex justify-between text-base font-semibold text-green-950">
                      <span>ยอดรวมทั้งสิ้น</span>
                      <span className="text-lg">{formatPrice(total)}</span>
                    </div>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary w-full"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      กำลังดำเนินการ...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      ยืนยันการสั่งซื้อ
                    </>
                  )}
                </button>
                <p className="mt-4 text-center text-xs text-[#3d4d42]">
                  การสั่งซื้อของคุณจะได้รับการยืนยันหลังจากตรวจสอบสลิปการโอนเงินแล้ว
                </p>
              </div>
            </div>
          </div>
        </form>
      </div>


      <Footer />
    </div>
  );
}
