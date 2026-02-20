"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AnimatePresence, motion } from "framer-motion";
import { ShoppingCart, Heart, Search, Menu, X, Sun, Moon, Gamepad2, User as UserIcon, MessageSquare, Loader2 } from "lucide-react";
import { useUser } from "@/context/user-context";
import { useCart } from "@/context/cart-context";
import { useWishlist } from "@/context/wishlist-context";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTheme } from "next-themes";
import { useLanguage } from "@/context/language-context";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Product } from "@/data/products";
import { StoryGame } from "./story-game";
import { useSettings } from "@/context/settings-context";

const useKonamiCode = (code: string[], callback: () => void) => {
  const [input, setInput] = React.useState<string[]>([]);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const newInput = [...input, e.key];
      if (newInput.length > code.length) {
        newInput.shift();
      }
      setInput(newInput);
      if (newInput.join("") === code.join("")) {
        callback();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [input, code, callback]);
};

function EasterEggGame({ onClose }: { onClose: () => void }) {
  return <div className="p-4 text-center">Easter Egg Game Mockup</div>;
}

export function Header() {
  const pathname = usePathname();
  const isChat = pathname?.startsWith("/chat");

  const [isScrolled, setIsScrolled] = React.useState(false);
  const { user, logout } = useUser();
  const { totalItems } = useCart();
  const { totalItems: totalWishlistItems } = useWishlist();
  const { t, language, setLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();
  const { settings } = useSettings();
  const [showGame, setShowGame] = React.useState(false);
  const [isSearchOpen, setIsSearchOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [productResults, setProductResults] = React.useState<Product[]>([]);
  const [isSearchingProducts, setIsSearchingProducts] = React.useState(false);
  const router = useRouter();
  const [shopClickCount, setShopClickCount] = React.useState(0);

  const isBalloonHidden = settings?.hiddenPages?.includes('/secret');

  React.useEffect(() => {
    if (shopClickCount === 0) return;

    // Auto-reset shopClickCount after 3 seconds of inactivity
    const timer = setTimeout(() => {
      setShopClickCount(0);
    }, 3000);

    // Navigate to secret page if clicked 7 times
    if (shopClickCount >= 7) {
      setShopClickCount(0);
      router.push("/secret");
    }

    return () => clearTimeout(timer);
  }, [shopClickCount, router]);

  const handleShopClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // We increment the count, navigation happens normally unless clicked rapidly 7 times
    setShopClickCount(prev => prev + 1);
  };

  useKonamiCode(
    ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"],
    () => setShowGame(true)
  );

  // Header Search Product Logic
  React.useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchQuery.length > 1) {
        setIsSearchingProducts(true);
        try {
          const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";
          const res = await fetch(`${apiUrl}/api/products?q=${encodeURIComponent(searchQuery)}`);
          if (res.ok) {
            const data = await res.json();
            setProductResults(data.slice(0, 5));
          }
        } catch (error) {
          console.error("Header Search failed:", error);
        } finally {
          setIsSearchingProducts(false);
        }
      } else {
        setProductResults([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // if (isChat) return null; // Removed per user request to keep navigation accessible

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? "bg-background/80 backdrop-blur-md shadow-md py-2" : "bg-transparent py-6"
        }`}
    >
      <div className="max-w-[1920px] mx-auto px-8 md:px-12 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="relative">
            <div className="w-8 h-8 md:w-10 md:h-10 neu-icon-btn rotate-3 group-hover:rotate-12 transition-transform duration-300 flex items-center justify-center font-black text-primary text-lg md:text-xl">H</div>
          </div>
          <span className="hidden md:block text-xl md:text-2xl font-black tracking-tighter text-foreground">HYPEFORM</span>
        </Link>

        {/* Right side: Nav + Icons */}
        <div className="flex items-center gap-10 md:gap-16">
          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8 font-medium">
            <Link href="/shop" onClick={handleShopClick} className="neu-btn px-4 py-2 text-sm uppercase tracking-widest hover:text-primary">
              {t("shop")}
            </Link>
            <Link href="/about" className="neu-btn px-4 py-2 text-sm uppercase tracking-widest hover:text-primary">
              {t("about")}
            </Link>
            {user?.role === "admin" && (
              <Link href="/admin" className="neu-btn px-4 py-2 text-sm uppercase tracking-widest text-primary font-black shadow-[inset_0_0_10px_rgba(59,130,246,0.2)]">
                Admin
              </Link>
            )}
          </nav>

          {/* Icons */}
          <div className="flex items-center gap-4 md:gap-6">
            {/* Pop-out Search Bar */}
            <div className="hidden md:flex items-center relative">
              <AnimatePresence>
                {isSearchOpen ? (
                  <motion.div
                    initial={{ width: 40, opacity: 0 }}
                    animate={{ width: 320, opacity: 1 }}
                    exit={{ width: 40, opacity: 0 }}
                    className="relative"
                  >
                    <input
                      autoFocus
                      placeholder={searchQuery ? "" : t("search_placeholder")}
                      className="neu-input pl-4 pr-10 w-full h-11 text-sm font-bold"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onBlur={() => {
                        setTimeout(() => {
                          if (searchQuery === "") setIsSearchOpen(false);
                        }, 200);
                      }}
                    />
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}

                    {/* Live Results Dropdown */}
                    <AnimatePresence>
                      {searchQuery.length > 1 && (
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          className="absolute top-full left-0 right-0 mt-3 z-50 neu-raised rounded-2xl overflow-hidden border border-border/50 bg-background/95 backdrop-blur-md"
                        >
                          <div className="p-2 max-h-[400px] overflow-y-auto">
                            {isSearchingProducts ? (
                              <div className="p-4 text-center"><Loader2 className="h-5 w-5 animate-spin mx-auto opacity-20" /></div>
                            ) : productResults.length > 0 ? (
                              productResults.map((product) => (
                                <Link
                                  key={product.id}
                                  href={`/product/${product.id}`}
                                  onClick={() => {
                                    setIsSearchOpen(false);
                                    setSearchQuery("");
                                  }}
                                  className="flex items-center gap-3 p-2 hover:bg-muted/50 rounded-xl transition-all group"
                                >
                                  <div className="h-10 w-10 relative bg-muted rounded-lg overflow-hidden shrink-0 neu-inset">
                                    <Image
                                      src={product.image}
                                      alt={product.name}
                                      fill
                                      className="object-contain p-1 group-hover:scale-110 transition-transform"
                                    />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-xs font-black truncate uppercase">{product.name}</p>
                                    <p className="text-[10px] text-muted-foreground uppercase">{product.brand}</p>
                                  </div>
                                  <p className="text-xs font-black text-primary">${product.price}</p>
                                </Link>
                              ))
                            ) : (
                              <p className="p-4 text-center text-[10px] font-bold uppercase opacity-30 italic">{t("no_products_found") || "No products found"}</p>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ) : (
                  <button
                    className="neu-icon-btn"
                    onClick={() => setIsSearchOpen(true)}
                  >
                    <Search className="h-5 w-5" />
                  </button>
                )}
              </AnimatePresence>
            </div>

            {/* Theme Toggle */}
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="neu-icon-btn relative overflow-hidden text-foreground hover:text-primary transition-colors hidden md:flex"
            >
              <Sun className="h-5 w-5 transition-all scale-100 rotate-0 dark:scale-0 dark:-rotate-90" />
              <Moon className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-5 w-5 transition-all scale-0 rotate-90 dark:scale-100 dark:rotate-0" />
            </button>

            {/* Wishlist */}
            <Link href="/wishlist" className="hidden md:block">
              <button className="neu-icon-btn relative">
                <Heart className="h-5 w-5" />
                {totalWishlistItems > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 bg-red-500 text-white text-[10px] flex items-center justify-center rounded-full font-bold shadow-md">
                    {totalWishlistItems}
                  </span>
                )}
              </button>
            </Link>

            {/* Cart */}
            <Link href="/cart">
              <button className="neu-icon-btn relative">
                <ShoppingCart className="h-5 w-5" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 bg-primary text-primary-foreground text-[10px] flex items-center justify-center rounded-full font-bold shadow-md">
                    {totalItems}
                  </span>
                )}
              </button>
            </Link>

            {/* Chat Icon */}
            {user && (
              <Link href="/chat" className="hidden md:block">
                <button className="neu-icon-btn">
                  <MessageSquare className="h-5 w-5" />
                </button>
              </Link>
            )}

            {/* User Menu */}
            <div className="hidden md:block">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="neu-icon-btn p-1"> {/* Less padding for image */}
                    {user?.profileImage ? (
                      <div className="relative h-8 w-8">
                        <Image
                          src={user.profileImage}
                          alt={user.name || "User"}
                          fill
                          className="rounded-full object-cover"
                        />
                      </div>
                    ) : (
                      <UserIcon className="h-5 w-5" />
                    )}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 neu-raised border-none bg-[var(--neu-bg)] text-[var(--foreground)]">
                  <DropdownMenuLabel>{user ? user.name : t("account")}</DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-[var(--border)]" />
                  {user ? (
                    <>
                      <DropdownMenuItem asChild className="focus:bg-[var(--neu-bg)] focus:neu-pressed"><Link href="/profile">{t("profile")}</Link></DropdownMenuItem>
                      <DropdownMenuItem asChild className="focus:bg-[var(--neu-bg)] focus:neu-pressed"><Link href="/orders">{t("orders")}</Link></DropdownMenuItem>
                      {user.role === "admin" && (
                        <DropdownMenuItem asChild className="focus:bg-[var(--neu-bg)] focus:neu-pressed text-primary font-bold">
                          <Link href="/admin">{t("admin_panel")}</Link>
                        </DropdownMenuItem>
                      )}

                      <DropdownMenuSeparator className="bg-[var(--border)]" />
                      <DropdownMenuLabel className="text-xs text-muted-foreground uppercase tracking-widest">{t("language") || "Language"}</DropdownMenuLabel>
                      <DropdownMenuItem onClick={() => setLanguage("en")} className="focus:bg-[var(--neu-bg)] focus:neu-pressed cursor-pointer">English {language === "en" && "✓"}</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setLanguage("fr")} className="focus:bg-[var(--neu-bg)] focus:neu-pressed cursor-pointer">Français {language === "fr" && "✓"}</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setLanguage("es")} className="focus:bg-[var(--neu-bg)] focus:neu-pressed cursor-pointer">Español {language === "es" && "✓"}</DropdownMenuItem>

                      <DropdownMenuSeparator className="bg-[var(--border)]" />
                      <DropdownMenuItem onClick={logout} className="text-red-500 hover:text-red-600 focus:bg-red-50 dark:focus:bg-red-950/20">{t("logout")}</DropdownMenuItem>
                    </>
                  ) : (
                    <>
                      <DropdownMenuItem asChild className="focus:bg-[var(--neu-bg)] focus:neu-pressed"><Link href="/login">{t("login")}</Link></DropdownMenuItem>
                      <DropdownMenuItem asChild className="focus:bg-[var(--neu-bg)] focus:neu-pressed"><Link href="/register">{t("register")}</Link></DropdownMenuItem>

                      <DropdownMenuSeparator className="bg-[var(--border)]" />
                      <DropdownMenuLabel className="text-xs text-muted-foreground uppercase tracking-widest">{t("language") || "Language"}</DropdownMenuLabel>
                      <DropdownMenuItem onClick={() => setLanguage("en")} className="focus:bg-[var(--neu-bg)] focus:neu-pressed cursor-pointer">English {language === "en" && "✓"}</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setLanguage("fr")} className="focus:bg-[var(--neu-bg)] focus:neu-pressed cursor-pointer">Français {language === "fr" && "✓"}</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setLanguage("es")} className="focus:bg-[var(--neu-bg)] focus:neu-pressed cursor-pointer">Español {language === "es" && "✓"}</DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Mobile Menu */}
            <Sheet>
              <SheetTrigger asChild>
                <button className="neu-icon-btn md:hidden">
                  <Menu className="h-5 w-5" />
                </button>
              </SheetTrigger>
              <SheetContent className="neu-raised border-none bg-[var(--neu-bg)] overflow-y-auto">
                <SheetHeader className="sr-only">
                  <SheetTitle>Menu de navigation</SheetTitle>
                </SheetHeader>
                <nav className="flex flex-col gap-6 mt-8">
                  {/* Mobile Search */}
                  <div className="relative">
                    <input
                      placeholder="Search..."
                      className="neu-input pl-10 pr-4 w-full"
                    />
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
                  </div>

                  <Link href="/" className="text-lg font-bold neu-btn justify-start pl-6">{t("home")}</Link>
                  <Link href="/shop" onClick={handleShopClick} className="text-lg font-bold neu-btn justify-start pl-6">{t("shop")}</Link>
                  <Link href="/about" className="text-lg font-bold neu-btn justify-start pl-6">{t("about")}</Link>

                  {/* Preferences Section */}
                  <div className="flex items-center justify-between px-2">
                    <span className="font-bold text-sm uppercase tracking-widest text-muted-foreground">{t("theme")}</span>
                    <button
                      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                      className="neu-icon-btn w-10 h-10"
                    >
                      {theme === "dark" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
                    </button>
                  </div>

                  <Link href="/wishlist" className="text-lg font-bold neu-btn justify-start pl-6 flex items-center justify-between">
                    Wishlist
                    {totalWishlistItems > 0 && <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">{totalWishlistItems}</span>}
                  </Link>

                  {/* Account Section */}
                  <div className="border-t border-border/20 pt-4 mt-2 mb-4">
                    {user ? (
                      <div className="flex flex-col gap-4">
                        <div className="flex items-center gap-4 px-2 mb-2">
                          {user.profileImage ? (
                            <div className="relative w-10 h-10 shrink-0">
                              <Image
                                src={user.profileImage}
                                alt={user.name || "User"}
                                fill
                                className="rounded-full object-cover"
                              />
                            </div>
                          ) : (
                            <div className="w-10 h-10 rounded-full neu-inset flex items-center justify-center"><UserIcon className="h-5 w-5" /></div>
                          )}
                          <div>
                            <p className="font-bold">{user.name}</p>
                            <p className="text-xs text-muted-foreground">{user.email}</p>
                          </div>
                        </div>
                        <Link href="/profile" className="text-lg font-bold neu-btn justify-start pl-6">Profile</Link>
                        <Link href="/orders" className="text-lg font-bold neu-btn justify-start pl-6">Orders</Link>
                        {user.role === "admin" && (
                          <Link href="/admin" className="text-lg font-bold neu-btn justify-start pl-6 text-primary">Admin Panel</Link>
                        )}
                        <button onClick={logout} className="text-lg font-bold neu-btn justify-start pl-6 text-red-500">Logout</button>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-4">
                        <Link href="/login" className="text-lg font-bold neu-btn justify-start pl-6">Login</Link>
                        <Link href="/register" className="text-lg font-bold neu-btn justify-start pl-6 text-primary">Register</Link>
                      </div>
                    )}
                  </div>

                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showGame && <StoryGame onClose={() => setShowGame(false)} />}
      </AnimatePresence>
    </header >
  );
}
