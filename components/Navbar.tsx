
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ThemeToggle } from "@/components/ThemeProvider";

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Articles", href: "/articles" },
  { label: "Blogs", href: "/blogs" },
  { label: "Stories", href: "/stories" },
  { label: "Mock Tests", href: "/mock-tests" },
  { label: "Projects", href: "/projects" },
  { label: "Courses", href: "/courses" },
  {
    label: "Mathematics",
    href: "https://math.outlier.co.in/",
  },
];

type MathNavLink = { id: string; title: string; url: string };

type User = {
  id: string;
  name: string;
  email: string;
  profileImageUrl: string | null;
};

export default function Navbar() {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mathLinks, setMathLinks] = useState<MathNavLink[]>([]);
  const [mathMenuOpen, setMathMenuOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/mathematics/navigation", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => { if (active && Array.isArray(data.links)) setMathLinks(data.links); })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadUser() {
      try {
        const response = await fetch("/api/auth/me", {
          cache: "no-store",
        });
        const data = await response.json();

        if (active && response.ok) {
          setUser(data.user ?? null);
        }
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setAuthChecked(true);
      }
    }

    void loadUser();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        accountRef.current &&
        !accountRef.current.contains(event.target as Node)
      ) {
        setAccountOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setAccountOpen(false);
        setMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  function closeMenu() {
    setMenuOpen(false);
  }

  async function handleLogout() {
    setLoggingOut(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      setUser(null);
      setAccountOpen(false);
      closeMenu();
      router.refresh();
    } catch {
      window.alert("Unable to log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="site-header">
      <nav className="site-nav" aria-label="Main navigation">
        <Link
          href="/"
          className="brand"
          aria-label="Outlier Academy home"
          onClick={closeMenu}
        >
          <span className="brand-mark">
            <Image
              src="/outlier_logo.png"
              alt=""
              width={40}
              height={40}
              priority
              className="h-10 w-10 object-contain"
            />
          </span>
          <span className="brand-name">
            Outlier <b>Academy</b>
          </span>
        </Link>

        <div className="nav-links desktop-nav-links">
          {NAV_ITEMS.filter((item) => item.label !== "Mathematics").map((item) => (
            <Link key={item.href} href={item.href}>{item.label}</Link>
          ))}
          <div className="math-nav-dropdown" onMouseEnter={() => setMathMenuOpen(true)} onMouseLeave={() => setMathMenuOpen(false)}>
            <button type="button" className="math-nav-trigger" aria-expanded={mathMenuOpen} onClick={() => setMathMenuOpen((open) => !open)}>Mathematics <span aria-hidden="true">⌄</span></button>
            {mathMenuOpen && <div className="math-nav-menu">
              <Link href="/mathematics" onClick={() => setMathMenuOpen(false)}>Mathematics Resources ↗</Link>
              <a href="https://math.outlier.co.in/" onClick={() => setMathMenuOpen(false)}>Mathematics 3D Lab ↗</a>
              {mathLinks.map((link) => <a key={link.id} href={link.url} target={link.url.startsWith("http") ? "_blank" : undefined} rel={link.url.startsWith("http") ? "noopener noreferrer" : undefined}>{link.title} ↗</a>)}
            </div>}
          </div>
        </div>

<div className="nav-actions">
  <ThemeToggle />

<Link
  href="/donate"
  className="nav-donate nav-donate-icon"
  aria-label="Support Outlier Academy"
  title="Support Outlier Academy"
>
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="currentColor"
    className="donate-heart-icon"
  >
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z" />
  </svg>
</Link>

          {authChecked && !user && (
            <Link href="/join" className="nav-join">
              Join <span aria-hidden="true">↗</span>
            </Link>
          )}

          {user && (
            <div className="account-menu" ref={accountRef}>
              <button
                type="button"
                className="account-avatar-button"
                aria-label="Open account menu"
                aria-expanded={accountOpen}
                aria-haspopup="menu"
                onClick={() => setAccountOpen((open) => !open)}
              >
                {user.profileImageUrl ? (
                  <Image
                    src={user.profileImageUrl}
                    alt=""
                    width={40}
                    height={40}
                    unoptimized
                    className="account-avatar-image"
                  />
                ) : (
                  <span className="account-avatar-fallback" aria-hidden="true">
                    {user.name.trim().charAt(0).toUpperCase() || "♙"}
                  </span>
                )}
              </button>

              {accountOpen && (
                <div className="account-dropdown" role="menu">
                  <div className="account-dropdown-user">
                    <strong>{user.name}</strong>
                    <span>{user.email}</span>
                  </div>

                  <Link
                    href="/account"
                    role="menuitem"
                    onClick={() => setAccountOpen(false)}
                  >
                    My account <span aria-hidden="true">↗</span>
                  </Link>

                  <button
                    type="button"
                    role="menuitem"
                    disabled={loggingOut}
                    onClick={handleLogout}
                  >
                    {loggingOut ? "Logging out..." : "Logout"}
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className={`hamburger-icon ${menuOpen ? "is-open" : ""}`}>
              <span />
              <span />
              <span />
            </span>
          </button>
        </div>
      </nav>

      <div
        id="mobile-navigation"
        className={`mobile-nav-panel ${menuOpen ? "is-open" : ""}`}
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <div className="mobile-nav-links">
          {NAV_ITEMS.filter((item) => item.label !== "Mathematics").map((item) => (
            <Link key={item.href} href={item.href} tabIndex={menuOpen ? 0 : -1} onClick={closeMenu}>
              <span>{item.label}</span><span aria-hidden="true">↗</span>
            </Link>
          ))}
          <div className="mobile-math-nav">
            <button type="button" tabIndex={menuOpen ? 0 : -1} aria-expanded={mathMenuOpen} onClick={() => setMathMenuOpen((open) => !open)}>
              <span>Mathematics</span><span aria-hidden="true">{mathMenuOpen ? "−" : "+"}</span>
            </button>
            {mathMenuOpen && <div className="mobile-math-submenu">
              <Link href="/mathematics" tabIndex={menuOpen ? 0 : -1} onClick={closeMenu}>Mathematics Resources ↗</Link>
              <a href="https://math.outlier.co.in/" tabIndex={menuOpen ? 0 : -1} onClick={closeMenu}>Mathematics 3D Lab ↗</a>
              {mathLinks.map((link) => <a key={link.id} href={link.url} tabIndex={menuOpen ? 0 : -1} onClick={closeMenu}>{link.title} ↗</a>)}
            </div>}
          </div>

          <Link
  href="/donate"
  className="mobile-donate-link"
  tabIndex={menuOpen ? 0 : -1}
  onClick={closeMenu}
>
  <span>♥ Donate</span>
  <span aria-hidden="true">↗</span>
</Link>

          {authChecked && !user && (
            <>
              <Link
                href="/join"
                tabIndex={menuOpen ? 0 : -1}
                onClick={closeMenu}
              >
                <span>Join</span>
                <span aria-hidden="true">↗</span>
              </Link>
              <Link
                href="/login"
                tabIndex={menuOpen ? 0 : -1}
                onClick={closeMenu}
              >
                <span>Login</span>
                <span aria-hidden="true">↗</span>
              </Link>
            </>
          )}

          {user && (
            <>
              <Link
                href="/account"
                tabIndex={menuOpen ? 0 : -1}
                onClick={closeMenu}
              >
                <span>My account</span>
                <span aria-hidden="true">↗</span>
              </Link>
              <button
                type="button"
                tabIndex={menuOpen ? 0 : -1}
                disabled={loggingOut}
                onClick={handleLogout}
              >
                {loggingOut ? "Logging out..." : "Logout"}
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
