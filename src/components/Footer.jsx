'use client';

import Link from 'next/link';
import { FaFacebookF, FaInstagram, FaPinterestP } from 'react-icons/fa';
import { FiMail, FiMapPin, FiPhone } from 'react-icons/fi';

const shopLinks = [
    ['All Products', '/products'],
    ['New Arrivals', '/new-arrivals'],
    ['Best Sellers', '/best-sellers'],
    ['Gift Sets', '/collections'],
];

const supportLinks = [
    ['About Us', '/aboutus'],
    ['Contact', '/contact'],
    ['FAQ', '/faq'],
    ['Shipping', '/shipping'],
];

export default function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="border-t border-[var(--line)] bg-[var(--surface)]">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-12 lg:py-14">
                <div className="grid gap-6 sm:gap-10 md:grid-cols-[1.4fr_0.8fr_0.8fr_1fr]">
                    {/* Brand Section - Hidden on mobile except logo */}
                    <div>
                        <Link href="/" className="inline-flex items-center gap-3">
                            <img
                                src="/ZetozzLogo.PNG"
                                alt="Zetozz"
                                className="h-8 sm:h-10 w-auto object-contain"
                            />
                        </Link>

                        {/* Hidden on mobile */}
                        <p className="hidden sm:block mt-3 sm:mt-5 max-w-sm text-xs sm:text-sm leading-6 sm:leading-7 text-[var(--muted)]">
                            Refined skincare essentials made for calm routines, visible care, and beautiful shelves.
                        </p>

                        {/* Social icons - Hidden on mobile */}
                        <div className="hidden sm:flex mt-3 sm:mt-6 items-center gap-2 sm:gap-3">
                            {[
                                [FaInstagram, 'Instagram'],
                                [FaFacebookF, 'Facebook'],
                                [FaPinterestP, 'Pinterest'],
                            ].map(([Icon, label]) => (
                                <Link
                                    key={label}
                                    href="#"
                                    aria-label={label}
                                    className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-[var(--line)] text-[var(--muted)] transition hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:text-white"
                                >
                                    <Icon size={13} className="sm:w-[15px] sm:h-[15px]" />
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Shop Links - Visible on mobile with smaller text */}
                    <div>
                        <h4 className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.28em] text-[var(--primary)]">
                            Shop
                        </h4>
                        <ul className="mt-2 sm:mt-4 space-y-2 sm:space-y-3">
                            {shopLinks.map(([label, href]) => (
                                <li key={label}>
                                    <Link href={href} className="text-xs sm:text-sm text-[var(--muted)] transition hover:text-[var(--primary)]">
                                        {label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Support Links - Hidden on mobile */}
                    <div className="hidden sm:block">
                        <h4 className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.28em] text-[var(--primary)]">
                            Support
                        </h4>
                        <ul className="mt-2 sm:mt-4 space-y-2 sm:space-y-3">
                            {supportLinks.map(([label, href]) => (
                                <li key={label}>
                                    <Link href={href} className="text-xs sm:text-sm text-[var(--muted)] transition hover:text-[var(--primary)]">
                                        {label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact Info - Hidden on mobile */}
                    <div className="hidden sm:block">
                        <h4 className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.28em] text-[var(--primary)]">
                            Contact
                        </h4>
                        <ul className="mt-2 sm:mt-4 space-y-2 sm:space-y-3">
                            <li className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm text-[var(--muted)]">
                                <FiMail className="shrink-0 text-[var(--primary)]" size={14} />
                                <span className="truncate">hello@zetozz.com</span>
                            </li>
                            <li className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm text-[var(--muted)]">
                                <FiPhone className="shrink-0 text-[var(--primary)]" size={14} />
                                +1 (555) 123-4567
                            </li>
                            <li className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm text-[var(--muted)]">
                                <FiMapPin className="shrink-0 text-[var(--primary)]" size={14} />
                                New York, NY
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar - Compact on mobile */}
                <div className="mt-6 sm:mt-10 flex flex-col gap-2 sm:gap-4 border-t border-[var(--line)] pt-4 sm:pt-6 text-[10px] sm:text-xs text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between">
                    <p>&copy; {currentYear} Zetozz. All rights reserved.</p>
                    <div className="flex flex-wrap items-center gap-x-4 sm:gap-x-6 gap-y-1 sm:gap-y-2">
                        <Link href="/privacy" className="transition hover:text-[var(--primary)]">
                            Privacy
                        </Link>
                        <Link href="/terms" className="transition hover:text-[var(--primary)]">
                            Terms
                        </Link>
                        {/* Hidden on mobile */}
                        <span className="hidden sm:inline">Crafted with care</span>
                    </div>
                </div>
            </div>
        </footer>
    );
}