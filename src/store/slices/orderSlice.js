import { createSlice, createSelector } from '@reduxjs/toolkit';
import {
    createOrder,
    verifyRazorpayPayment,
    fetchUserOrders,
    fetchOrderById,
    updateOrderStatus,
    cancelOrder,
    fetchAllOrders,
    fetchOrderSummary
} from '../thunks/orderThunk';

// ================= INITIAL STATE =================

const initialState = {
    // Current order being processed
    currentOrder: null,
    
    // Razorpay payment state
    razorpay: {
        orderId: null,
        razorpayOrderId: null,
        amount: null,
        paymentStatus: 'idle', // idle | pending | completed | failed
        paymentId: null
    },
    
    // User orders list
    userOrders: {
        data: [],
        currentPage: 1,
        totalPages: 1,
        totalOrders: 0,
        ordersPerPage: 10
    },
    
    // Admin orders list
    allOrders: {
        data: [],
        currentPage: 1,
        totalPages: 1,
        totalOrders: 0,
        ordersPerPage: 10,
        summary: []
    },
    
    // Order summary for dashboard
    orderSummary: {
        totalOrders: 0,
        totalRevenue: 0,
        pendingOrders: 0,
        totalUsers: 0,
        todayOrders: 0,
        todayRevenue: 0,
        summary: []
    },
    
    // UI state
    loading: false,
    error: null,
    success: false,
    
    // Filter states
    filters: {
        status: null,
        startDate: null,
        endDate: null,
        userId: null
    }
};

// ================= SLICE =================

