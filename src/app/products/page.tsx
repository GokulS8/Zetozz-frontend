'use client';

import React, { useEffect, useState } from 'react';
import apiClient from '@/src/lib/apiClient';
import ProductCard from './ProductCard';

type ProductType = {
    _id: string;
    name: string;
    description: string;
    category: string;
    shippingFee: number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    variants: {
        _id: string;
        quantity: number;
        price: number;
        images: string;
        cloudinaryId: string;
        stock: number;
        isActive: boolean;
    }[];
};

const Products = () => {
    const [productData, setProductData] = useState<ProductType[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await apiClient.get('/products/all');
                setProductData(response.data.data || []);
            } catch (error) {
                console.error('Error fetching product data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="mx-auto max-w-7xl px-6 py-14">
                <div className="mb-10 h-32 rounded-[8px] bg-[var(--secondary-bg)] animate-pulse" />
                <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
                        <div key={item} className="rounded-[8px] bg-white p-3">
                            <div className="aspect-[4/5] rounded-[6px] bg-[var(--secondary-bg)] animate-pulse" />
                            <div className="mt-4 h-3 w-3/4 bg-[var(--secondary-bg)] animate-pulse" />
                            <div className="mt-2 h-3 w-1/2 bg-[var(--secondary-bg)] animate-pulse" />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <section className="min-h-screen bg-[var(--bg)] py-6 sm:py-10">
            <div className="page-shell">
                <div className="mb-8 overflow-hidden rounded-[8px] bg-[var(--text)] px-5 py-8 text-white shadow-[0_20px_55px_rgba(67,45,34,0.18)] sm:px-10 sm:py-10">
                    <p className="text-xs uppercase tracking-[0.3em] text-white/60">
                        Shop Zetozz
                    </p>
                    <h1 className="mt-3 text-3xl font-semibold leading-tight sm:text-5xl">
                        Skincare essentials
                    </h1>
                    <p className="mt-3 max-w-2xl text-sm leading-7 text-white/70">
                        Browse thoughtful formulas, daily ritual staples, and shelf-worthy care.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                    {productData.map((product) => (
                        <ProductCard key={product._id} product={product} />
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Products;
