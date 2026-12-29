"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, Search, ShoppingCart, User, X } from "lucide-react";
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
    <header className="sticky top-0 z-50 w-full border-b border-green-900/20 bg-gradient-to-r from-green-800 via-green-700 to-green-800 shadow-md">
      <div className="container-custom">
        <div className="flex h-16 items-center justify-between md:h-20">
          <Link href="/" className="focus-ring group flex items-center space-x-3 rounded-md">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-lg bg-white p-0">
              <Image
                src="/logo/logo.png"
                alt="SP Pro Supply"
                width={55}
                height={55}
                className="hover-scale object-contain"
                priority
              />
            </div>
            <div className="whitespace-nowrap text-base font-bold text-white drop-shadow-sm sm:text-xl md:text-2xl">
              SP Pro Supply
            </div>
          </Link>

          <nav className="hidden items-center space-x-6 md:flex" aria-label="เมนูหลัก">
            {menuItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
                className="focus-ring group relative rounded-sm text-sm font-medium text-white/90 transition-colors hover:text-white"
              >
                {item.label}
                <span className="absolute bottom-0 left-0 h-0.5 w-full origin-left scale-x-0 bg-white transition-transform duration-200 group-hover:scale-x-100 motion-reduce:transition-none" />
              </Link>
            ))}
          </nav>

          <div className="flex items-center space-x-1 sm:space-x-3">
            <Link
              href="/products#product-search"
              className="focus-ring flex min-h-11 min-w-11 items-center justify-center rounded-md p-2 text-white/90 transition-colors hover:text-white"
              aria-label="ค้นหาสินค้า"
            >
              <Search className="h-5 w-5" />
            </Link>
            <Link
              href="/cart"
              className="focus-ring relative flex min-h-11 min-w-11 items-center justify-center rounded-md p-2 text-white/90 transition-colors hover:text-white"
              aria-label={cartItemCount > 0 ? `ตะกร้าสินค้า ${cartItemCount} รายการ` : "ตะกร้าสินค้า"}
            >
              <ShoppingCart className="h-5 w-5" />
              {cartItemCount > 0 && (
                <span className="absolute top-0 right-0 flex h-5 w-5 items-center justify-center rounded-full bg-white text-xs font-bold text-green-800 shadow-lg">
                  {cartItemCount > 9 ? "9+" : cartItemCount}
                </span>
              )}
            </Link>
            <Link
              href={isAuthenticated ? "/profile" : "/login"}
              className="focus-ring flex min-h-11 min-w-11 items-center justify-center rounded-md p-2 text-white/90 transition-colors hover:text-white"
              aria-label={isAuthenticated ? "โปรไฟล์" : "เข้าสู่ระบบ"}
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 shadow-md transition-colors hover:bg-white/30">
                <User className="h-4 w-4 text-white" />
              </div>
            </Link>
            <button
              type="button"
              className="focus-ring flex min-h-11 min-w-11 items-center justify-center rounded-md p-2 text-white md:hidden"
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
          <nav id="mobile-menu" aria-label="เมนูมือถือ" className="border-t border-white/15 py-3 md:hidden">
            <ul className="flex flex-col">
              {menuItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={pathname === item.href ? "page" : undefined}
                    className="focus-ring flex min-h-11 items-center rounded-md px-2 text-base font-medium text-white"
                    onClick={closeMenu}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </header>
  );
}
