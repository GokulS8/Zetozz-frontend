'use client';

import { useEffect, useRef, useState } from 'react';
import BannerCard from './BannerCard';
import apiClient from '@/src/lib/apiClient';

export default function Banner() {
    const [banners, setBanners] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const fetchBanners = async () => {
            try {
                const response = await apiClient.get('/banners/get');

                if (response.data?.banners) {
                    setBanners(response.data.banners);
                }
            } catch (error) {
                console.error('Failed to fetch banners:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchBanners();
    }, []);

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-6">
                <div className="h-[450px] rounded-3xl bg-gray-100 animate-pulse" />
            </div>
        );
    }

    // Fallback banner
    if (!banners.length) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-6">
                <div className="relative h-[450px] rounded-3xl overflow-hidden">
                    <img
                        src="/fallback-banner.jpg"
                        alt="Luxury Banner"
                        className="w-full h-full object-cover"
                    />

                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <div className="text-center text-white">
                            <h2 className="text-4xl md:text-6xl font-bold">
                                Luxury Skincare
                            </h2>

                            <p className="mt-4 text-lg opacity-90">
                                Premium beauty crafted for timeless elegance
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <section
            ref={containerRef}
            className="
                max-w-7xl
                mx-auto
                flex
                gap-4
                overflow-x-auto
                snap-x
                snap-mandatory
                scrollbar-hide
                px-4
                py-4
            "
        >
            {banners.map((banner) => (
                <BannerCard
                    key={banner._id}
                    src={banner.imageUrl}
                    link={banner.link}
                />
            ))}
        </section>
    );
}
