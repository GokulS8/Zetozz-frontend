import { createSlice } from "@reduxjs/toolkit";
import { 
    addToCart, 
    fetchCart, 
    updateCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    applyCoupon,
    removeCoupon,
    mergeCart
} from "../thunks/cartThunk";

const initialState = {
    items: [],
    length: 0,
    totalQuantity: 0,
    totalAmount: 0,
    coupon: null,
    discount: 0,
    loading: false,
    error: null,
    success: false
};

// ================= HELPER FUNCTIONS =================

const calculateCartTotals = (state) => {
    state.length = state.items.length;
    state.totalQuantity = state.items.reduce(
        (sum, item) => sum + (item.quantity || 0),
        0
    );
    state.totalAmount = state.items.reduce(
        (sum, item) => sum + (item.price || 0) * (item.quantity || 0),
        0
    );
};

const updateCartState = (state, payload) => {
    state.items = payload?.items || [];
    state.coupon = payload?.coupon || null;
    state.discount = payload?.discount || 0;
    calculateCartTotals(state);
};

// ================= SLICE =================

const cartSlice = createSlice({
    name: "cart",
    initialState,
    reducers: {
        // Reset cart state
        resetCartState: (state) => {
            state.loading = false;
            state.error = null;
            state.success = false;
        },
        
        // Clear error
        clearCartError: (state) => {
            state.error = null;
        },
        
        // Clear cart locally
        clearCartLocal: (state) => {
            state.items = [];
            state.length = 0;
            state.totalQuantity = 0;
            state.totalAmount = 0;
            state.coupon = null;
            state.discount = 0;
            state.loading = false;
            state.error = null;
            state.success = false;
        },
        
        // Optimistic update: Update item quantity
        updateItemQuantity: (state, action) => {
            const { product_id, variant_id, quantity } = action.payload;
            const item = state.items.find(
                i => i.product_id === product_id && i.variant_id === variant_id
            );
            if (item) {
                const diff = quantity - item.quantity;
                item.quantity = quantity;
                state.totalQuantity += diff;
                state.totalAmount += diff * item.price;
            }
        },
        
        // Optimistic update: Remove item locally
        removeItemLocally: (state, action) => {
            const { product_id, variant_id } = action.payload;
            const itemIndex = state.items.findIndex(
                i => i.product_id === product_id && i.variant_id === variant_id
            );
            if (itemIndex !== -1) {
                const item = state.items[itemIndex];
                state.totalQuantity -= item.quantity;
                state.totalAmount -= item.price * item.quantity;
                state.items.splice(itemIndex, 1);
                state.length = state.items.length;
            }
        },
        
        // Optimistic update: Add item locally
        addItemLocally: (state, action) => {
            const newItem = action.payload;
            const existingItem = state.items.find(
                i => i.product_id === newItem.product_id && 
                     i.variant_id === newItem.variant_id
            );
            
            if (existingItem) {
                existingItem.quantity += newItem.quantity;
            } else {
                state.items.push(newItem);
            }
            
            calculateCartTotals(state);
        },
        
        // Apply coupon locally
        applyCouponLocal: (state, action) => {
            const { couponCode, discount } = action.payload;
            state.coupon = couponCode;
            state.discount = discount;
        },
        
        // Remove coupon locally
        removeCouponLocal: (state) => {
            state.coupon = null;
            state.discount = 0;
        }
    },

    extraReducers: (builder) => {
        builder
            // ===== FETCH CART =====
            .addCase(fetchCart.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.success = false;
            })
            .addCase(fetchCart.fulfilled, (state, action) => {
                state.loading = false;
                state.error = null;
                state.success = true;
                updateCartState(state, action.payload);
            })
            .addCase(fetchCart.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
                state.success = false;
            })

            // ===== ADD TO CART =====
            .addCase(addToCart.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.success = false;
            })
            .addCase(addToCart.fulfilled, (state, action) => {
                state.loading = false;
                state.error = null;
                state.success = true;
                updateCartState(state, action.payload);
            })
            .addCase(addToCart.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
                state.success = false;
            })

            // ===== UPDATE CART (BULK) =====
            .addCase(updateCart.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.success = false;
            })
            .addCase(updateCart.fulfilled, (state, action) => {
                state.loading = false;
                state.error = null;
                state.success = true;
                
                // If payload is array (items), update items
                if (Array.isArray(action.payload)) {
                    const updatedItems = action.payload;
                    
                    state.items = state.items
                        .map((item) => {
                            const updated = updatedItems.find(
                                (i) =>
                                    i.product_id === item.product_id &&
                                    i.variant_id === item.variant_id
                            );
                            return updated
                                ? {
                                    ...item,
                                    quantity: updated.quantity,
                                    price: updated.price,
                                }
                                : item;
                        })
                        .filter(item =>
                            updatedItems.some(
                                (i) =>
                                    i.product_id === item.product_id &&
                                    i.variant_id === item.variant_id
                            )
                        );
                    
                    calculateCartTotals(state);
                } else {
                    // If payload is full cart object
                    updateCartState(state, action.payload);
                }
            })
            .addCase(updateCart.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
                state.success = false;
            })

            // ===== UPDATE CART ITEM =====
            .addCase(updateCartItem.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.success = false;
            })
            .addCase(updateCartItem.fulfilled, (state, action) => {
                state.loading = false;
                state.error = null;
                state.success = true;
                updateCartState(state, action.payload);
            })
            .addCase(updateCartItem.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
                state.success = false;
            })

            // ===== REMOVE FROM CART =====
            .addCase(removeFromCart.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.success = false;
            })
            .addCase(removeFromCart.fulfilled, (state, action) => {
                state.loading = false;
                state.error = null;
                state.success = true;
                updateCartState(state, action.payload);
            })
            .addCase(removeFromCart.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
                state.success = false;
            })

            // ===== CLEAR CART =====
            .addCase(clearCart.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.success = false;
            })
            .addCase(clearCart.fulfilled, (state) => {
                state.loading = false;
                state.error = null;
                state.success = true;
                state.items = [];
                state.length = 0;
                state.totalQuantity = 0;
                state.totalAmount = 0;
                state.coupon = null;
                state.discount = 0;
            })
            .addCase(clearCart.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
                state.success = false;
            })

            // ===== APPLY COUPON =====
            .addCase(applyCoupon.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.success = false;
            })
            .addCase(applyCoupon.fulfilled, (state, action) => {
                state.loading = false;
                state.error = null;
                state.success = true;
                updateCartState(state, action.payload);
            })
            .addCase(applyCoupon.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
                state.success = false;
            })

            // ===== REMOVE COUPON =====
            .addCase(removeCoupon.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.success = false;
            })
            .addCase(removeCoupon.fulfilled, (state, action) => {
                state.loading = false;
                state.error = null;
                state.success = true;
                updateCartState(state, action.payload);
            })
            .addCase(removeCoupon.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
                state.success = false;
            })

            // ===== MERGE CART =====
            .addCase(mergeCart.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.success = false;
            })
            .addCase(mergeCart.fulfilled, (state, action) => {
                state.loading = false;
                state.error = null;
                state.success = true;
                updateCartState(state, action.payload);
            })
            .addCase(mergeCart.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
                state.success = false;
            });
    },
});

