"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, Phone, Search, ShoppingCart, User, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";

export default function Header() {
  const pathname = usePathname();
  const { isAuthenticated, isAdmin } = useAuth();
  const { getCartItemCount } = useCart();
  const cartItemCount = getCartItemCount();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  const menuItems = [
    { label: "หน้าแรก", href: "/" },
    { label: "สินค้า", href: "/products" },
    { label: "ตะกร้าสินค้า", href: "/cart" },
    { label: "ติดตามคำสั่งซื้อ", href: "/orders/track" },
    { label: "วิธีการชำระเงิน", href: "/payment" },
    { label: "ติดต่อเรา", href: "/contact" },
    ...(isAdmin ? [{ label: "Admin", href: "/admin" }] : []),
  ];

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-50 w-full bg-[#14532d] text-white shadow-[0_8px_24px_-18px_rgba(20,83,45,0.9)]">
      <div className="border-b border-white/10 bg-[#0f3f24]">
        <div className="container-custom flex min-h-9 items-center justify-between gap-3 text-xs text-white/90">
          <a href="tel:0810116699" className="focus-ring inline-flex min-h-9 items-center gap-1.5 rounded-sm hover:text-white">
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            081-011-6699
          </a>
          <p className="hidden sm:block">จันทร์–ศุกร์ 09:00–18:00 น.</p>
          <a
            href="https://line.me/ti/p/~chana2710"
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring inline-flex min-h-9 items-center rounded-sm hover:text-white"
          >
            LINE chana2710
          </a>
        </div>
      </div>

      <div className="container-custom">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" className="focus-ring flex items-center gap-3 rounded-md">
            <span className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-white">
              <Image
                src="/logo/logo.png"
                alt=""
                width={55}
                height={55}
                className="object-contain"
                priority
              />
            </span>
            <span className="whitespace-nowrap text-base font-bold tracking-tight sm:text-lg">
              SP Pro Supply
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="เมนูหลัก">
            {menuItems.map((item) => {
              const current = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={current ? "page" : undefined}
                  className={`focus-ring rounded-full px-3 py-2 text-sm font-medium transition-colors ${
                    current ? "bg-white text-green-950" : "text-white/90 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1">
            <Link
              href="/products#product-search"
              className="focus-ring flex min-h-11 min-w-11 items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="ค้นหาสินค้า"
            >
              <Search className="h-5 w-5" />
            </Link>
            <Link
              href="/cart"
              className="focus-ring relative flex min-h-11 min-w-11 items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/10 hover:text-white"
              aria-label={cartItemCount > 0 ? `ตะกร้าสินค้า ${cartItemCount} รายการ` : "ตะกร้าสินค้า"}
            >
              <ShoppingCart className="h-5 w-5" />
              {cartItemCount > 0 && (
                <span className="absolute top-1 right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-xs font-bold text-green-900">
                  {cartItemCount > 9 ? "9+" : cartItemCount}
                </span>
              )}
            </Link>
            <Link
              href={isAuthenticated ? "/profile" : "/login"}
              className="focus-ring flex min-h-11 min-w-11 items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/10 hover:text-white"
              aria-label={isAuthenticated ? "โปรไฟล์" : "เข้าสู่ระบบ"}
            >
              <User className="h-5 w-5" />
            </Link>
            <button
              type="button"
              className="focus-ring flex min-h-11 min-w-11 items-center justify-center rounded-full text-white lg:hidden"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? "ปิดเมนู" : "เปิดเมนู"}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav id="mobile-menu" aria-label="เมนูมือถือ" className="border-t border-white/10 py-3 lg:hidden">
            <ul className="flex flex-col gap-1">
              {menuItems.map((item) => {
                const current = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={current ? "page" : undefined}
                      className={`focus-ring flex min-h-11 items-center rounded-xl px-3 text-base font-medium ${
                        current ? "bg-white text-green-950" : "text-white"
                      }`}
                      onClick={closeMenu}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </div>
    </header>
  );
}
