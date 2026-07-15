'use client'

import React, { useState, useEffect } from 'react'
import { ShoppingCart, Menu, X, LogIn } from "lucide-react"
import { CgProfile } from "react-icons/cg";
import { useGeneralContext } from '../context/generalContext';
import Link from 'next/link'
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { store } from '../store/store';
import { fetchCart } from '../store/thunks/cartThunk';
import { AUTH_TOKEN_KEY } from '../lib/apiClient';
import { clearCartLocal } from "../store/slices/cartSlice"; // adjust path if needed


export default function Navbar() {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
    const [isScrolled, setIsScrolled] = useState(false)
    const { logedin, setLogedin } = useGeneralContext();
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const router = useRouter();
    const dispatch = useDispatch<any>();

    const cart = useSelector(
        (state: ReturnType<typeof store.getState>) => state.cart);
    const cartLength = cart.length || cart.items?.length || 0;

    useEffect(() => {
        if (logedin) {
            dispatch(fetchCart());
        }
    }, [dispatch, logedin]);
    // Scroll Shadow
    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20)
        }

        // Run once initially
        handleScroll()

        window.addEventListener("scroll", handleScroll)

        return () => {
            window.removeEventListener("scroll", handleScroll)
        }
    }, [])


    // Close mobile menu on desktop resize
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth >= 1024) {
                setIsMobileMenuOpen(false)
            }
        }

        window.addEventListener("resize", handleResize)

        return () => {
            window.removeEventListener("resize", handleResize)
        }
    }, [])


    // Prevent background scroll when mobile menu opens
    useEffect(() => {
        if (isMobileMenuOpen) {
            document.body.style.overflow = "hidden"
        } else {
            document.body.style.overflow = "auto"
        }

        return () => {
            document.body.style.overflow = "auto"
        }
    }, [isMobileMenuOpen])


    const handleLogout = () => {
        localStorage.removeItem(AUTH_TOKEN_KEY);
        dispatch(clearCartLocal()); 
        window.dispatchEvent(new Event("zetozz-auth-change"));
        setShowProfileMenu(false);
        setLogedin(false);
        router.replace("/login");
    };
    return (
        <>
            {/* Navbar */}
            <nav
                className={`
                fixed top-0 left-0 w-full z-50
                min-h-16 sm:min-h-20
                will-change-transform
                flex items-center justify-between
                px-4 sm:px-8 lg:px-14
                bg-[var(--surface)]/88 backdrop-blur-xl
                border-b border-[var(--line)]
                transition-all duration-300
                ${isScrolled ? 'shadow-md shadow-black/5' : ''}
                `}
            >

                {/* LEFT */}
                <div className="flex items-center gap-6 lg:gap-14">

                    {/* Logo */}
                    <div className="shrink-0">
                        <img
                            src="/ZetozzLogo.PNG"
                            alt="Zetozz Logo"
                            className="h-9 w-auto object-contain sm:h-11 lg:h-12"
                        />
                    </div>

                    {/* Desktop Nav */}
                    <div className="hidden lg:flex items-center gap-8 xl:gap-10">

                        <Link
                            href="/"
                            className="relative text-[var(--text)] font-medium hover:text-[var(--primary)] transition duration-300 after:absolute after:left-0 after:-bottom-1 after:h-[2px] after:w-0 after:bg-[var(--primary)] after:transition-all after:duration-300 hover:after:w-full"
                        >
                            Home
                        </Link>

                        <Link
                            href="/products"
                            className="relative text-[var(--text)] font-medium hover:text-[var(--primary)] transition duration-300 after:absolute after:left-0 after:-bottom-1 after:h-[2px] after:w-0 after:bg-[var(--primary)] after:transition-all after:duration-300 hover:after:w-full"
                        >
                            Products
                        </Link>

                        <Link
                            href="/aboutus"
                            className="relative text-[var(--text)] font-medium hover:text-[var(--primary)] transition duration-300 after:absolute after:left-0 after:-bottom-1 after:h-[2px] after:w-0 after:bg-[var(--primary)] after:transition-all after:duration-300 hover:after:w-full"
                        >
                            About Us
                        </Link>

                    </div>
                </div>

                {/* CENTER TEXT */}
                <div className="hidden xl:flex absolute left-1/2 -translate-x-1/2">
                    <p className="text-xs tracking-[6px] uppercase text-[var(--accent)] italic whitespace-nowrap">
                        Your Best Friend
                    </p>
                </div>

                {/* RIGHT */}
                <div className="flex items-center gap-3 sm:gap-5">

                    {/* Desktop Icons */}
                    <div className="sm:flex items-center gap-2">
                        <div className="relative">
                            <Link href="/cart" className="block p-2 rounded-full hover:bg-[var(--secondary-bg)] transition duration-300 group">
                                <ShoppingCart
                                    size={20}
                                    className="text-[var(--text)] group-hover:text-[var(--primary)] transition duration-300"
                                />
                            </Link>

                            {cartLength > 0 && (
                                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-amber-400 text-black text-[10px] font-bold shadow-md">
                                    {cartLength}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="hidden lg:block h-7 w-px bg-[var(--secondary-bg)]"></div>

                    {/* Desktop Buttons */}
                    <div className="lg:flex items-center gap-3">
                        {logedin ? (
                            <div className="relative">
                                <button
                                    onClick={() => setShowProfileMenu(!showProfileMenu)}
                                    className="p-2 rounded-full hover:bg-[var(--secondary-bg)] transition duration-300 group"
                                >
                                    <CgProfile
                                        size={20}
                                        className="text-[var(--text)] group-hover:text-[var(--primary)] transition duration-300"
                                    />
                                </button>

                                {showProfileMenu && (
                                    <div className="absolute right-0 mt-3 w-44 rounded-xl border border-[var(--secondary-bg)] bg-[var(--bg)] shadow-xl overflow-hidden z-50">
                                        <Link
                                            href="/profile"
                                            onClick={() => setShowProfileMenu(false)}
                                            className="block px-4 py-3 text-sm text-[var(--text)] hover:bg-[var(--secondary-bg)] transition"
                                        >
                                            Profile
                                        </Link>

                                        <Link
                                            href="/settings"
                                            onClick={() => setShowProfileMenu(false)}
                                            className="block px-4 py-3 text-sm text-[var(--text)] hover:bg-[var(--secondary-bg)] transition"
                                        >
                                            Settings
                                        </Link>

                                        <button
                                            onClick={handleLogout}
                                            className="w-full text-left px-4 py-3 text-sm text-red-500 hover:bg-[var(--secondary-bg)] transition border-t border-[var(--secondary-bg)]"
                                        >
                                            Logout
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <Link
                                href="/login"
                                className="p-2 rounded-full hover:bg-[var(--secondary-bg)] transition duration-300 group"
                            >
                                <LogIn
                                    size={20}
                                    className="text-[var(--text)] group-hover:text-[var(--primary)] transition duration-300"
                                />
                            </Link>
                        )}

                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    className="lg:hidden p-2 rounded-full hover:bg-[var(--secondary-bg)] transition focus-ring"
                    >
                        {
                            isMobileMenuOpen
                                ? <X size={24} className="text-[var(--text)]" />
                                : <Menu size={24} className="text-[var(--text)]" />
                        }
                    </button>

                </div>

            </nav>

            {/* Mobile Menu */}
            <div
                className={`
                lg:hidden fixed top-16 sm:top-20 left-0 w-full z-40
                bg-[var(--surface)]/96 backdrop-blur-xl
                border-b border-[var(--line)]
                overflow-hidden
                transition-all duration-300 ease-in-out
                ${isMobileMenuOpen
                        ? 'max-h-screen opacity-100'
                        : 'max-h-0 opacity-0'
                    }
                `}
            >

                <div className="px-6 py-6 flex flex-col gap-5">

                    {/* Mobile Links */}
                    <div className="flex flex-col gap-5">

                        <Link
                            href="/"
                            className="text-[var(--text)] hover:text-[var(--primary)] transition"
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            Home
                        </Link>

                        <Link
                            href="/products"
                            className="text-[var(--text)] hover:text-[var(--primary)] transition"
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            Products
                        </Link>

                        <Link
                            href="/aboutus"
                            className="text-[var(--text)] hover:text-[var(--primary)] transition"
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            About Us
                        </Link>

                    </div>

                    {/* Mobile Center Text */}
                    <div className="pt-2">
                        <p className="text-center text-xs tracking-[5px] uppercase text-[var(--accent)] italic">
                            Your Best Friend
                        </p>
                    </div>
                    {/* Mobile Buttons */}
                    <div className="flex flex-col gap-3 pt-4">

                        {logedin ? (
                            <>
                                <Link href="/profile" onClick={() => setIsMobileMenuOpen(false)} className="w-full py-2.5 rounded-full border border-[var(--primary)] text-center text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white transition duration-300">
                                    Profile
                                </Link>

                                <button onClick={() => {
                                    setIsMobileMenuOpen(false);
                                    handleLogout();
                                }} className="w-full py-2.5 rounded-full bg-[var(--primary)] text-center text-white hover:bg-[var(--primary-dark)] transition duration-300">
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link href="/login" onClick={() => setIsMobileMenuOpen(false)} className="w-full py-2.5 rounded-full border border-[var(--primary)] text-center text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white transition duration-300">
                                    Login
                                </Link>

                                <Link href="/signup" onClick={() => setIsMobileMenuOpen(false)} className="w-full py-2.5 rounded-full bg-[var(--primary)] text-center text-white hover:bg-[var(--primary-dark)] transition duration-300">
                                    Sign Up
                                </Link>
                            </>
                        )}

                    </div>

                </div>

            </div>
        </>
    )
}