const orderSlice = createSlice({
    name: 'orders',
    initialState,
    reducers: {
        // Reset order state
        resetOrderState: (state) => {
            state.currentOrder = null;
            state.success = false;
            state.error = null;
            state.loading = false;
            state.razorpay = {
                orderId: null,
                razorpayOrderId: null,
                amount: null,
                paymentStatus: 'idle',
                paymentId: null
            };
        },
        
        // Reset razorpay state
        resetRazorpayState: (state) => {
            state.razorpay = {
                orderId: null,
                razorpayOrderId: null,
                amount: null,
                paymentStatus: 'idle',
                paymentId: null
            };
        },
        
        // Set razorpay data
        setRazorpayData: (state, action) => {
            state.razorpay = {
                ...state.razorpay,
                ...action.payload
            };
        },
        
        // Clear errors
        clearOrderErrors: (state) => {
            state.error = null;
        },
        
        // Set filters
        setOrderFilters: (state, action) => {
            state.filters = {
                ...state.filters,
                ...action.payload
            };
        },
        
        // Clear filters
        clearOrderFilters: (state) => {
            state.filters = {
                status: null,
                startDate: null,
                endDate: null,
                userId: null
            };
        },
        
        // Reset user orders
        resetUserOrders: (state) => {
            state.userOrders = {
                data: [],
                currentPage: 1,
                totalPages: 1,
                totalOrders: 0,
                ordersPerPage: 10
            };
        },
        
        // Reset all orders
        resetAllOrders: (state) => {
            state.allOrders = {
                data: [],
                currentPage: 1,
                totalPages: 1,
                totalOrders: 0,
                ordersPerPage: 10,
                summary: []
            };
        },
        
        // Update order locally (optimistic update)
        updateOrderLocally: (state, action) => {
            const { orderId, updates } = action.payload;
            
            // Update in user orders
            const userOrderIndex = state.userOrders.data.findIndex(
                order => order._id === orderId
            );
            if (userOrderIndex !== -1) {
                state.userOrders.data[userOrderIndex] = {
                    ...state.userOrders.data[userOrderIndex],
                    ...updates
                };
            }
            
            // Update in all orders
            const allOrderIndex = state.allOrders.data.findIndex(
                order => order._id === orderId
            );
            if (allOrderIndex !== -1) {
                state.allOrders.data[allOrderIndex] = {
                    ...state.allOrders.data[allOrderIndex],
                    ...updates
                };
            }
            
            // Update current order
            if (state.currentOrder && state.currentOrder._id === orderId) {
                state.currentOrder = {
                    ...state.currentOrder,
                    ...updates
                };
            }
        },
        
        // Remove order locally
        removeOrderLocally: (state, action) => {
            const orderId = action.payload;
            
            state.userOrders.data = state.userOrders.data.filter(
                order => order._id !== orderId
            );
            state.allOrders.data = state.allOrders.data.filter(
                order => order._id !== orderId
            );
            
            if (state.currentOrder && state.currentOrder._id === orderId) {
                state.currentOrder = null;
            }
        }
    },
    extraReducers: (builder) => {
        builder
            // ===== CREATE ORDER =====
            .addCase(createOrder.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.success = false;
            })
            .addCase(createOrder.fulfilled, (state, action) => {
                state.loading = false;
                // For COD, set success to true immediately
                // For Razorpay, success will be set after payment verification
                state.success = !action.payload.razorpayOrderId;
                state.currentOrder = action.payload.order;
                
                // If Razorpay order, store razorpay data
                if (action.payload.razorpayOrderId) {
                    state.razorpay = {
                        orderId: action.payload.order._id,
                        razorpayOrderId: action.payload.razorpayOrderId,
                        amount: action.payload.amount,
                        paymentStatus: 'pending',
                        paymentId: null
                    };
                }
                
                // Add to user orders
                state.userOrders.data.unshift(action.payload.order);
                state.userOrders.totalOrders += 1;
            })
            .addCase(createOrder.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || action.error.message;
                state.success = false;
                state.razorpay.paymentStatus = 'failed';
            })
            
            // ===== VERIFY RAZORPAY PAYMENT - FIXED =====
            .addCase(verifyRazorpayPayment.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.razorpay.paymentStatus = 'pending';
            })
            .addCase(verifyRazorpayPayment.fulfilled, (state, action) => {
                state.loading = false;
                state.success = true;
                state.razorpay.paymentStatus = 'completed';
                
                // Update current order with the verified order data
                if (action.payload && action.payload.order) {
                    state.currentOrder = action.payload.order;
                    state.razorpay.paymentId = action.payload.order.paymentId || action.payload.order.payment_id;
                    
                    // Update order in user orders list
                    const userIndex = state.userOrders.data.findIndex(
                        order => order._id === action.payload.order._id
                    );
                    if (userIndex !== -1) {
                        state.userOrders.data[userIndex] = action.payload.order;
                    }
                } else {
                    // If order is not in response, try to find it in currentOrder
                    if (state.currentOrder) {
                        state.razorpay.paymentId = state.currentOrder.paymentId;
                    }
                }
            })
            .addCase(verifyRazorpayPayment.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || action.error.message;
                state.razorpay.paymentStatus = 'failed';
                state.success = false;
            })
            
            // ===== FETCH USER ORDERS =====
            .addCase(fetchUserOrders.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchUserOrders.fulfilled, (state, action) => {
                state.loading = false;
                state.userOrders = {
                    data: action.payload.data,
                    currentPage: action.payload.currentPage,
                    totalPages: action.payload.totalPages,
                    totalOrders: action.payload.totalOrders,
                    ordersPerPage: action.payload.ordersPerPage
                };
            })
            .addCase(fetchUserOrders.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || action.error.message;
            })
            
            // ===== FETCH ORDER BY ID =====
            .addCase(fetchOrderById.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchOrderById.fulfilled, (state, action) => {
                state.loading = false;
                state.currentOrder = action.payload.data;
            })
            .addCase(fetchOrderById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || action.error.message;
            })
            
            // ===== UPDATE ORDER STATUS =====
            .addCase(updateOrderStatus.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateOrderStatus.fulfilled, (state, action) => {
                state.loading = false;
                state.success = true;
                const updatedOrder = action.payload.order;
                
                // Update in user orders
                const userIndex = state.userOrders.data.findIndex(
                    order => order._id === updatedOrder._id
                );
                if (userIndex !== -1) {
                    state.userOrders.data[userIndex] = updatedOrder;
                }
                
                // Update in all orders
                const allIndex = state.allOrders.data.findIndex(
                    order => order._id === updatedOrder._id
                );
                if (allIndex !== -1) {
                    state.allOrders.data[allIndex] = updatedOrder;
                }
                
                // Update current order
                if (state.currentOrder && state.currentOrder._id === updatedOrder._id) {
                    state.currentOrder = updatedOrder;
                }
            })
            .addCase(updateOrderStatus.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || action.error.message;
            })
            
            // ===== CANCEL ORDER =====
            .addCase(cancelOrder.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(cancelOrder.fulfilled, (state, action) => {
                state.loading = false;
                state.success = true;
                const cancelledOrder = action.payload.order;
                
                // Update in user orders
                const userIndex = state.userOrders.data.findIndex(
                    order => order._id === cancelledOrder._id
                );
                if (userIndex !== -1) {
                    state.userOrders.data[userIndex] = cancelledOrder;
                }
                
                // Update in all orders
                const allIndex = state.allOrders.data.findIndex(
                    order => order._id === cancelledOrder._id
                );
                if (allIndex !== -1) {
                    state.allOrders.data[allIndex] = cancelledOrder;
                }
                
                // Update current order
                if (state.currentOrder && state.currentOrder._id === cancelledOrder._id) {
                    state.currentOrder = cancelledOrder;
                }
            })
            .addCase(cancelOrder.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || action.error.message;
            })
            
            // ===== FETCH ALL ORDERS (ADMIN) =====
            .addCase(fetchAllOrders.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchAllOrders.fulfilled, (state, action) => {
                state.loading = false;
                state.allOrders = {
                    data: action.payload.data,
                    currentPage: action.payload.currentPage,
                    totalPages: action.payload.totalPages,
                    totalOrders: action.payload.totalOrders,
                    ordersPerPage: action.payload.ordersPerPage,
                    summary: action.payload.summary || []
                };
            })
            .addCase(fetchAllOrders.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || action.error.message;
            })
            
            // ===== FETCH ORDER SUMMARY (ADMIN) =====
            .addCase(fetchOrderSummary.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchOrderSummary.fulfilled, (state, action) => {
                state.loading = false;
                state.orderSummary = action.payload;
            })
            .addCase(fetchOrderSummary.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || action.error.message;
            });
    }
});

