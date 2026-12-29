"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ShoppingCart, ArrowLeft, Check } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { categoryPath } from "@/lib/paths";
import ProductCard from "@/components/ProductCard";

interface ProductCategory {
  id: string;
  name: string;
  slug: string;
}

export interface ProductDetail {
  id: string;
  name: string;
  slug: string | null;
  price: number;
  image: string;
  images: string[];
  category: ProductCategory;
  tag?: string | null;
  description?: string | null;
}

interface ProductDetailClientProps {
  product: ProductDetail;
  relatedProducts: ProductDetail[];
}

const formatPrice = (price: number) =>
  `฿${price.toLocaleString("th-TH", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

export default function ProductDetailClient({ product, relatedProducts }: ProductDetailClientProps) {
  const router = useRouter();
  const { addToCart } = useCart();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [showAddedMessage, setShowAddedMessage] = useState(false);

  const handleAddToCart = () => {
    setIsAddingToCart(true);
    addToCart(product.id, 1);

    setShowAddedMessage(true);
    setTimeout(() => {
      setShowAddedMessage(false);
    }, 2000);

    setIsAddingToCart(false);
  };

  const handleBuyNow = () => {
    addToCart(product.id, 1);
    router.push("/cart");
  };

  const category = product.category;
  const productImages = (product.images.length > 0 ? product.images : [product.image])
    .filter((u) => typeof u === "string" && u.trim().length > 0)
    .slice(0, 3);

  return (
    <div className="container-custom py-8 pb-36 md:py-10 md:pb-12">
      <Link
        href="/products"
        className="focus-ring mb-6 inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-green-900 hover:text-green-800"
      >
        <ArrowLeft className="h-4 w-4" />
        กลับไปยังสินค้าทั้งหมด
      </Link>

      <div className="mb-12 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="w-full">
          <div className="panel relative aspect-[4/3] w-full overflow-hidden md:aspect-square">
            <Image
              src={productImages[activeImageIndex]}
              alt={activeImageIndex === 0 ? product.name : `${product.name} - รูปที่ ${activeImageIndex + 1}`}
              width={1200}
              height={1200}
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
              className="h-full w-full object-contain p-5"
            />
            {product.tag && (
              <div className="absolute top-4 right-4 rounded-full bg-green-700 px-3 py-1 text-xs font-semibold text-white">
                {product.tag}
              </div>
            )}
          </div>

          {productImages.length > 1 && (
            <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
              {productImages.map((src, idx) => (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  className={`focus-ring shrink-0 overflow-hidden rounded-xl border bg-white ${
                    idx === activeImageIndex ? "border-green-800" : "border-green-900/10 hover:border-green-800/40"
                  }`}
                  aria-label={`เลือกภาพที่ ${idx + 1}`}
                >
                  <div className="relative h-20 w-20">
                    <Image
                      src={src}
                      alt={`${product.name} - รูปที่ ${idx + 1}`}
                      width={160}
                      height={160}
                      sizes="80px"
                      loading="lazy"
                      className="h-full w-full object-contain p-1"
                    />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="panel p-5 md:p-7">
          <h1 className="text-balance text-2xl font-bold tracking-tight text-green-950 md:text-3xl">
            {product.name}
          </h1>

          {category && (
            <Link
              href={categoryPath(category)}
              className="focus-ring mt-3 inline-flex rounded-sm text-sm font-medium text-green-800 hover:underline"
            >
              หมวดหมู่: {category.name}
            </Link>
          )}

          <p className="mt-4 text-3xl font-bold tracking-tight text-green-900 md:text-4xl">
            {formatPrice(product.price)}
          </p>

          <div className="relative mt-6 hidden gap-3 md:flex">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isAddingToCart}
              className="btn-primary min-h-12 flex-1"
            >
              <ShoppingCart className="h-5 w-5" />
              {isAddingToCart ? "กำลังเพิ่ม..." : "เพิ่มลงตะกร้า"}
            </button>
            <button type="button" onClick={handleBuyNow} className="btn-secondary min-h-12 flex-1">
              ซื้อเลย
            </button>

            {showAddedMessage && (
              <div className="absolute -top-12 left-0 right-0 flex items-center justify-center gap-2 rounded-xl bg-green-800 px-4 py-2 text-sm text-white">
                <Check className="h-4 w-4" />
                เพิ่มสินค้าลงตะกร้าเรียบร้อยแล้ว
              </div>
            )}
          </div>

          <div className="mt-6 border-t border-green-900/10 pt-6">
            <h2 className="mb-3 text-base font-semibold text-green-950">คำอธิบายสินค้า</h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-[#3d4d42]">
              {product.description || `${product.name} เป็นสินค้าคุณภาพสูงที่ออกแบบมาเพื่อตอบสนองความต้องการของคุณ ด้วยคุณสมบัติที่โดดเด่นและราคาที่เหมาะสม ทำให้เป็นตัวเลือกที่ดีสำหรับการใช้งานในชีวิตประจำวัน`}
            </p>
          </div>

          <div className="mt-6 border-t border-green-900/10 pt-6">
            <h2 className="mb-4 text-base font-semibold text-green-950">คุณสมบัติ</h2>
            <ul className="space-y-2">
              {["คุณภาพสูง ใช้งานได้นาน", "ออกแบบทันสมัย สวยงาม", "ใช้งานง่าย สะดวก", "รับประกันคุณภาพ"].map(
                (feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm text-[#3d4d42]">
                    <Check className="h-4 w-4 shrink-0 text-green-700" />
                    {feature}
                  </li>
                )
              )}
            </ul>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-green-900/10 pt-6">
            <div className="rounded-xl bg-[#f3f6f2] p-3">
              <p className="text-sm font-semibold text-green-950">รับประกัน</p>
              <p className="mt-1 text-sm text-[#3d4d42]">6 เดือน</p>
            </div>
            <div className="rounded-xl bg-[#f3f6f2] p-3">
              <p className="text-sm font-semibold text-green-950">คืนสินค้า</p>
              <p className="mt-1 text-sm text-[#3d4d42]">ภายใน 30 วัน</p>
            </div>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="border-t border-green-900/10 pt-10">
          <h2 className="section-heading mb-6">สินค้าที่เกี่ยวข้อง</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-6">
            {relatedProducts.map((relatedProduct) => (
              <ProductCard
                key={relatedProduct.id}
                product={{
                  id: relatedProduct.id,
                  name: relatedProduct.name,
                  slug: relatedProduct.slug,
                  price: relatedProduct.price,
                  image: relatedProduct.image,
                  tag: relatedProduct.tag,
                  category: relatedProduct.category,
                }}
                dense
              />
            ))}
          </div>
        </section>
      )}

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-green-900/10 bg-white p-3 md:hidden">
        <div className="container-custom">
          <p className="mb-2 text-lg font-bold text-green-900">{formatPrice(product.price)}</p>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={handleAddToCart} className="btn-primary">
              เพิ่มลงตะกร้า
            </button>
            <button type="button" onClick={handleBuyNow} className="btn-secondary">
              ซื้อเลย
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
