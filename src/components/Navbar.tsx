"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "./CartProvider";
import { useAuth } from "@/lib/authContext";
import CartDrawer from "./CartDrawer";

const LINKS = [
  { label: "Shop all", href: "/products" },
  { label: "Bags", href: "/products?category=Women%27s+Bags" },
  { label: "Accessories", href: "/products?category=Accessories" },
  { label: "Beauty", href: "/products?category=Beauty+%26+Fragrance" },
  { label: "Home", href: "/products?category=Home+%26+Living" },
  { label: "Outdoors", href: "/products?category=Outdoors+%26+Sports" },
];

export default function Navbar() {
  const { totalItems } = useCart();
  const { user } = useAuth();
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <nav className="sticky top-0 z-40 bg-white border-b border-zinc-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" className="w-9 h-9 flex-shrink-0">
                <rect width="32" height="32" rx="7" fill="#d91c47"/>
                <rect x="16" width="16" height="32" fill="#18181b"/>
                <text x="2" y="23" fontFamily="Arial Black, Arial, sans-serif" fontSize="15" fontWeight="900" fill="white">K</text>
                <text x="17" y="23" fontFamily="Arial Black, Arial, sans-serif" fontSize="15" fontWeight="900" fill="white">B</text>
              </svg>
              <span className="text-xl font-bold tracking-tight text-zinc-900">
                Kareem<span className="text-rose-500">Baksh</span>
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-600">
              {LINKS.map(l => (
                <Link key={l.href} href={l.href} className="relative py-2 hover:text-zinc-900 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-rose-500 after:origin-left after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-300">{l.label}</Link>
              ))}
            </div>

            {/* Right side */}
            <div className="flex items-center gap-4">
              {user ? (
                <Link href="/account" className="hidden md:block text-sm font-semibold text-rose-500 hover:text-rose-600 transition-colors">
                  Account
                </Link>
              ) : (
                <Link href="/login" className="hidden md:block text-sm font-semibold text-rose-500 hover:text-rose-600 transition-colors">
                  Log in
                </Link>
              )}

              <button
                onClick={() => setCartOpen(true)}
                className="relative flex items-center justify-center w-11 h-11 rounded-full hover:bg-zinc-100 transition-colors"
                aria-label={`Open cart, ${totalItems} items`}
                data-cart-button
              >
                <svg className="w-6 h-6 text-zinc-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                {totalItems > 0 && (
                  <span key={totalItems} className="pop absolute -top-1 -right-1 bg-rose-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-semibold">
                    {totalItems}
                  </span>
                )}
              </button>

              {/* Mobile menu */}
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
                className="md:hidden w-11 h-11 flex items-center justify-center rounded-full hover:bg-zinc-100"
              >
                <svg className="w-6 h-6 text-zinc-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  {menuOpen
                    ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
                </svg>
              </button>
            </div>
          </div>

          {/* Mobile menu */}
          {menuOpen && (
            <div className="md:hidden pb-4 flex flex-col gap-3 text-sm font-medium text-zinc-600 border-t border-zinc-100 pt-3">
              {LINKS.map(l => (
                <Link key={l.href} href={l.href} onClick={() => setMenuOpen(false)} className="py-2 text-base hover:text-zinc-900">{l.label}</Link>
              ))}

              <div className="h-px bg-zinc-100 my-2"></div>
              {user ? (
                <Link href="/account" onClick={() => setMenuOpen(false)} className="text-rose-500 font-bold">My Account</Link>
              ) : (
                <Link href="/login" onClick={() => setMenuOpen(false)} className="text-rose-500 font-bold">Log in / Sign up</Link>
              )}
            </div>
          )}
        </div>
      </nav>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