// ================= SELECTORS =================

// Base selectors
export const selectOrderState = (state) => state.orders;

// Current order selectors
export const selectCurrentOrder = (state) => state.orders.currentOrder;
export const selectOrderLoading = (state) => state.orders.loading;
export const selectOrderError = (state) => state.orders.error;
export const selectOrderSuccess = (state) => state.orders.success;

// Razorpay selectors
export const selectRazorpayState = (state) => state.orders.razorpay;
export const selectRazorpayOrderId = (state) => state.orders.razorpay.razorpayOrderId;
export const selectRazorpayPaymentStatus = (state) => state.orders.razorpay.paymentStatus;

// User orders selectors
export const selectUserOrders = (state) => state.orders.userOrders.data;
export const selectUserOrdersPagination = (state) => ({
    currentPage: state.orders.userOrders.currentPage,
    totalPages: state.orders.userOrders.totalPages,
    totalOrders: state.orders.userOrders.totalOrders,
    ordersPerPage: state.orders.userOrders.ordersPerPage
});

// All orders selectors (admin)
export const selectAllOrders = (state) => state.orders.allOrders.data;
export const selectAllOrdersPagination = (state) => ({
    currentPage: state.orders.allOrders.currentPage,
    totalPages: state.orders.allOrders.totalPages,
    totalOrders: state.orders.allOrders.totalOrders,
    ordersPerPage: state.orders.allOrders.ordersPerPage
});
export const selectAllOrdersSummary = (state) => state.orders.allOrders.summary;

// Order summary selectors
export const selectOrderSummary = (state) => state.orders.orderSummary;

// Filter selectors
export const selectOrderFilters = (state) => state.orders.filters;

// Memoized selectors
export const selectOrderById = (orderId) => createSelector(
    [selectUserOrders, selectAllOrders],
    (userOrders, allOrders) => {
        return userOrders.find(order => order._id === orderId) ||
               allOrders.find(order => order._id === orderId);
    }
);

export const selectOrdersByStatus = (status) => createSelector(
    [selectUserOrders],
    (orders) => orders.filter(order => order.status === status)
);

export const selectOrderStats = createSelector(
    [selectUserOrders],
    (orders) => {
        const total = orders.length;
        const pending = orders.filter(o => o.status === 'pending').length;
        const confirmed = orders.filter(o => o.status === 'confirmed').length;
        const shipped = orders.filter(o => o.status === 'shipped').length;
        const delivered = orders.filter(o => o.status === 'delivered').length;
        const cancelled = orders.filter(o => o.status === 'cancelled').length;
        const totalAmount = orders.reduce((sum, o) => sum + o.totalAmount, 0);
        
        return {
            total,
            pending,
            confirmed,
            shipped,
            delivered,
            cancelled,
            totalAmount
        };
    }
);

// ================= EXPORTS =================

export const {
    resetOrderState,
    resetRazorpayState,
    setRazorpayData,
    clearOrderErrors,
    setOrderFilters,
    clearOrderFilters,
    resetUserOrders,
    resetAllOrders,
    updateOrderLocally,
    removeOrderLocally
} = orderSlice.actions;

export default orderSlice.reducer;