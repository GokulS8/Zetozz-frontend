// app/orders/[orderId]/page.js

"use client";

import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useRouter, useParams } from "next/navigation";
import {
    FiArrowLeft,
    FiPackage,
    FiClock,
    FiTruck,
    FiCheck,
    FiAlertCircle,
    FiMapPin,
    FiUser,
    FiMail,
    FiPhone,
    FiCalendar,
    FiDollarSign,
    FiShoppingBag,
    FiHome,
    FiBriefcase,
    FiPrinter,
    FiShare2,
    FiX,
    FiLoader
} from "react-icons/fi";
import { fetchOrderById, cancelOrder } from "../../../store/thunks/orderThunk";
import { resetOrderState } from "../../../store/slices/orderSlice";

export default function OrderDetailPage() {
    const dispatch = useDispatch();
    const router = useRouter();
    const params = useParams();
    const orderId = params?.orderId;

    const { currentOrder, loading, error } = useSelector((state) => state.orders);
    const { profile } = useSelector((state) => state.user);

    const [showCancelModal, setShowCancelModal] = useState(false);
    const [isCancelling, setIsCancelling] = useState(false);
    const [cancelReason, setCancelReason] = useState('');
    const [cancelError, setCancelError] = useState('');

    useEffect(() => {
        if (orderId) {
            dispatch(fetchOrderById(orderId));
        }
        return () => {
            dispatch(resetOrderState());
        };
    }, [dispatch, orderId]);

    const getStatusConfig = (status) => {
        const configs = {
            pending: {
                color: 'bg-orange-100 text-orange-700',
                icon: <FiClock className="text-orange-500" size={20} />,
                label: 'Pending',
                bg: 'bg-orange-50 border-orange-200',
                text: 'Your order is pending confirmation'
            },
            processing: {
                color: 'bg-blue-100 text-blue-700',
                icon: <FiLoader className="text-blue-500 animate-spin" size={20} />,
                label: 'Processing',
                bg: 'bg-blue-50 border-blue-200',
                text: 'Your order is being processed'
            },
            shipped: {
                color: 'bg-purple-100 text-purple-700',
                icon: <FiTruck className="text-purple-500" size={20} />,
                label: 'Shipped',
                bg: 'bg-purple-50 border-purple-200',
                text: 'Your order has been shipped'
            },
            delivered: {
                color: 'bg-green-100 text-green-700',
                icon: <FiCheck className="text-green-500" size={20} />,
                label: 'Delivered',
                bg: 'bg-green-50 border-green-200',
                text: 'Your order has been delivered'
            },
            cancelled: {
                color: 'bg-red-100 text-red-700',
                icon: <FiAlertCircle className="text-red-500" size={20} />,
                label: 'Cancelled',
                bg: 'bg-red-50 border-red-200',
                text: 'Your order has been cancelled'
            }
        };
        return configs[status?.toLowerCase()] || configs.pending;
    };

    const getAddressIcon = (type) => {
        switch(type) {
            case 'home': return <FiHome className="text-[var(--primary)]" size={16} />;
            case 'work': return <FiBriefcase className="text-[var(--primary)]" size={16} />;
            default: return <FiMapPin className="text-[var(--primary)]" size={16} />;
        }
    };

    const handleCancelOrder = async () => {
        if (!cancelReason.trim()) {
            setCancelError('Please provide a reason for cancellation');
            return;
        }

        setIsCancelling(true);
        setCancelError('');

        try {
            await dispatch(cancelOrder(orderId)).unwrap();
            setShowCancelModal(false);
            setCancelReason('');
            dispatch(fetchOrderById(orderId));
        } catch (error) {
            setCancelError(error.message || 'Failed to cancel order');
        } finally {
            setIsCancelling(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    const handleShare = async () => {
        try {
            await navigator.share({
                title: `Order #${currentOrder?._id?.slice(-8).toUpperCase()}`,
                text: `Check out my order from Zetozz`,
                url: window.location.href
            });
        } catch (error) {
            console.log('Share cancelled');
        }
    };

    // Loading state
    if (loading && !currentOrder) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
                <div className="w-12 h-12 border-4 border-[var(--secondary-bg)] border-t-[var(--primary)] rounded-full animate-spin"></div>
                <p className="text-[var(--muted)] font-medium">Loading order details...</p>
            </div>
        );
    }

    // Error state
    if (error && !currentOrder) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-12">
                <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center">
                    <FiAlertCircle className="mx-auto text-red-600 text-5xl mb-4" />
                    <h2 className="text-xl font-semibold text-red-700 mb-2">Failed to Load Order</h2>
                    <p className="text-red-600">{error}</p>
                    <button
                        onClick={() => dispatch(fetchOrderById(orderId))}
                        className="mt-4 px-6 py-2.5 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-all"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    if (!currentOrder) {
        return null;
    }

    const statusConfig = getStatusConfig(currentOrder.status);
    const canCancel = ['pending', 'processing'].includes(currentOrder.status?.toLowerCase());

    return (
        <div className="max-w-5xl mx-auto px-4 py-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                    <button
                        onClick={() => router.back()}
                        className="text-[var(--muted)] hover:text-[var(--text)] transition-all mb-2 flex items-center gap-1 text-sm"
                    >
                        <FiArrowLeft size={16} /> Back to Orders
                    </button>
                    <h1 className="text-2xl md:text-3xl font-bold text-[var(--text)] flex items-center gap-3">
                        <FiPackage className="text-[var(--primary)]" />
                        Order Details
                    </h1>
                    <p className="text-[var(--muted)] text-sm mt-1">
                        Order #{currentOrder._id?.slice(-8).toUpperCase()}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={handleShare}
                        className="p-2 text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--bg)] rounded-lg transition-all"
                        title="Share"
                    >
                        <FiShare2 size={18} />
                    </button>
                    <button
                        onClick={handlePrint}
                        className="p-2 text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--bg)] rounded-lg transition-all"
                        title="Print"
                    >
                        <FiPrinter size={18} />
                    </button>
                </div>
            </div>

            {/* Status Banner */}
            <div className={`rounded-xl p-6 mb-6 border ${statusConfig.bg}`}>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center">
                            {statusConfig.icon}
                        </div>
                        <div>
                            <h3 className="font-semibold text-[var(--text)]">
                                Order Status: <span className={statusConfig.color}>{statusConfig.label}</span>
                            </h3>
                            <p className="text-sm text-[var(--text)]/70">{statusConfig.text}</p>
                        </div>
                    </div>
                    <div className="sm:ml-auto flex items-center gap-3">
                        {canCancel && (
                            <button
                                onClick={() => setShowCancelModal(true)}
                                className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-all text-sm"
                            >
                                Cancel Order
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Order Items & Details */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Order Items */}
                    <div className="bg-[var(--surface)] rounded-xl shadow-sm border border-[var(--line)] p-6">
                        <h2 className="text-lg font-semibold text-[var(--text)] mb-4 flex items-center gap-2">
                            <FiShoppingBag size={18} />
                            Order Items
                            <span className="ml-auto text-sm font-normal text-[var(--muted)]">
                                {currentOrder.products?.length || 0} items
                            </span>
                        </h2>

                        <div className="space-y-4">
                            {currentOrder.products?.map((item, index) => (
                                <div
                                    key={index}
                                    className="flex gap-4 p-4 bg-[var(--bg)] rounded-xl hover:shadow-sm transition-all"
                                >
                                    {/* Product Image - Using variant.images */}
                                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-gray-200 flex-shrink-0">
                                        {item.variant?.images ? (
                                            <img
                                                src={item.variant.images}
                                                alt={item.product_id?.name || 'Product'}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400">
                                                <FiPackage size={24} />
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium text-[var(--text)]">
                                            {item.product_id?.name || 'Product'}
                                        </p>
                                        <p className="text-sm text-[var(--muted)]">
                                            Category: {item.product_id?.category || 'N/A'}
                                        </p>
                                        {item.variant && (
                                            <p className="text-sm text-[var(--muted)]">
                                                Variant: {item.variant.quantity || 'Standard'}
                                            </p>
                                        )}
                                        <div className="flex items-center gap-4 mt-1">
                                            <span className="text-sm text-[var(--muted)]">
                                                Qty: {item.quantity}
                                            </span>
                                            <span className="text-sm font-semibold text-[var(--text)]">
                                                ₹{item.price}
                                            </span>
                                            <span className="text-sm font-bold text-[var(--primary)]">
                                                ₹{(item.quantity * item.price).toLocaleString()}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Order Summary */}
                        <div className="mt-6 pt-4 border-t border-[var(--line)]">
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-[var(--muted)]">Subtotal</span>
                                    <span className="text-[var(--text)]">₹{currentOrder.totalAmount?.toLocaleString()}</span>
                                </div>
                                {currentOrder.discount > 0 && (
                                    <div className="flex justify-between text-sm text-green-600">
                                        <span>Discount</span>
                                        <span>-₹{currentOrder.discount?.toLocaleString()}</span>
                                    </div>
                                )}
                                <div className="flex justify-between text-sm">
                                    <span className="text-[var(--muted)]">Shipping</span>
                                    <span className="text-[var(--text)]">
                                        {currentOrder.shipping === 0 ? 'Free' : `₹${currentOrder.shipping}`}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-[var(--muted)]">Tax (12%)</span>
                                    <span className="text-[var(--text)]">₹{currentOrder.tax?.toLocaleString() || '0'}</span>
                                </div>
                                <div className="flex justify-between text-lg font-bold pt-2 border-t border-[var(--line)]">
                                    <span>Total</span>
                                    <span className="text-[var(--primary)]">₹{currentOrder.totalAmount?.toLocaleString()}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Timeline */}
                    <div className="bg-[var(--surface)] rounded-xl shadow-sm border border-[var(--line)] p-6">
                        <h2 className="text-lg font-semibold text-[var(--text)] mb-4 flex items-center gap-2">
                            <FiClock size={18} />
                            Order Timeline
                        </h2>
                        <div className="space-y-4">
                            <div className="flex gap-3">
                                <div className="flex flex-col items-center">
                                    <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                                        <FiCheck className="text-white" size={14} />
                                    </div>
                                    <div className="w-0.5 flex-1 bg-[var(--line)]"></div>
                                </div>
                                <div className="flex-1 pb-4">
                                    <p className="font-medium text-[var(--text)]">Order Placed</p>
                                    <p className="text-sm text-[var(--muted)]">
                                        {new Date(currentOrder.createdAt).toLocaleDateString('en-US', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </p>
                                </div>
                            </div>

                            {currentOrder.status !== 'pending' && currentOrder.status !== 'cancelled' && (
                                <div className="flex gap-3">
                                    <div className="flex flex-col items-center">
                                        <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center">
                                            <FiLoader className="text-white animate-spin" size={14} />
                                        </div>
                                        <div className="w-0.5 flex-1 bg-[var(--line)]"></div>
                                    </div>
                                    <div className="flex-1 pb-4">
                                        <p className="font-medium text-[var(--text)]">Processing</p>
                                        <p className="text-sm text-[var(--muted)]">
                                            {currentOrder.processedAt 
                                                ? new Date(currentOrder.processedAt).toLocaleDateString()
                                                : 'In progress'}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {['shipped', 'delivered'].includes(currentOrder.status) && (
                                <div className="flex gap-3">
                                    <div className="flex flex-col items-center">
                                        <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center">
                                            <FiTruck className="text-white" size={14} />
                                        </div>
                                        <div className="w-0.5 flex-1 bg-[var(--line)]"></div>
                                    </div>
                                    <div className="flex-1 pb-4">
                                        <p className="font-medium text-[var(--text)]">Shipped</p>
                                        <p className="text-sm text-[var(--muted)]">
                                            {currentOrder.shippedAt 
                                                ? new Date(currentOrder.shippedAt).toLocaleDateString()
                                                : 'In transit'}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {currentOrder.status === 'delivered' && (
                                <div className="flex gap-3">
                                    <div className="flex flex-col items-center">
                                        <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                                            <FiCheck className="text-white" size={14} />
                                        </div>
                                    </div>
                                    <div className="flex-1 pb-4">
                                        <p className="font-medium text-[var(--text)]">Delivered</p>
                                        <p className="text-sm text-[var(--muted)]">
                                            {currentOrder.deliveredAt 
                                                ? new Date(currentOrder.deliveredAt).toLocaleDateString('en-US', {
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })
                                                : 'Not yet delivered'}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {currentOrder.status === 'cancelled' && (
                                <div className="flex gap-3">
                                    <div className="flex flex-col items-center">
                                        <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center">
                                            <FiX className="text-white" size={14} />
                                        </div>
                                    </div>
                                    <div className="flex-1 pb-4">
                                        <p className="font-medium text-[var(--text)]">Cancelled</p>
                                        <p className="text-sm text-[var(--muted)]">
                                            {currentOrder.cancelledAt 
                                                ? new Date(currentOrder.cancelledAt).toLocaleDateString('en-US', {
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })
                                                : 'Cancelled'}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column - Order Info */}
                <div className="space-y-6">
                    {/* Delivery Address */}
                    <div className="bg-[var(--surface)] rounded-xl shadow-sm border border-[var(--line)] p-6">
                        <h2 className="text-lg font-semibold text-[var(--text)] mb-4 flex items-center gap-2">
                            <FiMapPin size={18} />
                            Delivery Address
                        </h2>
                        <div className="space-y-2 text-sm">
                            <div className="flex items-center gap-2">
                                {currentOrder.address && getAddressIcon(currentOrder.address.addressType)}
                                <span className="font-medium text-[var(--text)] capitalize">
                                    {currentOrder.address?.addressType || 'Home'} Address
                                </span>
                                {currentOrder.address?.isDefault && (
                                    <span className="text-xs bg-[var(--primary)] text-white px-2 py-0.5 rounded-full">
                                        Default
                                    </span>
                                )}
                            </div>
                            {currentOrder.address?.recipientName && (
                                <p className="font-medium text-[var(--text)]">
                                    {currentOrder.address.recipientName}
                                </p>
                            )}
                            <p className="text-[var(--text)]">{currentOrder.address?.doorNo}</p>
                            <p className="text-[var(--text)]">{currentOrder.address?.addressLine1}</p>
                            {currentOrder.address?.addressLine2 && (
                                <p className="text-[var(--text)]">{currentOrder.address.addressLine2}</p>
                            )}
                            <p className="text-[var(--text)]">
                                {currentOrder.address?.city}, {currentOrder.address?.state} - {currentOrder.address?.pincode}
                            </p>
                            {currentOrder.address?.landmark && (
                                <p className="text-xs text-[var(--muted)]">Landmark: {currentOrder.address.landmark}</p>
                            )}
                            {currentOrder.address?.recipientPhone && (
                                <p className="text-xs text-[var(--muted)] flex items-center gap-1">
                                    <FiPhone size={12} /> {currentOrder.address.recipientPhone}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Order Information */}
                    <div className="bg-[var(--surface)] rounded-xl shadow-sm border border-[var(--line)] p-6">
                        <h2 className="text-lg font-semibold text-[var(--text)] mb-4 flex items-center gap-2">
                            <FiPackage size={18} />
                            Order Information
                        </h2>
                        <div className="space-y-3 text-sm">
                            <div className="flex justify-between">
                                <span className="text-[var(--muted)]">Order ID</span>
                                <span className="font-mono font-medium text-[var(--text)]">
                                    #{currentOrder._id?.slice(-8).toUpperCase()}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-[var(--muted)]">Order Date</span>
                                <span className="text-[var(--text)]">
                                    {new Date(currentOrder.createdAt).toLocaleDateString('en-US', {
                                        year: 'numeric',
                                        month: 'short',
                                        day: 'numeric'
                                    })}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-[var(--muted)]">Payment Method</span>
                                <span className="text-[var(--text)] capitalize">
                                    {currentOrder.paymentMethod || 'Cash on Delivery'}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-[var(--muted)]">Payment Status</span>
                                <span className={`font-medium ${
                                    currentOrder.paymentStatus === 'paid' ? 'text-green-600' :
                                    currentOrder.paymentStatus === 'failed' ? 'text-red-600' :
                                    'text-orange-500'
                                }`}>
                                    {currentOrder.paymentStatus || 'Pending'}
                                </span>
                            </div>
                            {currentOrder.couponCode && (
                                <div className="flex justify-between">
                                    <span className="text-[var(--muted)]">Coupon</span>
                                    <span className="text-[var(--text)] font-medium">{currentOrder.couponCode}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Customer Information */}
                    {currentOrder.user_id && (
                        <div className="bg-[var(--surface)] rounded-xl shadow-sm border border-[var(--line)] p-6">
                            <h2 className="text-lg font-semibold text-[var(--text)] mb-4 flex items-center gap-2">
                                <FiUser size={18} />
                                Customer Information
                            </h2>
                            <div className="space-y-2 text-sm">
                                <p className="font-medium text-[var(--text)]">
                                    {currentOrder.user_id?.name || 'Customer'}
                                </p>
                                <p className="text-[var(--muted)] flex items-center gap-1">
                                    <FiMail size={12} /> {currentOrder.user_id?.email || 'N/A'}
                                </p>
                                {currentOrder.user_id?.phone && (
                                    <p className="text-[var(--muted)] flex items-center gap-1">
                                        <FiPhone size={12} /> {currentOrder.user_id.phone}
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Help */}
                    <div className="bg-[var(--bg)] rounded-xl p-4 border border-[var(--line)]">
                        <p className="text-sm text-[var(--muted)] text-center">
                            Need help with your order?
                            <br />
                            <a href="/contact" className="text-[var(--primary)] hover:underline font-medium">
                                Contact Support
                            </a>
                        </p>
                    </div>
                </div>
            </div>

            {/* Cancel Order Modal */}
            {showCancelModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-[var(--surface)] rounded-2xl max-w-md w-full p-6 shadow-2xl">
                        <div className="flex items-start gap-4 mb-4">
                            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                                <FiAlertCircle className="text-red-600 text-xl" />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-[var(--text)]">Cancel Order</h3>
                                <p className="text-sm text-[var(--muted)] mt-1">
                                    Are you sure you want to cancel this order? This action cannot be undone.
                                </p>
                            </div>
                        </div>

                        <div className="mb-4">
                            <label className="block text-sm font-medium text-[var(--text)] mb-1.5">
                                Reason for cancellation *
                            </label>
                            <select
                                value={cancelReason}
                                onChange={(e) => {
                                    setCancelReason(e.target.value);
                                    setCancelError('');
                                }}
                                className="w-full px-4 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/10 transition-all"
                            >
                                <option value="">Select a reason</option>
                                <option value="Changed mind">Changed my mind</option>
                                <option value="Ordered by mistake">Ordered by mistake</option>
                                <option value="Found better price">Found better price</option>
                                <option value="Shipping too slow">Shipping too slow</option>
                                <option value="Other">Other</option>
                            </select>
                            {cancelError && (
                                <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                                    <FiAlertCircle size={14} /> {cancelError}
                                </p>
                            )}
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => {
                                    setShowCancelModal(false);
                                    setCancelReason('');
                                    setCancelError('');
                                }}
                                className="flex-1 px-4 py-2.5 bg-[var(--bg)] text-[var(--text)] rounded-xl font-medium hover:bg-[var(--secondary-bg)] transition-all"
                                disabled={isCancelling}
                            >
                                Keep Order
                            </button>
                            <button
                                onClick={handleCancelOrder}
                                disabled={isCancelling || !cancelReason}
                                className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isCancelling ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        Cancelling...
                                    </span>
                                ) : (
                                    'Cancel Order'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}