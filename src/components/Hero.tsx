"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, FileText, MessageCircle, PackageCheck, Search, Store } from "lucide-react";
import { useHighlightProducts } from "@/hooks/useProducts";
import { productPath } from "@/lib/paths";
import { LINE_URL, SITE_LOGO_PATH } from "@/lib/site";

const QUICK_SEARCHES = ["BMI", "เบาหวาน", "ความดัน", "สายตา", "โมเดลอาหาร"];

const SERVICES = [
  { icon: FileText, label: "ดูวิธีสั่งซื้อและชำระเงิน", href: "/payment" },
  { icon: Store, label: "ติดต่อร้านได้ทางโทรศัพท์และ LINE", href: "/contact" },
  { icon: PackageCheck, label: "ติดตามสถานะคำสั่งซื้อออนไลน์", href: "/orders/track" },
];

type HeroProduct = ReturnType<typeof useHighlightProducts>["products"][number];

function searchPath(query: string) {
  const params = new URLSearchParams({ q: query, page: "1" });
  return `/products?${params.toString()}`;
}

function formatPrice(price: number) {
  return `฿${price.toLocaleString("th-TH", { maximumFractionDigits: 0 })}`;
}

/** Dial motif drawn from the shop's signature health-assessment wheels. */
function DialMotif() {
  return (
    <svg
      viewBox="0 0 600 600"
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-1/2 h-[135%] w-[135%] max-w-none -translate-x-1/2 -translate-y-1/2"
      fill="none"
    >
      <circle cx="300" cy="300" r="296" stroke="rgb(255 255 255 / 0.08)" strokeWidth="1.5" />
      <circle cx="300" cy="300" r="270" stroke="rgb(255 255 255 / 0.16)" strokeWidth="12" strokeDasharray="2 26.27" />
      <circle cx="300" cy="300" r="236" fill="rgb(255 255 255 / 0.05)" />
      <circle cx="300" cy="300" r="236" stroke="#d6ec7a" strokeWidth="6" strokeLinecap="round" strokeDasharray="260 1223" transform="rotate(215 300 300)" />
      <circle cx="300" cy="300" r="236" stroke="#f2b84b" strokeWidth="6" strokeLinecap="round" strokeDasharray="140 1343" transform="rotate(60 300 300)" />
      <circle cx="300" cy="300" r="236" stroke="#f08a7e" strokeWidth="6" strokeLinecap="round" strokeDasharray="70 1413" transform="rotate(100 300 300)" />
    </svg>
  );
}

