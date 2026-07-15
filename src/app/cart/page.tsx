"use client";

import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft, ShoppingBag, ShoppingCart, Plus, Minus, Trash2, Loader2 } from "lucide-react";
import { fetchCart, updateCart } from "@/src/store/thunks/cartThunk";
import { updateItemQuantity, removeItemLocally } from "@/src/store/slices/cartSlice";

export default function CartPage() {
    const dispatch = useDispatch<any>();
    const { 
        items, 
        totalQuantity, 
        totalAmount, 
        loading, 
        error,
        coupon,
        discount
    } = useSelector((state: any) => state.cart);
    
    const [updatingItems, setUpdatingItems] = useState<Set<string>>(new Set());
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        dispatch(fetchCart());
    }, [dispatch]);

    // Clear error after 3 seconds
    useEffect(() => {
        if (errorMessage) {
            const timer = setTimeout(() => setErrorMessage(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [errorMessage]);

    const shippingTotal = items.reduce(
        (sum: number, item: any) => sum + (item.product?.shippingFee || 0),
        0
    );
    const subtotal = totalAmount;
    const discountedTotal = Math.max(0, subtotal - (discount || 0));
    const grandTotal = discountedTotal + shippingTotal;

    // Generate unique key for each cart item
    const getItemKey = (productId: string, variantId: string) => 
        `${productId}-${variantId}`;

    // Handle quantity change with immediate local update + background sync
    const handleQuantityChange = useCallback(async (
        productId: string,
        variantId: string,
        type: "increment" | "decrement"
    ) => {
        const itemKey = getItemKey(productId, variantId);
        
        // Find the current item
        const currentItem = items.find(
            (item: any) => item.product_id === productId && item.variant_id === variantId
        );

        if (!currentItem) return;

        // Calculate new quantity
        const newQuantity = type === "increment" 
            ? currentItem.quantity + 1 
            : Math.max(1, currentItem.quantity - 1);

        // Mark item as updating
        setUpdatingItems(prev => new Set(prev).add(itemKey));

        // 1. IMMEDIATE LOCAL UPDATE (Optimistic)
        dispatch(updateItemQuantity({
            product_id: productId,
            variant_id: variantId,
            quantity: newQuantity
        }));

        // 2. PREPARE FULL CART FOR BACKEND
        const updatedCartItems = items
            .map((item: any) => {
                if (item.product_id === productId && item.variant_id === variantId) {
                    return {
                        ...item,
                        quantity: newQuantity
                    };
                }
                return item;
            })
            .map((item: any) => ({
                product_id: item.product_id,
                variant_id: item.variant_id,
                quantity: item.quantity,
                price: item.price,
            }));

        // 3. SYNC WITH BACKEND IN BACKGROUND
        try {
            await dispatch(updateCart(updatedCartItems)).unwrap();
            // Remove updating state on success
            setUpdatingItems(prev => {
                const newSet = new Set(prev);
                newSet.delete(itemKey);
                return newSet;
            });
        } catch (error: any) {
            // If backend fails, revert to server state
            setErrorMessage("Failed to update cart. Please try again.");
            dispatch(fetchCart());
            setUpdatingItems(prev => {
                const newSet = new Set(prev);
                newSet.delete(itemKey);
                return newSet;
            });
            console.error("Failed to update cart:", error);
        }
    }, [items, dispatch]);

    // Handle remove item with immediate local update + background sync
    const handleRemoveItem = useCallback(async (productId: string, variantId: string) => {
        const itemKey = getItemKey(productId, variantId);
        
        // Mark item as updating
        setUpdatingItems(prev => new Set(prev).add(itemKey));

        // 1. IMMEDIATE LOCAL REMOVE (Optimistic)
        dispatch(removeItemLocally({
            product_id: productId,
            variant_id: variantId
        }));

        // 2. PREPARE UPDATED CART FOR BACKEND
        const updatedCartItems = items
            .filter(
                (item: any) =>
                    !(
                        item.product_id === productId &&
                        item.variant_id === variantId
                    )
            )
            .map((item: any) => ({
                product_id: item.product_id,
                variant_id: item.variant_id,
                quantity: item.quantity,
                price: item.price,
            }));

        // 3. SYNC WITH BACKEND IN BACKGROUND
        try {
            await dispatch(updateCart(updatedCartItems)).unwrap();
            // Remove updating state on success
            setUpdatingItems(prev => {
                const newSet = new Set(prev);
                newSet.delete(itemKey);
                return newSet;
            });
        } catch (error: any) {
            // If backend fails, revert to server state
            setErrorMessage("Failed to remove item. Please try again.");
            dispatch(fetchCart());
            setUpdatingItems(prev => {
                const newSet = new Set(prev);
                newSet.delete(itemKey);
                return newSet;
            });
            console.error("Failed to remove item:", error);
        }
    }, [items, dispatch]);

    // Handle bulk update (optional)
    const handleBulkUpdate = useCallback(async () => {
        const payload = items.map((item: any) => ({
            product_id: item.product_id,
            variant_id: item.variant_id,
            quantity: item.quantity,
            price: item.price,
        }));

        // Mark all items as updating
        const allKeys = new Set<any>(items.map((item: any) => 
            getItemKey(item.product_id, item.variant_id)
        ));
        setUpdatingItems(allKeys);

        try {
            await dispatch(updateCart(payload)).unwrap();
            setUpdatingItems(new Set());
            setErrorMessage(null);
        } catch (error: any) {
            setErrorMessage("Failed to update cart. Please try again.");
            dispatch(fetchCart());
            setUpdatingItems(new Set());
            console.error("Failed to update cart:", error);
        }
    }, [items, dispatch]);

    if (loading && items.length === 0) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-[var(--secondary-bg)] border-t-[var(--primary)]"></div>
            </div>
        );
    }
    return (
        <div className="min-h-screen bg-[var(--bg)]">
            <div className="page-shell py-6">
                {/* Error Message */}
                {errorMessage && (
                    <div className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-600 border border-red-200">
                        {errorMessage}
                    </div>
                )}

                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-bold text-[var(--text)] md:text-3xl">
                            Shopping Cart
                        </h1>
                        <p className="mt-1 text-sm text-[var(--muted)]">
                            {totalQuantity} item{totalQuantity === 1 ? "" : "s"} ready for checkout
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        
                        <Link
                            href="/products"
                            className="inline-flex items-center gap-2 rounded-full border border-[var(--secondary-bg)] bg-white px-4 py-2 text-sm font-medium text-[var(--text)] shadow-sm transition-all hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:text-white"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Continue Shopping
                        </Link>
                    </div>
                </div>

                {items.length === 0 ? (
                    <div className="flex min-h-[45vh] flex-col items-center justify-center rounded-[8px] border border-[var(--line)] bg-[var(--surface)] px-6 text-center shadow-sm">
                        <ShoppingCart className="h-14 w-14 text-[var(--primary)]" />
                        <h2 className="mt-4 text-xl font-semibold text-[var(--text)]">
                            Your cart is empty
                        </h2>
                        <p className="mt-2 max-w-md text-sm text-[var(--muted)]">
                            Add your favorite Zetozz products and they will appear here.
                        </p>
                        <Link
                            href="/products"
                            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--text)] px-5 py-2.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:shadow-lg"
                        >
                            <ShoppingBag className="h-4 w-4" />
                            Browse Products
                        </Link>
                    </div>
                ) : (
                    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
                        <div className="space-y-4">
                            {items.map((item: any) => {
                                const itemKey = getItemKey(item.product_id, item.variant_id);
                                const isUpdating = updatingItems.has(itemKey);

                                return (
                                    <div
                                        key={itemKey}
                                        className={`grid gap-4 rounded-[8px] border border-[var(--line)] bg-[var(--surface)] p-4 shadow-sm transition-opacity sm:grid-cols-[120px_minmax(0,1fr)_auto] ${
                                            isUpdating ? 'opacity-70' : ''
                                        }`}
                                    >
                                        <Link
                                            href={`/products/${item.product_id}`}
                                            className="block"
                                            >
                                        <img
                                            src={item.variant?.images || "/ZetozzLogo.png"}
                                            alt={item.product?.name || "Cart item"}
                                            className="h-28 w-full rounded-lg bg-[var(--bg)] object-contain sm:h-28 sm:w-28"
                                        />
                                        </Link>

                                        <div className="min-w-0">
                                            <p className="text-xs font-medium uppercase tracking-[2px] text-[var(--primary)]">
                                                {item.product?.category?.name || "Product"}
                                            </p>
                                            <h2 className="mt-1 text-lg font-semibold text-[var(--text)]">
                                                {item.product?.name || "Unavailable product"}
                                            </h2>
                                            {item.variant?.quantity && (
                                                <p className="mt-2 text-sm text-[var(--muted)]">
                                                    {item.variant.quantity}g variant
                                                </p>
                                            )}
                                            <div className="mt-3 flex items-center gap-3">
                                                <button
                                                    onClick={() =>
                                                        handleQuantityChange(
                                                            item.product_id,
                                                            item.variant_id,
                                                            "decrement"
                                                        )
                                                    }
                                                    className="rounded-lg border p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
                                                    disabled={item.quantity <= 1 || isUpdating}
                                                >
                                                    <Minus size={16} />
                                                </button>

                                                <span className="w-8 text-center font-semibold">
                                                    {item.quantity}
                                                </span>

                                                <button
                                                    onClick={() =>
                                                        handleQuantityChange(
                                                            item.product_id,
                                                            item.variant_id,
                                                            "increment"
                                                        )
                                                    }
                                                    className="rounded-lg border p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
                                                    disabled={isUpdating}
                                                >
                                                    <Plus size={16} />
                                                </button>

                                                {isUpdating && (
                                                    <Loader2 className="h-4 w-4 animate-spin text-[var(--primary)]" />
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex flex-row items-center justify-between gap-4 text-left sm:flex-col sm:items-end sm:text-right">
                                            <div>
                                                <p className="text-lg font-bold text-[var(--primary)]">
                                                    Rs. {(item.price * item.quantity).toLocaleString()}
                                                </p>
                                                <p className="mt-1 text-xs text-[var(--muted)]">
                                                    Rs. {item.price.toLocaleString()} each
                                                </p>
                                            </div>

                                            <button
                                                onClick={() =>
                                                    handleRemoveItem(item.product_id, item.variant_id)
                                                }
                                                className="mt-6 flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-red-500 transition-all hover:bg-red-50 hover:text-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
                                                disabled={isUpdating}
                                            >
                                                <Trash2 size={16} />
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <aside className="h-fit rounded-[8px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-sm">
                            <h2 className="text-lg font-semibold text-[var(--text)]">
                                Order Summary
                            </h2>

                            <div className="mt-5 space-y-3 text-sm">
                                <div className="flex justify-between text-[var(--muted)]">
                                    <span>Subtotal</span>
                                    <span>Rs. {totalAmount.toLocaleString()}</span>
                                </div>
                                
                                {discount > 0 && (
                                    <div className="flex justify-between text-green-600">
                                        <span>Discount {coupon && `(${coupon})`}</span>
                                        <span>-Rs. {discount.toLocaleString()}</span>
                                    </div>
                                )}
                                
                                <div className="flex justify-between text-[var(--muted)]">
                                    <span>Shipping</span>
                                    <span>Rs. {shippingTotal.toLocaleString()}</span>
                                </div>
                                
                                <div className="border-t border-[var(--secondary-bg)] pt-3">
                                    <div className="flex justify-between text-base font-bold text-[var(--text)]">
                                        <span>Total</span>
                                        <span>Rs. {grandTotal.toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>

                            <Link
                                href="/checkout"
                                className="mobile-sticky-action mt-6 block w-full rounded-full bg-[var(--text)] px-5 py-3 text-center text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg"
                            >
                                Proceed to Checkout
                            </Link>
                        </aside>
                    </div>
                )}
            </div>
        </div>
    );
}
