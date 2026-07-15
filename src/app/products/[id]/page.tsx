"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import apiClient from "@/src/lib/apiClient";
import { useDispatch, useSelector } from "react-redux";
import { addToCart, updateCartItem, fetchCart } from "@/src/store/thunks/cartThunk";
import { toast } from 'react-toastify';
import { useGeneralContext } from "../../../context/generalContext";
import {
    ShoppingCart,
    Truck,
    ShieldCheck,
    CreditCard,
    Info,
    Minus,
    Plus,
    ChevronRight,
    CheckCircle,
    AlertCircle,
    ArrowLeft
} from "lucide-react";

interface VariantType {
    _id: string;
    quantity: number;
    price: number;
    images: string;
    cloudinaryId: string;
    stock: number;
    isActive: boolean;
}

interface ProductType {
    _id: string;
    name: string;
    description: string;
    category: string;
    shippingFee: number;
    isActive: boolean;
    variants: VariantType[];
}

interface CartItemType {
    _id: string;
    product_id: string;
    variant_id: string;
    quantity: number;
    price: number;
    product: {
        _id: string;
        name: string;
    };
    variant: {
        _id: string;
        quantity: number;
        price: number;
        images: string;
    };
}

export default function ProductDetails() {
    const params = useParams();
    const router = useRouter();
    const dispatch = useDispatch<any>();

    const [product, setProduct] = useState<ProductType | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedVariant, setSelectedVariant] = useState<VariantType | null>(null);
    const [quantity, setQuantity] = useState(1);
    const [addingToCart, setAddingToCart] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [pendingAddToCart, setPendingAddToCart] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);

    const { logedin } = useGeneralContext();
    const cart = useSelector((state: any) => state.cart);

    // Get the current cart item if it exists
    const getCartItem = useCallback(() => {
        if (!selectedVariant || !cart.items) return null;
        return cart.items.find(
            (item: CartItemType) =>
                item.product_id === params.id &&
                item.variant_id === selectedVariant._id
        );
    }, [selectedVariant, cart.items, params.id]);

    const cartItem = getCartItem();
    const cartItemQuantity = cartItem?.quantity || 0;
    const inCart = cartItemQuantity > 0;

    // Fetch cart when user logs in
    useEffect(() => {
        if (logedin) {
            dispatch(fetchCart());
        }
    }, [logedin, dispatch]);

    // Update quantity when cart changes (for the current variant)
    useEffect(() => {
        if (logedin && cart.items && selectedVariant) {
            const currentCartItem = cart.items.find(
                (item: CartItemType) =>
                    item.product_id === params.id &&
                    item.variant_id === selectedVariant._id
            );
            // If the item exists in cart, set quantity to cart quantity
            if (currentCartItem) {
                setQuantity(currentCartItem.quantity);
            } else {
                // If not in cart, reset to 1
                setQuantity(1);
            }
        }
    }, [cart.items, selectedVariant, logedin, params.id]);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const response = await apiClient.get(`/products/get/${params.id}`);
                setProduct(response.data.data);

                if (response.data.data.variants?.length > 0) {
                    setSelectedVariant(response.data.data.variants[0]);
                }
            } catch (error) {
                console.error("Error fetching product:", error);
                setError("Failed to load product");
            } finally {
                setLoading(false);
            }
        };

        if (params.id) {
            fetchProduct();
        }
    }, [params.id]);

    // Check for pending add to cart after login
    useEffect(() => {
        const pendingAdd = sessionStorage.getItem('pendingAddToCart');
        if (logedin && pendingAdd === 'true' && cart.items) {
            const pendingProductId = sessionStorage.getItem('pendingProductId');
            const pendingVariantId = sessionStorage.getItem('pendingVariantId');
            const pendingQuantity = parseInt(sessionStorage.getItem('pendingQuantity') || '1');

            // Clear pending items
            sessionStorage.removeItem('pendingAddToCart');
            sessionStorage.removeItem('pendingProductId');
            sessionStorage.removeItem('pendingVariantId');
            sessionStorage.removeItem('pendingQuantity');

            // Only auto-add if we're on the same product page
            if (pendingProductId && pendingVariantId && pendingProductId === params.id && !pendingAddToCart) {
                // Check if already in cart
                const existingItem = cart.items.find(
                    (item: CartItemType) =>
                        item.product_id === pendingProductId &&
                        item.variant_id === pendingVariantId
                );

                if (existingItem) {
                    // Already in cart, show message
                    toast.info(`Item already in cart (Quantity: ${existingItem.quantity})`);
                    sessionStorage.removeItem('redirectAfterLogin');
                    // Update quantity to match cart
                    setQuantity(existingItem.quantity);
                } else {
                    // Not in cart, add it
                    setPendingAddToCart(true);
                    setTimeout(async () => {
                        await performAddToCart(pendingProductId, pendingVariantId, pendingQuantity);
                        setPendingAddToCart(false);
                        // Refetch cart to get updated data
                        await dispatch(fetchCart());
                    }, 500);
                }
            }
        }
    }, [logedin, cart.items]);

    const handleQuantityChange = async (type: "increment" | "decrement") => {
        let newQuantity = quantity;

        if (type === "increment" && selectedVariant) {

            newQuantity = quantity + 1;
            setQuantity(newQuantity);
        } else if (type === "decrement" && quantity > 1) {
            newQuantity = quantity - 1;
            setQuantity(newQuantity);
        } else {
            return;
        }

        // If item is in cart and user is logged in, update cart immediately
        if (inCart && logedin && cartItem) {
            console.log("cart item", cartItem)
            try {
                setIsUpdating(true);
                await dispatch((updateCartItem as any)({
                    itemId: cartItem.product_id,
                    quantity: newQuantity,
                    variant_id: cartItem.variant_id
                })).unwrap();

                // Refetch cart to get updated data
                await dispatch(fetchCart());
            } catch (error: any) {
                console.error("Error updating cart:", error);
                toast.error(error || "Failed to update cart");
                // Revert quantity on error
                setQuantity(cartItem.quantity);
            } finally {
                setIsUpdating(false);
            }
        }
    };

    const performAddToCart = async (productId: string, variantId: string, qty: number) => {
        try {
            const cartData: any = {
                productId: productId,
                variantId: variantId,
                quantity: qty,
            };

            const result = await dispatch((addToCart as any)(cartData)).unwrap();

            toast.success(`Item added to cart successfully!`, {
                icon: <CheckCircle className="h-5 w-5 text-green-500" />
            });

            sessionStorage.removeItem('redirectAfterLogin');
            // Refetch cart to get updated data
            await dispatch(fetchCart());
            return result;

        } catch (error: any) {
            console.error("Error adding to cart:", error);
            const errorMessage = error || "Failed to add to cart";
            setError(errorMessage);
            toast.error(errorMessage);
            throw error;
        }
    };

    const handleAddToCart = async () => {
        // Check if user is logged in
        if (!logedin) {
            // Store current path and pending action
            sessionStorage.setItem('redirectAfterLogin', window.location.pathname);
            sessionStorage.setItem('pendingAddToCart', 'true');
            sessionStorage.setItem('pendingProductId', params.id as string);
            sessionStorage.setItem('pendingVariantId', selectedVariant?._id || '');
            sessionStorage.setItem('pendingQuantity', quantity.toString());

            toast.info('Please login to add items to cart');
            router.push('/login');
            return;
        }

        if (!product?._id || !selectedVariant) {
            setError("Please select a variant");
            return;
        }

        // Check if item is already in cart
        const existingItem = cart.items?.find(
            (item: CartItemType) =>
                item.product_id === params.id &&
                item.variant_id === selectedVariant._id
        );

        if (existingItem) {
            // Item exists in cart, update quantity
            const newQuantity = quantity;

            // If quantity hasn't changed, show message
            if (newQuantity === existingItem.quantity) {
                toast.info(`Quantity is already ${newQuantity}`);
                return;
            }

            try {
                setAddingToCart(true);
                // Update cart item quantity using the item ID
                await dispatch((updateCartItem as any)({
                    itemId: existingItem._id,
                    quantity: newQuantity
                })).unwrap();

                toast.success(`Cart updated! Quantity: ${newQuantity}`);
                // Refetch cart to get updated data
                await dispatch(fetchCart());
            } catch (error: any) {
                console.error("Error updating cart:", error);
                setError(error || "Failed to update cart");
                toast.error(error || "Failed to update cart");
                // Revert quantity on error
                setQuantity(existingItem.quantity);
            } finally {
                setAddingToCart(false);
            }
            return;
        }

        // Item not in cart, add new
        setAddingToCart(true);
        setError(null);

        try {
            const cartData: any = {
                productId: product._id,
                variantId: selectedVariant._id,
                quantity: quantity,
            };

            await dispatch((addToCart as any)(cartData)).unwrap();

            toast.success(`${product.name} added to cart!`, {
                icon: <CheckCircle className="h-5 w-5 text-green-500" />
            });

            // Refetch cart to get updated data
            await dispatch(fetchCart());

        } catch (error: any) {
            console.error("Error adding to cart:", error);
            const errorMessage = error || "Failed to add to cart";
            setError(errorMessage);
            toast.error(errorMessage);
        } finally {
            setAddingToCart(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-[var(--secondary-bg)] border-t-[var(--primary)]"></div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
                <AlertCircle className="h-16 w-16 text-[var(--primary)]" />
                <p className="text-xl text-[var(--text)]">Product not found</p>
            </div>
        );
    }
    console.log("product", product)
    return (
        <div className="min-h-screen bg-[var(--bg)]">
            <div className="mx-auto max-w-7xl px-4 py-4 md:px-6 md:py-5">
                {/* Navigation Row */}
                <div className="mb-5 flex flex-wrap items-center gap-3">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 rounded-full border border-[var(--secondary-bg)] bg-white px-4 py-2 text-sm font-medium text-[var(--text)] shadow-sm transition-all duration-300 hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:text-white"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back
                    </button>

                    <div className="flex items-center gap-2 text-sm text-[var(--text)]/60">
                        <span>Home</span>
                        <ChevronRight className="h-4 w-4" />
                        <span>Products</span>
                        <ChevronRight className="h-4 w-4" />
                        <span className="font-medium text-[var(--text)]">
                            {product.name}
                        </span>
                    </div>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-4 rounded-lg bg-red-50 p-4 text-red-700 border border-red-200">
                        <div className="flex items-center gap-2">
                            <AlertCircle className="h-5 w-5" />
                            <span>{error}</span>
                        </div>
                    </div>
                )}

                <div className="grid gap-5 lg:grid-cols-2 lg:gap-8">
                    {/* LEFT SECTION - Product Images */}
                    <div>
                        <div className="overflow-hidden rounded-[8px] bg-[var(--surface)] p-4 shadow-[0_18px_45px_rgba(67,45,34,0.1)]">
                            <img
                                src={selectedVariant?.images}
                                alt={product.name}
                                className="mx-auto h-[260px] w-full object-contain md:h-[340px]"
                            />
                        </div>

                        {/* Variant Images */}
                        {product.variants.length > 1 && (
                            <div className="mt-4">
                                <h3 className="mb-3 text-sm font-medium text-[var(--text)]">Select Variant</h3>
                                <div className="grid grid-cols-4 gap-2 sm:grid-cols-5 md:grid-cols-6">
                                    {product.variants.map((v) => (
                                        <button
                                            key={v._id}
                                            onClick={() => {
                                                setSelectedVariant(v);
                                                setError(null);
                                            }}
                                            className={`group relative overflow-hidden rounded-lg transition-all ${selectedVariant?._id === v._id
                                                    ? "ring-2 ring-[var(--primary)] ring-offset-2"
                                                    : "hover:opacity-80"
                                                }`}
                                        >
                                            <img
                                                src={v.images}
                                                alt={`${v.quantity}g variant`}
                                                className="h-20 w-full object-cover md:h-24"
                                            />
                                            <div
                                                className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-1 text-center text-xs font-medium text-white ${selectedVariant?._id === v._id
                                                        ? "bg-[var(--primary)]/90"
                                                        : "bg-black/50"
                                                    }`}
                                            >
                                                {v.quantity}g
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* RIGHT SECTION - Product Info */}
                    <div className="rounded-[8px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-sm">
                        <span className="inline-block rounded-full bg-[var(--accent)]/15 px-4 py-1.5 text-sm font-medium text-[var(--primary)]">
                            {product.category}
                        </span>

                        <h1 className="mt-3 text-2xl font-bold text-[var(--text)] md:text-3xl">
                            {product.name}
                        </h1>

                        <div className="mt-4 space-y-4">
                            {/* Price Card */}
                            <div className="rounded-2xl bg-[var(--bg)] p-4">
                                <div className="flex items-baseline gap-2">
                                    <span className="text-3xl font-bold text-[var(--primary)] md:text-4xl">
                                        Rs. {selectedVariant?.price?.toLocaleString()}
                                    </span>
                                    <span className="text-sm text-[var(--muted)]">
                                        inclusive of taxes
                                    </span>
                                </div>
                            </div>

                            {/* Weight Variants */}
                            <div>
                                <h3 className="mb-2 text-sm font-semibold text-[var(--text)]">
                                    Select Weight
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    {product.variants.map((v) => (
                                        <button
                                            key={v._id}
                                            onClick={() => {
                                                setSelectedVariant(v);
                                                setError(null);
                                            }}
                                            className={`relative overflow-hidden rounded-full border px-5 py-2.5 text-sm font-medium transition-all duration-300 ${selectedVariant?._id === v._id
                                                    ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)] shadow-sm"
                                                    : "border-[var(--secondary-bg)] bg-white text-[var(--text)] hover:border-[var(--accent)] hover:bg-[var(--accent)]/10"
                                                }`}
                                        >
                                            {v.quantity}g
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Quantity + Cart */}
                            {selectedVariant ? (
                                <div>
                                    <h3 className="mb-3 text-sm font-semibold text-[var(--text)]">
                                        Quantity
                                    </h3>

                                    <div className="flex flex-col gap-3 md:flex-row md:items-center">
                                        <div className="flex items-center overflow-hidden rounded-2xl border border-[var(--secondary-bg)] bg-white shadow-sm">
                                            <button
                                                onClick={() => handleQuantityChange("decrement")}
                                                disabled={quantity <= 1 || isUpdating}
                                                className="flex h-11 w-11 items-center justify-center text-[var(--text)] transition-all hover:bg-[var(--accent)]/15 disabled:opacity-40"
                                            >
                                                <Minus className="h-4 w-4" />
                                            </button>

                                            <div className="flex h-11 min-w-[60px] items-center justify-center border-x border-[var(--secondary-bg)] bg-[var(--bg)]">
                                                <span className="font-semibold text-[var(--text)]">
                                                    {quantity}
                                                </span>
                                            </div>

                                            <button
                                                onClick={() => handleQuantityChange("increment")}
                                                className="flex h-11 w-11 items-center justify-center text-[var(--text)] transition-all hover:bg-[var(--accent)]/15 disabled:opacity-40"
                                            >
                                                <Plus className="h-4 w-4" />
                                            </button>
                                        </div>

                                        {!product?.isActive || !selectedVariant?.isActive ? (
                                            <button
                                                disabled
                                                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-red-500 px-6 py-3 font-semibold text-white shadow-md cursor-not-allowed opacity-80"
                                            >
                                                Out of Stock
                                            </button>
                                        ) : inCart && logedin ? (
                                            <button
                                                onClick={() => router.push("/cart")}
                                                className="group flex flex-1 items-center justify-center gap-2 rounded-2xl bg-green-600 px-6 py-3 font-semibold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
                                            >
                                                <ShoppingCart className="h-5 w-5 transition-transform duration-300 group-hover:scale-110" />
                                                View Cart
                                            </button>
                                        ) : (
                                            <button
                                                onClick={handleAddToCart}
                                                disabled={addingToCart || pendingAddToCart || isUpdating}
                                                className="group flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[var(--text)] px-6 py-3 font-semibold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-50"
                                            >
                                                {addingToCart || pendingAddToCart ? (
                                                    <>
                                                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                                        {pendingAddToCart ? "Processing..." : "Adding..."}
                                                    </>
                                                ) : (
                                                    <>
                                                        <ShoppingCart className="h-5 w-5 transition-transform duration-300 group-hover:scale-110" />
                                                        Add to Cart
                                                    </>
                                                )}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div className="rounded-2xl bg-red-50 p-4 text-center">
                                    <p className="text-red-600 font-medium">Out of Stock</p>
                                    <p className="text-sm text-red-500/70 mt-1">This variant is currently unavailable</p>
                                </div>
                            )}

                            {/* Product Information */}
                            <div className="rounded-2xl bg-[var(--bg)] p-4">
                                <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-[var(--text)]">
                                    <Info className="h-4 w-4 text-[var(--primary)]" />
                                    Product Information
                                </h3>

                                <div className="space-y-2">
                                    <div className="flex justify-between border-b border-[var(--secondary-bg)] pb-2">
                                        <span className="text-sm text-[var(--muted)]">Weight</span>
                                        <span className="text-sm font-medium text-[var(--text)]">
                                            {selectedVariant?.quantity}g
                                        </span>
                                    </div>

                                    <div className="flex justify-between border-b border-[var(--secondary-bg)] pb-2">
                                        <span className="text-sm text-[var(--muted)]">Shipping Fee</span>
                                        <span className="text-sm font-medium text-[var(--text)]">
                                            Rs. {product.shippingFee}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Description */}
                            <div>
                                <h3 className="mb-2 text-base font-semibold text-[var(--text)]">
                                    Description
                                </h3>
                                <p className="text-sm leading-relaxed text-[var(--muted)]">
                                    {product.description}
                                </p>
                            </div>

                            {/* Features */}
                            <div className="grid grid-cols-3 gap-2">
                                <div className="rounded-xl bg-[var(--bg)] p-3 text-center">
                                    <Truck className="mx-auto h-5 w-5 text-[var(--primary)]" />
                                    <p className="mt-1 text-xs text-[var(--text)]">Fast Delivery</p>
                                </div>

                                <div className="rounded-xl bg-[var(--bg)] p-3 text-center">
                                    <ShieldCheck className="mx-auto h-5 w-5 text-[var(--primary)]" />
                                    <p className="mt-1 text-xs text-[var(--text)]">Quality Assured</p>
                                </div>

                                <div className="rounded-xl bg-[var(--bg)] p-3 text-center">
                                    <CreditCard className="mx-auto h-5 w-5 text-[var(--primary)]" />
                                    <p className="mt-1 text-xs text-[var(--text)]">Secure Payment</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
