'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import apiClient from '@/src/lib/apiClient';

const fallbackBanners = [
    {
        _id: 'fallback',
        imageUrl: 'https://images.unsplash.com/photo-1570554886111-e80fcca6a029?q=80&w=1800&auto=format&fit=crop',
        link: '/products',
    },
];

export default function HeroSection() {
    const [banners, setBanners] = useState([]);
    const [current, setCurrent] = useState(0);

    useEffect(() => {
        const fetchBanners = async () => {
            try {
                const res = await apiClient.get('/banners/get');
                setBanners(res.data?.banners || []);
            } catch (error) {
                console.error('Banner fetch failed:', error);
            }
        };

        fetchBanners();
    }, []);

    const slides = banners.length ? banners : fallbackBanners;

    useEffect(() => {
        if (!slides.length) return;

        const interval = setInterval(() => {
            setCurrent((prev) => (prev + 1) % slides.length);
        }, 5000);

        return () => clearInterval(interval);
    }, [slides.length]);

    return (
        <section className="relative w-[min(94%,1320px)] mx-auto mt-6 rounded-[8px] soft-shadow bg-[var(--secondary-bg)] overflow-hidden aspect-[16/9]">
            {slides.map((banner, index) => (
                <div
                    key={banner._id}
                    className={`absolute inset-0 transition-opacity duration-1000 ${
                        current === index ? 'opacity-100' : 'opacity-0'
                    }`}
                >
                    <img
                        src={banner.imageUrl}
                        alt="Zetozz skincare collection"
                        className="w-full h-full object-cover"
                    />

                    <div className="absolute inset-0 bg-gradient-to-r from-[rgba(45,29,20,0.72)] via-[rgba(45,29,20,0.28)] to-[rgba(45,29,20,0.08)]" />

                    <div className="absolute inset-0 flex items-center">
                        <div className="max-w-3xl px-4 sm:px-8 lg:px-16 text-white">
                            <p className="uppercase tracking-[0.38em] text-[9px] sm:text-xs mb-3 sm:mb-5 text-white/80 hidden sm:block">
                                Daily Rituals, Elevated
                            </p>

                            <h1 className="text-3xl sm:text-5xl lg:text-6xl xl:text-7xl font-semibold leading-[1.05] sm:leading-[0.95]">
                                Skincare that feels<span className="block sm:inline"> considered from first touch.</span>
                            </h1>

                            <p className="hidden sm:block max-w-xl mt-4 sm:mt-6 text-sm sm:text-base leading-6 sm:leading-7 text-white/86">
                                Botanical-led formulas, sensorial textures, and a calm shelf presence for routines that deserve better than noise.
                            </p>

                            <Link
                                href={'/products'}
                                className="inline-flex mt-4 sm:mt-8 h-10 sm:h-12 items-center justify-center rounded-full bg-white px-5 sm:px-7 text-xs sm:text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--bg)]"
                            >
                                Shop Collection
                            </Link>
                        </div>
                    </div>
                </div>
            ))}

            <div className="absolute bottom-4 right-4 hidden rounded-full border border-white/25 bg-white/12 px-3 sm:px-4 py-1.5 sm:py-2 text-[8px] sm:text-xs uppercase tracking-[0.24em] text-white backdrop-blur-md sm:block">
                Zetozz Essentials
            </div>

            <div className="absolute bottom-4 left-4 sm:bottom-7 sm:left-8 lg:left-16 flex gap-1.5 sm:gap-2 z-20">
                {slides.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => setCurrent(index)}
                        aria-label={`Show banner ${index + 1}`}
                        className={`h-1 rounded-full transition-all ${
                            current === index ? 'bg-white w-6 sm:w-10' : 'bg-white/45 w-3 sm:w-4'
                        }`}
                    />
                ))}
            </div>
        </section>
    );
}