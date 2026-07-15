"use client";

import Link from "next/link";

interface ProductType {
    _id: string;
    name: string;
    description: string;
    category: string;
    shippingFee: number;
    variants: Array<{
        quantity: number;
        price: number;
        images: string;
        cloudinaryId: string;
        stock: number;
    }>;
}

export default function ProductCard({
    product,
}: {
    product: ProductType;
}) {
    const variant = product.variants?.[0];
    const price = variant?.price ?? 0;

    return (
        <Link href={`/products/${product._id}`} className="group block h-full">
            <div className="flex h-full w-full flex-col overflow-hidden rounded-[8px] border border-[var(--line)] bg-[var(--surface)] p-3 shadow-[0_10px_28px_rgba(67,45,34,0.07)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(67,45,34,0.13)]">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[6px] bg-[var(--secondary-bg)]">
                    <img
                        src={variant?.images || "/placeholder-product.jpg"}
                        alt={product.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    {variant && variant.stock <= 5 && (
                        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">
                            Low Stock
                        </span>
                    )}
                </div>

                <div className="mt-4 flex flex-1 flex-col">
                    <p className="line-clamp-1 text-[10px] uppercase tracking-[0.22em] text-[var(--primary)]">
                        {product.category || "Zetozz"}
                    </p>

                    <h3 className="mt-1 line-clamp-1 text-sm font-semibold text-[var(--text)] sm:text-base">
                        {product.name}
                    </h3>

                    <p className="mt-1 line-clamp-2 min-h-10 text-xs leading-5 text-[var(--muted)]">
                        {product.description}
                    </p>

                    <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                        <span className="whitespace-nowrap text-base font-semibold text-[var(--text)]">
                            Rs. {price}
                        </span>

                        <span className="whitespace-nowrap rounded-full border border-[var(--line)] px-3 py-1.5 text-[11px] font-semibold text-[var(--primary)] transition group-hover:border-[var(--primary)] group-hover:bg-[var(--primary)] group-hover:text-white">
                            Details
                        </span>
                    </div>
                </div>
            </div>
        </Link>
    );
}
