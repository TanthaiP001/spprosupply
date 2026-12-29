"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useHighlightProducts } from "@/hooks/useProducts";
import { productPath } from "@/lib/paths";

export default function Banner() {
  const router = useRouter();
  const [keyword, setKeyword] = useState("");
  const { products, isLoading } = useHighlightProducts();
  const featured = products.slice(0, 4);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = keyword.trim();
    if (!query) {
      router.push("/products");
      return;
    }
    const params = new URLSearchParams();
    params.set("q", query);
    params.set("page", "1");
    router.push(`/products?${params.toString()}`);
  };

  return (
    <section aria-label="ค้นหาสินค้า" className="border-b border-green-900/10 bg-white">
      <div className="container-custom pt-5 md:pt-6">
        <div className="overflow-hidden rounded-2xl border border-green-900/10 bg-[#f7faf6]">
          <Image
            src="/banner/sp.jpg"
            alt="เอส พี โปร ซัพพลาย สินค้าสร้างสรรค์ นวัตกรรมสุขภาพ"
            width={1050}
            height={180}
            sizes="(max-width: 1240px) 100vw, 1240px"
            priority
            className="h-auto w-full object-contain"
          />
        </div>
      </div>

      <div className="container-custom grid items-center gap-8 py-8 md:grid-cols-[1.15fr_0.85fr] md:py-10">
        <div>
          <h1 className="max-w-xl text-balance text-3xl font-bold leading-tight tracking-tight text-green-950 md:text-4xl">
            สื่อสุขศึกษาและอุปกรณ์สาธารณสุข
          </h1>
          <p className="mt-3 max-w-lg text-base leading-relaxed text-[#3d4d42]">
            วงล้อ BMI แผ่นทดสอบสายตา โมเดลอาหาร และสื่อการเรียนรู้ด้านสุขภาพ สำหรับโรงเรียนและหน่วยงานสาธารณสุข
          </p>

          <form onSubmit={handleSubmit} className="mt-6 flex max-w-xl items-center gap-2" role="search">
            <label htmlFor="home-search" className="sr-only">
              ค้นหาสินค้า
            </label>
            <input
              id="home-search"
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="ค้นหาชื่อสินค้า"
              className="field min-h-12 flex-1"
              autoComplete="off"
            />
            <button type="submit" className="btn-primary min-h-12 px-5">
              <Search className="h-4 w-4" aria-hidden="true" />
              ค้นหา
            </button>
          </form>

          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/products" className="btn-primary">
              ดูสินค้าทั้งหมด
            </Link>
            <Link href="/payment" className="btn-secondary">
              วิธีสั่งซื้อ
            </Link>
          </div>
        </div>

        {(isLoading || featured.length > 0) && (
          <div className="grid grid-cols-2 gap-3">
            {featured.length > 0
              ? featured.map((product) => (
                  <Link
                    key={product.id}
                    href={productPath(product)}
                    className="focus-ring group overflow-hidden rounded-2xl border border-green-900/10 bg-[#f3f6f2]"
                  >
                    <div className="flex aspect-square items-center justify-center p-3">
                      <Image
                        src={product.image}
                        alt={product.name}
                        width={320}
                        height={320}
                        sizes="(max-width: 768px) 45vw, 220px"
                        className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      />
                    </div>
                  </Link>
                ))
              : Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="aspect-square animate-pulse rounded-2xl bg-[#e7eee6]" />
                ))}
          </div>
        )}
      </div>
    </section>
  );
}