function FeaturedProduct({ product }: { product: HeroProduct }) {
  return (
    <Link
      href={productPath(product)}
      className="hero-focus group absolute left-0 top-1/2 z-10 block w-[63%] -translate-y-1/2 overflow-hidden rounded-3xl bg-white shadow-[0_30px_60px_-20px_rgba(0,0,0,0.55)] transition-transform duration-300 ease-out hover:-translate-y-[calc(50%+4px)] motion-reduce:transition-none motion-reduce:hover:-translate-y-1/2"
    >
      <div className="aspect-square overflow-hidden bg-white">
        <Image
          src={product.image}
          alt=""
          width={640}
          height={640}
          sizes="360px"
          loading="eager"
          fetchPriority="high"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      </div>
      <div className="flex items-center justify-between gap-3 px-4 py-3 lg:px-5 lg:py-4">
        <div className="min-w-0">
          <p className="line-clamp-1 text-sm font-medium text-[#1a261e]">{product.name.trim()}</p>
          <p className="mt-0.5 text-xl font-bold tabular-nums text-green-800">{formatPrice(product.price)}</p>
        </div>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-800 transition-colors group-hover:bg-green-800 group-hover:text-white">
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}

function SideProduct({ product, className }: { product: HeroProduct; className: string }) {
  return (
    <Link
      href={productPath(product)}
      aria-label={`${product.name.trim()} ราคา ${formatPrice(product.price)}`}
      className={`hero-focus group absolute w-[36%] rounded-2xl bg-white p-1.5 shadow-[0_20px_40px_-16px_rgba(0,0,0,0.6)] transition-transform duration-300 ease-out hover:rotate-0 hover:scale-105 motion-reduce:transition-none motion-reduce:hover:scale-100 ${className}`}
    >
      <div className="relative aspect-square overflow-hidden rounded-xl bg-white">
        <Image
          src={product.image}
          alt=""
          width={384}
          height={384}
          sizes="180px"
          className="h-full w-full object-cover"
        />
        <span className="absolute bottom-2 left-2 rounded-full bg-white px-2.5 py-0.5 text-sm font-bold tabular-nums text-green-900 shadow-sm">
          {formatPrice(product.price)}
        </span>
      </div>
    </Link>
  );
}

export default function Hero() {
  const router = useRouter();
  const [keyword, setKeyword] = useState("");
  const { products, isLoading } = useHighlightProducts();
  const [featured, ...sideProducts] = products.slice(0, 3);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = keyword.trim();
    router.push(query ? searchPath(query) : "/products");
  };

  return (
    <section aria-labelledby="hero-heading" className="home-hero relative isolate overflow-hidden text-white">
      <div className="container-custom grid items-center gap-10 py-7 sm:py-10 lg:grid-cols-[1.05fr_0.95fr] lg:py-14">
        <div className="relative z-10 min-w-0">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-1.5 text-sm font-medium text-[#d6ec7a]">
            <span className="h-2 w-2 rounded-full bg-[#d6ec7a]" aria-hidden="true" />
            สินค้าสร้างสรรค์ นวัตกรรมสุขภาพ
          </p>

          <h1
            id="hero-heading"
            className="mt-4 text-[clamp(1.75rem,8.4vw,3rem)] font-bold leading-[1.3] lg:mt-5 lg:text-[clamp(2.75rem,4.2vw,3.5rem)]"
          >
            <span className="block">สื่อสุขศึกษา</span>
            <span className="block text-[#d6ec7a]">และอุปกรณ์สาธารณสุข</span>
          </h1>

          <p className="mt-3 max-w-xl text-pretty lg:mt-4 text-base leading-relaxed text-white/85 lg:text-lg">
            วงล้อ BMI วงล้อประเมินความเสี่ยงเบาหวานและความดัน โมเดลอาหาร และ
            <span className="whitespace-nowrap">แผ่นวัดสายตา</span> สำหรับ อสม.{" "}
            <span className="whitespace-nowrap">หน่วยงานสาธารณสุข</span> และโรงเรียน
          </p>

          <form
            onSubmit={handleSubmit}
            role="search"
            className="hero-search mt-5 flex max-w-xl items-center gap-2 rounded-2xl bg-white p-1.5 shadow-[0_16px_36px_-18px_rgba(0,0,0,0.6)] lg:mt-8"
          >
            <label htmlFor="home-search" className="sr-only">
              ค้นหาสินค้า
            </label>
            <Search className="ml-2.5 h-5 w-5 shrink-0 text-[#4d5e52]" aria-hidden="true" />
            <input
              id="home-search"
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="ค้นหาชื่อสินค้า"
              className="min-w-0 flex-1 px-1 text-base text-[#1a261e] placeholder:text-[#5c6b60]"
              autoComplete="off"
            />
            <button type="submit" className="btn-primary shrink-0 cursor-pointer">
              ค้นหา
            </button>
          </form>

          <div className="scrollbar-hide -mx-4 mt-2 flex items-center gap-2 overflow-x-auto whitespace-nowrap px-4 py-1.5 text-sm sm:mx-0 sm:max-w-xl sm:flex-wrap sm:overflow-visible sm:px-0">
            <span className="mr-1 shrink-0 text-white/80">ลองค้นหา</span>
            {QUICK_SEARCHES.map((term) => (
              <Link
                key={term}
                href={searchPath(term)}
                className="hero-focus inline-flex min-h-9 shrink-0 items-center rounded-full bg-white/10 px-3 text-white transition-colors hover:bg-white/20"
              >
                {term}
              </Link>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2.5 sm:mt-6 sm:gap-3 lg:mt-7">
            <Link
              href="/products"
              className="hero-focus group inline-flex min-h-12 flex-auto items-center sm:flex-none justify-center gap-2 whitespace-nowrap rounded-xl bg-[#d6ec7a] px-3 text-[0.9375rem] sm:px-6 sm:text-base font-semibold text-[#0f3a22] transition-colors hover:bg-[#e3f39c] active:scale-[0.98] motion-reduce:active:scale-100"
            >
              ดูสินค้าทั้งหมด
              <ArrowRight className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" />
            </Link>
            <a
              href={LINE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hero-focus inline-flex min-h-12 flex-auto items-center sm:flex-none justify-center gap-2 whitespace-nowrap rounded-xl border border-white/35 px-3 text-[0.9375rem] sm:px-6 sm:text-base font-semibold text-white transition-colors hover:border-white/60 hover:bg-white/10 active:scale-[0.98] motion-reduce:active:scale-100"
            >
              <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
              ถามทาง LINE
            </a>
          </div>
        </div>

        {/* Desktop showcase */}
        <div className="relative mx-auto hidden aspect-[10/9] w-full max-w-[560px] lg:block" aria-busy={isLoading}>
          <DialMotif />
          {featured ? (
            <>
              <FeaturedProduct product={featured} />
              {sideProducts[0] && <SideProduct product={sideProducts[0]} className="right-0 top-[3%] z-20 rotate-[5deg]" />}
              {sideProducts[1] && <SideProduct product={sideProducts[1]} className="bottom-[3%] right-0 z-20 -rotate-[4deg]" />}
            </>
          ) : isLoading ? (
            <div className="absolute inset-y-[4%] left-0 w-[62%] animate-pulse rounded-3xl bg-white/15 motion-reduce:animate-none" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="flex h-56 w-56 items-center justify-center rounded-full bg-white shadow-[0_30px_60px_-20px_rgba(0,0,0,0.55)]">
                <Image src={SITE_LOGO_PATH} alt="โลโก้ SP Pro Supply" width={160} height={160} className="h-40 w-40 object-contain" />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="relative z-10 border-t border-white/10 bg-black/15">
        <ul className="container-custom scrollbar-hide flex gap-6 overflow-x-auto whitespace-nowrap py-1 md:grid md:grid-cols-3 md:gap-4 md:py-2">
          {SERVICES.map(({ icon: Icon, label, href }) => (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                className="hero-focus flex min-h-11 items-center gap-3 rounded-lg text-sm text-white/90 transition-colors hover:text-white hover:underline md:justify-center"
              >
                <Icon className="h-5 w-5 shrink-0 text-[#d6ec7a]" aria-hidden="true" />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
