import { createAsyncThunk } from '@reduxjs/toolkit';
import apiClient from '../../lib/apiClient';

// ================= HELPER FUNCTIONS =================

const handleApiError = (error) => {
    if (error.response) {
        return error.response.data?.message || error.response.data?.error || 'Server error occurred';
    } else if (error.request) {
        return 'Network error. Please check your connection.';
    } else {
        return error.message || 'An unexpected error occurred';
    }
};

// ================= THUNKS =================

/**
 * Fetch user's orders with pagination and filters
 */
export const fetchUserOrders = createAsyncThunk(
    'orders/fetchUserOrders',
    async ({ page = 1, limit = 10, status = null } = {}, { rejectWithValue }) => {
        try {
            const response = await apiClient.get('/orders/my-orders', {
                params: {
                    page,
                    limit,
                    ...(status && { status })
                }
            });
            return response.data;
        } catch (error) {
            return rejectWithValue(handleApiError(error));
        }
    }
);

/**
 * Fetch all orders with filters (Admin only)
 */
export const fetchAllOrders = createAsyncThunk(
    'orders/fetchAllOrders',
    async (filters = {}, { rejectWithValue }) => {
        try {
            const {
                page = 1,
                limit = 10,
                status = null,
                startDate = null,
                endDate = null,
                userId = null
            } = filters;
            
            const response = await apiClient.get('/orders/admin/all', {
                params: {
                    page,
                    limit,
                    ...(status && { status }),
                    ...(startDate && { startDate }),
                    ...(endDate && { endDate }),
                    ...(userId && { userId })
                }
            });
            return response.data;
        } catch (error) {
            return rejectWithValue(handleApiError(error));
        }
    }
);

/**
 * Create a new order (supports COD and Razorpay)
 */
export const createOrder = createAsyncThunk(
    'orders/createOrder',
    async (orderData, { rejectWithValue }) => {
        try {
            const response = await apiClient.post('/orders/checkout', orderData);
            return response.data;
        } catch (error) {
            return rejectWithValue(handleApiError(error));
        }
    }
);

/**
 * Verify Razorpay payment - FIXED to handle response properly
 */
export const verifyRazorpayPayment = createAsyncThunk(
    'orders/verifyRazorpayPayment',
    async (paymentData, { rejectWithValue }) => {
        try {
            const response = await apiClient.post('/orders/verify-payment', paymentData);
            console.log('Verification API response:', response.data);
            
            // Return the full response data
            return response.data;
        } catch (error) {
            console.error('Verification API error:', error);
            return rejectWithValue(handleApiError(error));
        }
    }
);

/**
 * Fetch order by ID
 */
export const fetchOrderById = createAsyncThunk(
    'orders/fetchOrderById',
    async (orderId, { rejectWithValue }) => {
        try {
            const response = await apiClient.get(`/orders/my-orders/${orderId}`);
            return response.data;
        } catch (error) {
            return rejectWithValue(handleApiError(error));
        }
    }
);

/**
 * Update order status (Admin only)
 */
export const updateOrderStatus = createAsyncThunk(
    'orders/updateOrderStatus',
    async ({ orderId, status }, { rejectWithValue }) => {
        try {
            const response = await apiClient.put(
                `/orders/admin/${orderId}/status`,
                { status }
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(handleApiError(error));
        }
    }
);

/**
 * Cancel order (User)
 */
export const cancelOrder = createAsyncThunk(
    'orders/cancelOrder',
    async (orderId, { rejectWithValue }) => {
        try {
            const response = await apiClient.patch(
                `/orders/my-orders/${orderId}/cancel`,
                {}
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(handleApiError(error));
        }
    }
);

/**
 * Cancel order (Admin)
 */
export const cancelOrderAdmin = createAsyncThunk(
    'orders/cancelOrderAdmin',
    async (orderId, { rejectWithValue }) => {
        try {
            const response = await apiClient.patch(
                `/orders/admin/${orderId}/cancel`,
                {}
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(handleApiError(error));
        }
    }
);

/**
 * Fetch order summary for dashboard (Admin only)
 */
export const fetchOrderSummary = createAsyncThunk(
    'orders/fetchOrderSummary',
    async (_, { rejectWithValue }) => {
        try {
            const response = await apiClient.get('/orders/admin/summary');
            return response.data;
        } catch (error) {
            return rejectWithValue(handleApiError(error));
        }
    }
);

/**
 * Track order (Public)
 */
export const trackOrder = createAsyncThunk(
    'orders/trackOrder',
    async (orderId, { rejectWithValue }) => {
        try {
            const response = await apiClient.get(`/orders/track/${orderId}`);
            return response.data;
        } catch (error) {
            return rejectWithValue(handleApiError(error));
        }
    }
);

// ================= EXPORTS =================

export default {
    createOrder,
    verifyRazorpayPayment,
    fetchUserOrders,
    fetchOrderById,
    updateOrderStatus,
    cancelOrder,
    cancelOrderAdmin,
    fetchAllOrders,
    fetchOrderSummary,
    trackOrder
    
};