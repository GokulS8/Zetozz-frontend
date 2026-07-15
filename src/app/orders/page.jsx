"use client";

import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    FiPackage,
    FiClock,
    FiTruck,
    FiCheck,
    FiAlertCircle,
    FiEye,
    FiCalendar,
    FiDollarSign,
    FiShoppingBag,
    FiChevronLeft,
    FiChevronRight,
    FiFilter,
    FiX,
    FiSearch,
    FiHome,
    FiArrowLeft
} from "react-icons/fi";
import { fetchUserOrders } from "../../store/thunks/orderThunk";
import { resetOrderState } from "../../store/slices/orderSlice";

export default function OrdersPage() {
    const dispatch = useDispatch();
    const router = useRouter();

    const { userOrders, loading, error } = useSelector((state) => state.orders);

    const [page, setPage] = useState(1);
    const [status, setStatus] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const limit = 10;

    useEffect(() => {
        dispatch(fetchUserOrders({ page, limit, status: status || null }));
        return () => {
            dispatch(resetOrderState());
        };
    }, [dispatch, page, status]);

    // Filter orders by search term
    const filteredOrders = userOrders?.data?.filter(order => {
        if (!searchTerm) return true;
        const orderId = order._id?.toLowerCase() || '';
        const totalAmount = order.totalAmount?.toString() || '';
        return orderId.includes(searchTerm.toLowerCase()) ||
            totalAmount.includes(searchTerm);
    }) || [];
    const getStatusConfig = (status) => {
        const configs = {
            pending: {
                color: 'bg-orange-100 text-orange-700',
                icon: <FiClock className="text-orange-500" size={14} />,
                label: 'Pending',
                bg: 'bg-orange-50 border-orange-200'
            },
            processing: {
                color: 'bg-blue-100 text-blue-700',
                icon: <FiClock className="text-blue-500" size={14} />,
                label: 'Processing',
                bg: 'bg-blue-50 border-blue-200'
            },
            shipped: {
                color: 'bg-purple-100 text-purple-700',
                icon: <FiTruck className="text-purple-500" size={14} />,
                label: 'Shipped',
                bg: 'bg-purple-50 border-purple-200'
            },
            delivered: {
                color: 'bg-green-100 text-green-700',
                icon: <FiCheck className="text-green-500" size={14} />,
                label: 'Delivered',
                bg: 'bg-green-50 border-green-200'
            },
            cancelled: {
                color: 'bg-red-100 text-red-700',
                icon: <FiAlertCircle className="text-red-500" size={14} />,
                label: 'Cancelled',
                bg: 'bg-red-50 border-red-200'
            }
        };
        return configs[status?.toLowerCase()] || configs.pending;
    };

    const getStatusCount = (statusType) => {
        return userOrders?.data?.filter(o => o.status === statusType).length || 0;
    };

    const statusOptions = [
        { value: '', label: 'All Orders', count: userOrders?.totalOrders || 0 },
        { value: 'pending', label: 'Pending', count: getStatusCount('pending') },
        { value: 'processing', label: 'Processing', count: getStatusCount('processing') },
        { value: 'shipped', label: 'Shipped', count: getStatusCount('shipped') },
        { value: 'delivered', label: 'Delivered', count: getStatusCount('delivered') },
        { value: 'cancelled', label: 'Cancelled', count: getStatusCount('cancelled') }
    ];

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= (userOrders?.totalPages || 1)) {
            setPage(newPage);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const handleStatusChange = (newStatus) => {
        setStatus(newStatus);
        setPage(1);
        setShowFilters(false);
    };

    const clearFilters = () => {
        setStatus('');
        setSearchTerm('');
        setPage(1);
    };

    // Loading state
    if (loading && !userOrders?.data?.length) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
                <div className="w-12 h-12 border-4 border-[var(--secondary-bg)] border-t-[var(--primary)] rounded-full animate-spin"></div>
                <p className="text-[var(--muted)] font-medium">Loading your orders...</p>
            </div>
        );
    }
    // Error state
    if (error) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-12">
                <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center">
                    <FiAlertCircle className="mx-auto text-red-600 text-5xl mb-4" />
                    <h2 className="text-xl font-semibold text-red-700 mb-2">Failed to Load Orders</h2>
                    <p className="text-red-600">{error}</p>
                    <button
                        onClick={() => dispatch(fetchUserOrders({ page, limit, status: status || null }))}
                        className="mt-4 px-6 py-2.5 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-all"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto px-4 py-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <button
                        onClick={() => router.back()}
                        className="text-[var(--muted)] hover:text-[var(--text)] transition-all mb-2 flex items-center gap-1 text-sm"
                    >
                        <FiArrowLeft size={16} /> Back
                    </button>
                    <h1 className="text-2xl md:text-3xl font-bold text-[var(--text)] flex items-center gap-3">
                        <FiPackage className="text-[var(--primary)]" />
                        My Orders
                    </h1>
                    <p className="text-[var(--muted)] mt-1">
                        {userOrders?.totalOrders > 0
                            ? `You have ${userOrders.totalOrders} order${userOrders.totalOrders > 1 ? 's' : ''}`
                            : 'No orders yet'}
                    </p>
                </div>
            
            </div>

            {/* Orders List */}
            {userOrders?.totalOrders > 0 ? (
                <>
                    <div className="space-y-4">
                        {filteredOrders.length > 0 ? (
                            filteredOrders.map((order) => {
                                const statusConfig = getStatusConfig(order.status);
                                return (
                                    <div
                                        key={order._id}
                                        className="bg-[var(--surface)] rounded-xl shadow-sm border border-[var(--line)] hover:shadow-md hover:border-[var(--primary)]/30 transition-all duration-300 overflow-hidden"
                                    >
                                        {/* Order Header */}
                                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 p-4 md:p-5 border-b border-[var(--line)] bg-[var(--bg)]">
                                            <div className="flex items-center gap-3 flex-wrap">
                                                <span className="text-sm font-mono font-medium text-[var(--text)]">
                                                    #{order._id?.slice(-8).toUpperCase()}
                                                </span>
                                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium flex items-center gap-1 ${statusConfig.color}`}>
                                                    {statusConfig.icon}
                                                    {statusConfig.label}
                                                </span>
                                                {order.status === 'delivered' && order.deliveredAt && (
                                                    <span className="text-xs text-[var(--muted)] flex items-center gap-1">
                                                        <FiCheck size={12} />
                                                        Delivered on {new Date(order.deliveredAt).toLocaleDateString('en-US', {
                                                            year: 'numeric',
                                                            month: 'short',
                                                            day: 'numeric'
                                                        })}
                                                    </span>
                                                )}
                                                {order.status === 'cancelled' && order.cancelledAt && (
                                                    <span className="text-xs text-[var(--muted)] flex items-center gap-1">
                                                        <FiAlertCircle size={12} />
                                                        Cancelled on {new Date(order.cancelledAt).toLocaleDateString()}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <span className="text-sm font-semibold text-[var(--text)]">
                                                    ₹{order.totalAmount?.toLocaleString()}
                                                </span>
                                                <Link
                                                    href={`/orders/${order._id}`}
                                                    className="flex items-center gap-1 text-sm text-[var(--primary)] hover:underline font-medium"
                                                >
                                                    <FiEye size={14} />
                                                    View Details
                                                </Link>
                                            </div>
                                        </div>

                                        {/* Order Items */}
                                        <div className="p-4 md:p-5">
                                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                                {order.products?.slice(0, 3).map((item, idx) => (
                                                    
                                                    <div key={idx} className="flex items-center gap-3 p-2 rounded-lg hover:bg-[var(--bg)] transition-all">
                                                        <div className="w-20 h-20 rounded-xl overflow-hidden bg-gray-200 flex-shrink-0">
                                                            {item.variant?.images && (
                                                                <img
                                                                    src={item.variant.images}
                                                                    onClick={()=>{router.push(`products/${item.product_id?._id}`)}
                                                                
                                                                        
                                                                }
                                                                    alt={item.product_id?.name || 'Product'}
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            )}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-sm font-medium text-[var(--text)] truncate">
                                                                {item.product_id?.name || 'Product'}
                                                            </p>
                                                            <p className="text-xs text-[var(--muted)]">
                                                                Qty: {item.quantity} × ₹{item.price}
                                                            </p>
                                                            <p className="text-xs font-semibold text-[var(--text)]">
                                                                ₹{(item.quantity * item.price).toLocaleString()}
                                                            </p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                            {order.products?.length > 3 && (
                                                <p className="text-xs text-[var(--muted)] mt-2 pl-2">
                                                    +{order.products.length - 3} more items
                                                </p>
                                            )}
                                        </div>

                                        {/* Order Footer */}
                                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 px-4 md:px-5 py-3 border-t border-[var(--line)] bg-[var(--bg)]/50">
                                            <div className="text-xs text-[var(--muted)] flex items-center gap-4">
                                                <span className="flex items-center gap-1">
                                                    <FiCalendar size={12} />
                                                    {new Date(order.createdAt).toLocaleDateString('en-US', {
                                                        year: 'numeric',
                                                        month: 'short',
                                                        day: 'numeric',
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    })}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <FiPackage size={12} />
                                                    {order.products?.length || 0} items
                                                </span>
                                                {order.address && (
                                                    <span className="flex items-center gap-1 hidden md:flex">
                                                        <FiHome size={12} />
                                                        {order.address.city}, {order.address.state}
                                                    </span>
                                                )}
                                            </div>
                                            <Link
                                                href={`/orders/${order._id}`}
                                                className="flex items-center gap-2 px-4 py-1.5 bg-[var(--primary)] text-white rounded-lg text-sm font-medium hover:bg-[var(--primary-dark)] transition-all"
                                            >
                                                <FiEye size={14} />
                                                View Details
                                            </Link>
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="text-center py-12 px-4 bg-[var(--bg)] rounded-xl border-2 border-dashed border-[var(--line)]">
                                <FiSearch className="mx-auto text-[var(--muted)] text-5xl mb-4" />
                                <p className="text-[var(--text)] font-medium text-lg">No orders match your filters</p>
                                <p className="text-[var(--muted)] text-sm mt-1">
                                    Try adjusting your search or filter criteria
                                </p>
                                <button
                                    onClick={clearFilters}
                                    className="mt-4 px-6 py-2.5 bg-[var(--primary)] text-white rounded-xl font-medium hover:bg-[var(--primary-dark)] transition-all"
                                >
                                    Clear Filters
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Pagination */}
                    {userOrders?.totalPages > 1 && (
                        <div className="flex items-center justify-between gap-4 mt-8 pt-6 border-t border-[var(--line)]">
                            <button
                                onClick={() => handlePageChange(page - 1)}
                                disabled={page === 1}
                                className="flex items-center gap-1 px-4 py-2 bg-[var(--bg)] text-[var(--text)] rounded-lg font-medium hover:bg-[var(--secondary-bg)] transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <FiChevronLeft size={16} />
                                Previous
                            </button>
                            <div className="flex items-center gap-2">
                                {Array.from({ length: Math.min(5, userOrders.totalPages) }, (_, i) => {
                                    let pageNum;
                                    if (userOrders.totalPages <= 5) {
                                        pageNum = i + 1;
                                    } else if (page <= 3) {
                                        pageNum = i + 1;
                                    } else if (page >= userOrders.totalPages - 2) {
                                        pageNum = userOrders.totalPages - 4 + i;
                                    } else {
                                        pageNum = page - 2 + i;
                                    }
                                    return (
                                        <button
                                            key={pageNum}
                                            onClick={() => handlePageChange(pageNum)}
                                            className={`w-8 h-8 rounded-lg font-medium text-sm transition-all ${page === pageNum
                                                ? 'bg-[var(--primary)] text-white'
                                                : 'bg-[var(--bg)] text-[var(--text)] hover:bg-[var(--secondary-bg)]'
                                                }`}
                                        >
                                            {pageNum}
                                        </button>
                                    );
                                })}
                                {userOrders.totalPages > 5 && page < userOrders.totalPages - 2 && (
                                    <>
                                        <span className="text-[var(--muted)]">...</span>
                                        <button
                                            onClick={() => handlePageChange(userOrders.totalPages)}
                                            className="w-8 h-8 rounded-lg font-medium text-sm bg-[var(--bg)] text-[var(--text)] hover:bg-[var(--secondary-bg)] transition-all"
                                        >
                                            {userOrders.totalPages}
                                        </button>
                                    </>
                                )}
                            </div>
                            <button
                                onClick={() => handlePageChange(page + 1)}
                                disabled={page === userOrders.totalPages}
                                className="flex items-center gap-1 px-4 py-2 bg-[var(--bg)] text-[var(--text)] rounded-lg font-medium hover:bg-[var(--secondary-bg)] transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Next
                                <FiChevronRight size={16} />
                            </button>
                        </div>
                    )}
                </>
            ) : (
                // Empty state
                <div className="text-center py-16 px-4 bg-[var(--surface)] rounded-xl shadow-sm border border-[var(--line)]">
                    <div className="w-24 h-24 bg-[var(--secondary-bg)] rounded-full flex items-center justify-center mx-auto mb-6">
                        <FiShoppingBag className="text-[var(--primary)] text-5xl" />
                    </div>
                    <h2 className="text-2xl font-bold text-[var(--text)] mb-2">No orders yet</h2>
                    <p className="text-[var(--muted)] max-w-md mx-auto">
                        Looks like you haven't placed any orders yet. Start shopping to see your orders here.
                    </p>
                    <button
                        onClick={() => router.push('/')}
                        className="mt-6 px-8 py-3 bg-[var(--primary)] text-white rounded-xl font-medium hover:bg-[var(--primary-dark)] transition-all inline-flex items-center gap-2"
                    >
                        <FiShoppingBag size={18} />
                        Start Shopping
                    </button>
                </div>
            )}
        </div>
    );
}
