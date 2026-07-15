import { createAsyncThunk } from "@reduxjs/toolkit";
import apiClient from "@/src/lib/apiClient";

// ================= HELPER FUNCTIONS =================

const handleApiError = (error) => {
    if (error.response) {
        return error.response?.data?.message || error.response?.data?.error || 'Server error occurred';
    } else if (error.request) {
        return 'Network error. Please check your connection.';
    } else {
        return error.message || 'An unexpected error occurred';
    }
};

// ================= CART THUNKS =================

/**
 * Fetch user's cart
 * GET /cart/view
 */
export const fetchCart = createAsyncThunk(
    "cart/fetchCart",
    async (_, { rejectWithValue }) => {
        try {
            const response = await apiClient.get("/cart/view");
            return response.data.cart;
        } catch (error) {
            return rejectWithValue(handleApiError(error));
        }
    }
);

/**
 * Add item to cart
 * POST /cart/add
 */
export const addToCart = createAsyncThunk(
    "cart/addToCart",
    async (cartData, { rejectWithValue }) => {
        try {
            const response = await apiClient.post("/cart/add", cartData);
            return response.data.cart;
        } catch (error) {
            return rejectWithValue(handleApiError(error));
        }
    }
);

/**
 * Update cart items (bulk update)
 * PUT /cart/update
 */
export const updateCart = createAsyncThunk(
    "cart/updateCart",
    async (items, { rejectWithValue }) => {
        try {
            const response = await apiClient.put("/cart/update", { items });
            return response.data.cart || items;
        } catch (error) {
            return rejectWithValue(handleApiError(error));
        }
    }
);

/**
 * Update single cart item quantity
 * PATCH /cart/items/:itemId
 */
export const updateCartItem = createAsyncThunk(
    "cart/updateCartItem",
    async ({ itemId, ...data }, { rejectWithValue }) => {
        try {
            const response = await apiClient.patch(`/cart/items/${itemId}`, data);
            return response.data.cart;
        } catch (error) {
            return rejectWithValue(handleApiError(error));
        }
    }
);

/**
 * Remove item from cart
 * DELETE /cart/items/:itemId
 */
export const removeFromCart = createAsyncThunk(
    "cart/removeFromCart",
    async (itemId, { rejectWithValue }) => {
        try {
            const response = await apiClient.delete(`/cart/items/${itemId}`);
            return response.data.cart;
        } catch (error) {
            return rejectWithValue(handleApiError(error));
        }
    }
);

/**
 * Clear entire cart
 * DELETE /cart/clear
 */
export const clearCart = createAsyncThunk(
    "cart/clearCart",
    async (_, { rejectWithValue }) => {
        try {
            const response = await apiClient.delete("/cart/clear");
            return response.data.cart;
        } catch (error) {
            return rejectWithValue(handleApiError(error));
        }
    }
);

/**
 * Apply coupon to cart
 * POST /cart/coupon
 */
export const applyCoupon = createAsyncThunk(
    "cart/applyCoupon",
    async (couponCode, { rejectWithValue }) => {
        try {
            const response = await apiClient.post("/cart/coupon", { couponCode });
            return response.data.cart;
        } catch (error) {
            return rejectWithValue(handleApiError(error));
        }
    }
);

/**
 * Remove coupon from cart
 * DELETE /cart/coupon
 */
export const removeCoupon = createAsyncThunk(
    "cart/removeCoupon",
    async (_, { rejectWithValue }) => {
        try {
            const response = await apiClient.delete("/cart/coupon");
            return response.data.cart;
        } catch (error) {
            return rejectWithValue(handleApiError(error));
        }
    }
);

/**
 * Merge guest cart with user cart (after login)
 * POST /cart/merge
 */
export const mergeCart = createAsyncThunk(
    "cart/mergeCart",
    async (guestCartItems, { rejectWithValue }) => {
        try {
            const response = await apiClient.post("/cart/merge", { items: guestCartItems });
            return response.data.cart;
        } catch (error) {
            return rejectWithValue(handleApiError(error));
        }
    }
);

// ================= EXPORTS =================

export default {
    fetchCart,
    addToCart,
    updateCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    applyCoupon,
    removeCoupon,
    mergeCart
};