'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import apiClient from '@/src/lib/apiClient';

export default function FeaturedProducts() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const res = await apiClient.get('/products/all?limit=4');

                if (res.data.success) {
                    setProducts(res.data.data);
                }
            } catch (error) {
                console.error('Error fetching products:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    return (
        <section className="py-20 bg-[var(--bg)]">
            <div className="max-w-7xl mx-auto px-6">
                <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                    <div>
                        <p className="section-kicker">The Edit</p>
                        <h2 className="mt-3 text-4xl sm:text-5xl font-semibold text-[var(--text)]">
                            Curated for your shelf.
                        </h2>
                        <p className="mt-3 max-w-xl text-sm leading-7 text-[var(--muted)]">
                            Exceptional formulations selected for a softer, brighter daily ritual.
                        </p>
                    </div>

                    <Link
                        href="/products"
                        className="inline-flex h-11 items-center justify-center rounded-full border border-[var(--line)] px-6 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--primary)] hover:text-[var(--primary)]"
                    >
                        View Collection
                    </Link>
                </div>

                {loading ? (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {[1, 2, 3, 4].map((item) => (
                            <div key={item} className="rounded-[8px] bg-white p-3">
                                <div className="aspect-[4/5] bg-[var(--secondary-bg)] animate-pulse rounded-[6px]" />
                                <div className="mt-4 h-3 bg-[var(--secondary-bg)] animate-pulse w-3/4" />
                                <div className="mt-2 h-3 bg-[var(--secondary-bg)] animate-pulse w-1/2" />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {products.map((product) => {
                            const variant = product.variants?.[0];

                            return (
                                <Link
                                    href={`/products/${product._id}`}
                                    key={product._id}
                                    className="group block rounded-[8px] bg-[var(--surface)] p-3 transition hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(67,45,34,0.12)]"
                                >
                                    <div className="relative aspect-[4/5] overflow-hidden rounded-[6px] bg-[var(--secondary-bg)]">
                                        <img
                                            src={variant?.images || '/placeholder-product.jpg'}
                                            alt={product.name}
                                            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                                        />

                                        <div className="absolute inset-x-3 bottom-3 translate-y-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                                            <span className="flex h-10 items-center justify-center rounded-full bg-white/92 text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--text)] backdrop-blur">
                                                Quick View
                                            </span>
                                        </div>
                                    </div>

                                    <div className="mt-4">
                                        <p className="text-[10px] uppercase tracking-[0.24em] text-[var(--primary)]">
                                            {product.category || 'Zetozz'}
                                        </p>
                                        <h3 className="mt-1 truncate text-sm font-semibold text-[var(--text)] sm:text-base">
                                            {product.name}
                                        </h3>
                                        <p className="mt-1 line-clamp-2 min-h-9 text-xs leading-5 text-[var(--muted)]">
                                            {product.description}
                                        </p>

                                        <div className="mt-3 flex items-center gap-2">
                                            <span className="font-semibold text-[var(--text)]">
                                                Rs. {variant?.price || 0}
                                            </span>
                                            {variant?.originalPrice && (
                                                <span className="text-xs text-[var(--muted)] line-through">
                                                    Rs. {variant.originalPrice}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
}