// ================= EXPORTS =================

export const {
    resetCartState,
    clearCartError,
    clearCartLocal,
    updateItemQuantity,
    removeItemLocally,
    addItemLocally,
    applyCouponLocal,
    removeCouponLocal
} = cartSlice.actions;

// ================= SELECTORS =================

// Base selectors
export const selectCart = (state) => state.cart;
export const selectCartItems = (state) => state.cart.items;
export const selectCartLength = (state) => state.cart.length;
export const selectCartTotalQuantity = (state) => state.cart.totalQuantity;
export const selectCartTotalAmount = (state) => state.cart.totalAmount;
export const selectCartLoading = (state) => state.cart.loading;
export const selectCartError = (state) => state.cart.error;
export const selectCartSuccess = (state) => state.cart.success;
export const selectCartCoupon = (state) => state.cart.coupon;
export const selectCartDiscount = (state) => state.cart.discount;

// Memoized selectors
export const selectCartItemCount = (state) => {
    return state.cart.items.reduce((sum, item) => sum + item.quantity, 0);
};

export const selectCartSubtotal = (state) => {
    return state.cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
};

export const selectCartTotalAfterDiscount = (state) => {
    const subtotal = selectCartSubtotal(state);
    return subtotal - state.cart.discount;
};

export const selectCartItemById = (productId, variantId) => (state) => {
    return state.cart.items.find(
        i => i.product_id === productId && i.variant_id === variantId
    );
};

export const selectCartItemsGrouped = (state) => {
    const grouped = {};
    state.cart.items.forEach(item => {
        const key = item.product_id;
        if (!grouped[key]) {
            grouped[key] = {
                product_id: item.product_id,
                product: item.product,
                variants: []
            };
        }
        grouped[key].variants.push(item);
    });
    return Object.values(grouped);
};

// ================= EXPORT DEFAULT =================

export default cartSlice.reducer;