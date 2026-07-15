"use client";
import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import {
    FiUser,
    FiMapPin,
    FiLogOut,
    FiChevronRight,
    FiMail,
    FiPhone,
    FiCalendar,
    FiPackage,
    FiClock,
    FiTruck,
    FiTrash2,
    FiAlertCircle,
    FiCheck,
    FiHome,
    FiBriefcase,
    FiDollarSign,
    FiShoppingBag,
    FiEye
} from "react-icons/fi";
import { getProfile } from "../../store/thunks/profileThunk";
import { fetchUserOrders } from "../../store/thunks/orderThunk";
import { resetOrderState } from "../../store/slices/orderSlice";

export default function SettingsPage() {
    const dispatch = useDispatch();
    const router = useRouter();
    const { profile, loading: profileLoading } = useSelector((state) => state.user);
    const {
        userOrders,
        loading: orderLoading,
        error: orderError
    } = useSelector((state) => state.orders);

    const [activeSection, setActiveSection] = useState('profile');
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState('');
    const [orderPage, setOrderPage] = useState(1);
    const [orderStatus, setOrderStatus] = useState('');

    useEffect(() => {
        if (!profile) {
            dispatch(getProfile());
        }
        // Reset order state when component mounts
        dispatch(resetOrderState());
    }, [dispatch]);

    // Fetch orders when orders section is active or page changes
    useEffect(() => {
        if (activeSection === 'orders') {
            dispatch(fetchUserOrders({
                page: orderPage,
                limit: 5,
                status: orderStatus || null
            }));
        }
    }, [dispatch, activeSection, orderPage, orderStatus]);

    const handleLogout = () => {
        if (window.confirm('Are you sure you want to logout?')) {
            localStorage.removeItem('token');
            router.push('/login');
        }
    };

    const handleDeleteAccount = async () => {
        if (deleteConfirm !== profile?.email) {
            setDeleteError('Email does not match');
            return;
        }

        setIsDeleting(true);
        setDeleteError('');

        try {
            // API call to delete account
            // await deleteAccount(profile._id);

            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1500));

            localStorage.removeItem('token');
            router.push('/login');
        } catch (error) {
            setDeleteError('Failed to delete account. Please try again.');
            setIsDeleting(false);
        }
    };

    const sections = [
        { id: 'profile', label: 'Profile', icon: FiUser },
        { id: 'orders', label: 'Orders', icon: FiPackage },
        { id: 'addresses', label: 'Addresses', icon: FiMapPin },
    ];

    // Get order status color
    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'pending': return 'bg-orange-100 text-orange-700';
            case 'processing': return 'bg-blue-100 text-blue-700';
            case 'shipped': return 'bg-purple-100 text-purple-700';
            case 'delivered': return 'bg-green-100 text-green-700';
            case 'cancelled': return 'bg-red-100 text-red-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    const getStatusIcon = (status) => {
        switch (status?.toLowerCase()) {
            case 'pending': return <FiClock className="text-orange-500" size={14} />;
            case 'processing': return <FiClock className="text-blue-500" size={14} />;
            case 'shipped': return <FiTruck className="text-purple-500" size={14} />;
            case 'delivered': return <FiCheck className="text-green-500" size={14} />;
            case 'cancelled': return <FiAlertCircle className="text-red-500" size={14} />;
            default: return <FiPackage className="text-gray-500" size={14} />;
        }
    };

    const getAddressIcon = (type) => {
        switch (type) {
            case 'home': return <FiHome className="text-[var(--primary)]" size={14} />;
            case 'work': return <FiBriefcase className="text-[var(--primary)]" size={14} />;
            default: return <FiMapPin className="text-[var(--primary)]" size={14} />;
        }
    };

    // Calculate order statistics
    const orderStats = {
        total: userOrders?.data?.length || 0,
        pending: userOrders?.data?.filter(o => o.status === 'pending').length || 0,
        processing: userOrders?.data?.filter(o => o.status === 'processing').length || 0,
        shipped: userOrders?.data?.filter(o => o.status === 'shipped').length || 0,
        delivered: userOrders?.data?.filter(o => o.status === 'delivered').length || 0,
        cancelled: userOrders?.data?.filter(o => o.status === 'cancelled').length || 0,
        totalAmount: userOrders?.data?.reduce((sum, o) => sum + o.totalAmount, 0) || 0
    };

    const isLoading = profileLoading || (activeSection === 'orders' && orderLoading);

    if (isLoading && !profile) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
                <div className="w-12 h-12 border-4 border-[var(--secondary-bg)] border-t-[var(--primary)] rounded-full animate-spin"></div>
                <p className="text-[var(--muted)] font-medium">Loading...</p>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto px-4 py-8">
            <div className="mb-8">
                <h1 className="text-2xl md:text-3xl font-bold text-[var(--text)]">Settings</h1>
                <p className="text-[var(--muted)] mt-1">View and manage your account</p>
            </div>

            <div className="flex flex-col md:flex-row gap-6">
                {/* Sidebar */}
                <div className="md:w-64 flex-shrink-0">
                    <div className="bg-[var(--surface)] rounded-xl shadow-sm overflow-hidden sticky top-4">
                        <div className="p-4 border-b border-[var(--line)]">
                            <p className="text-xs text-[var(--muted)] uppercase tracking-wider font-medium">Menu</p>
                        </div>
                        <nav className="p-2">
                            {sections.map((section) => {
                                const Icon = section.icon;
                                return (
                                    <button
                                        key={section.id}
                                        onClick={() => setActiveSection(section.id)}
                                        className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all text-sm ${activeSection === section.id
                                                ? 'bg-[var(--primary)] text-white shadow-md'
                                                : 'text-[var(--text)] hover:bg-[var(--bg)]'
                                            }`}
                                    >
                                        <Icon size={18} />
                                        <span className="flex-1 text-left">{section.label}</span>
                                        {section.id === 'orders' && userOrders?.totalOrders > 0 && (
                                            <span className={`text-xs px-2 py-0.5 rounded-full ${activeSection === section.id
                                                    ? 'bg-white/20 text-white'
                                                    : 'bg-[var(--secondary-bg)] text-[var(--primary)]'
                                                }`}>
                                                {userOrders.totalOrders}
                                            </span>
                                        )}
                                        <FiChevronRight size={14} className={`${activeSection === section.id ? 'text-white' : 'text-[var(--muted)]'
                                            }`} />
                                    </button>
                                );
                            })}

                            <button
                                onClick={handleLogout}
                                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all text-sm text-red-600 hover:bg-red-50 mt-4 border-t border-[var(--line)] pt-4"
                            >
                                <FiLogOut size={18} />
                                <span className="flex-1 text-left">Logout</span>
                            </button>
                        </nav>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1">
                    {/* Profile Section - Read Only */}
                    {activeSection === 'profile' && (
                        <div className="bg-[var(--surface)] rounded-xl shadow-sm p-6 md:p-8">
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h2 className="text-xl font-semibold text-[var(--text)]">Profile Information</h2>
                                    <p className="text-sm text-[var(--muted)]">View your personal details</p>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${profile?.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                    }`}>
                                    {profile?.isActive ? 'Active' : 'Inactive'}
                                </span>
                            </div>

                            {/* Profile Card */}
                            <div className="bg-[var(--bg)] rounded-xl p-6 mb-6">
                                <div className="flex items-center gap-4">
                                    <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-[var(--primary)]">
                                        <img
                                            src={profile?.profileImg || "/default-user.png"}
                                            alt={profile?.name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-[var(--text)]">{profile?.name}</h3>
                                        <p className="text-sm text-[var(--muted)] flex items-center gap-1">
                                            <FiMail size={14} /> {profile?.email}
                                        </p>
                                        {profile?.Phone && (
                                            <p className="text-sm text-[var(--muted)] flex items-center gap-1">
                                                <FiPhone size={14} /> {profile?.Phone}
                                            </p>
                                        )}
                                        <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium ${profile?.role === 'admin'
                                                ? 'bg-[var(--sage)] text-white'
                                                : 'bg-[var(--secondary-bg)] text-[var(--primary)]'
                                            }`}>
                                            {profile?.role}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Personal Details Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-[var(--bg)] p-4 rounded-xl">
                                    <p className="text-xs text-[var(--muted)] uppercase tracking-wider font-medium">Full Name</p>
                                    <p className="text-[var(--text)] font-medium mt-1">{profile?.name}</p>
                                </div>
                                <div className="bg-[var(--bg)] p-4 rounded-xl">
                                    <p className="text-xs text-[var(--muted)] uppercase tracking-wider font-medium">Email Address</p>
                                    <p className="text-[var(--text)] font-medium mt-1">{profile?.email}</p>
                                </div>
                                <div className="bg-[var(--bg)] p-4 rounded-xl">
                                    <p className="text-xs text-[var(--muted)] uppercase tracking-wider font-medium">Phone Number</p>
                                    <p className="text-[var(--text)] font-medium mt-1">
                                        {profile?.Phone || "Not added"}
                                    </p>
                                </div>
                                <div className="bg-[var(--bg)] p-4 rounded-xl">
                                    <p className="text-xs text-[var(--muted)] uppercase tracking-wider font-medium">Bio</p>
                                    <p className="text-[var(--text)] font-medium mt-1">
                                        {profile?.bio || "No bio added"}
                                    </p>
                                </div>
                                <div className="bg-[var(--bg)] p-4 rounded-xl">
                                    <p className="text-xs text-[var(--muted)] uppercase tracking-wider font-medium">Date of Birth</p>
                                    <p className="text-[var(--text)] font-medium mt-1">
                                        {profile?.dateOfBirth ? new Date(profile.dateOfBirth).toLocaleDateString() : "Not set"}
                                    </p>
                                </div>
                                <div className="bg-[var(--bg)] p-4 rounded-xl">
                                    <p className="text-xs text-[var(--muted)] uppercase tracking-wider font-medium">Gender</p>
                                    <p className="text-[var(--text)] font-medium mt-1 capitalize">
                                        {profile?.gender?.replace('-', ' ') || "Not specified"}
                                    </p>
                                </div>
                                <div className="bg-[var(--bg)] p-4 rounded-xl">
                                    <p className="text-xs text-[var(--muted)] uppercase tracking-wider font-medium">Member Since</p>
                                    <p className="text-[var(--text)] font-medium mt-1">
                                        {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString("en-US", {
                                            year: "numeric",
                                            month: "long",
                                            day: "numeric",
                                        }) : "N/A"}
                                    </p>
                                </div>
                                <div className="bg-[var(--bg)] p-4 rounded-xl">
                                    <p className="text-xs text-[var(--muted)] uppercase tracking-wider font-medium">Verification Status</p>
                                    <p className={`font-medium mt-1 ${profile?.isVerified ? 'text-green-600' : 'text-orange-500'}`}>
                                        {profile?.isVerified ? 'Verified' : 'Pending'}
                                    </p>
                                </div>
                            </div>

                            {/* Delete Account Section */}
                            <div className="mt-8 pt-6 border-t border-[var(--line)]">
                                <div className="bg-red-50 rounded-xl p-6 border border-red-200">
                                    <div className="flex items-start gap-3">
                                        <FiAlertCircle className="text-red-600 text-xl flex-shrink-0 mt-1" />
                                        <div className="flex-1">
                                            <h3 className="font-semibold text-red-700">Delete Account</h3>
                                            <p className="text-sm text-red-600 mt-1">
                                                Permanently delete your account and all associated data. This action cannot be undone.
                                            </p>
                                            <button
                                                onClick={() => setShowDeleteModal(true)}
                                                className="mt-3 flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-all text-sm"
                                            >
                                                <FiTrash2 size={14} />
                                                Delete Account
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Orders Section */}
                    {activeSection === 'orders' && (
                        <div className="bg-[var(--surface)] rounded-xl shadow-sm p-6 md:p-8">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
                                <div>
                                    <h2 className="text-xl font-semibold text-[var(--text)]">Order History</h2>
                                    <p className="text-sm text-[var(--muted)]">
                                        {userOrders?.totalOrders > 0
                                            ? `You have ${userOrders.totalOrders} order${userOrders.totalOrders > 1 ? 's' : ''}`
                                            : 'No orders yet'}
                                    </p>
                                </div>
                                {userOrders?.totalOrders > 0 && (
                                    <div className="flex items-center gap-2">
                                        <select
                                            value={orderStatus}
                                            onChange={(e) => {
                                                setOrderStatus(e.target.value);
                                                setOrderPage(1);
                                            }}
                                            className="px-3 py-2 border border-[var(--line)] rounded-lg bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--primary)]"
                                        >
                                            <option value="">All Orders</option>
                                            <option value="pending">Pending</option>
                                            <option value="processing">Processing</option>
                                            <option value="shipped">Shipped</option>
                                            <option value="delivered">Delivered</option>
                                            <option value="cancelled">Cancelled</option>
                                        </select>
                                    </div>
                                )}
                            </div>

                            {/* Order Stats */}
                            {userOrders?.totalOrders > 0 && (
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                                    <div className="bg-[var(--bg)] p-4 rounded-xl text-center">
                                        <p className="text-2xl font-bold text-[var(--text)]">{orderStats.total}</p>
                                        <p className="text-xs text-[var(--muted)] uppercase tracking-wider">Total Orders</p>
                                    </div>
                                    <div className="bg-[var(--bg)] p-4 rounded-xl text-center">
                                        <p className="text-2xl font-bold text-orange-500">{orderStats.pending + orderStats.processing}</p>
                                        <p className="text-xs text-[var(--muted)] uppercase tracking-wider">Active</p>
                                    </div>
                                    <div className="bg-[var(--bg)] p-4 rounded-xl text-center">
                                        <p className="text-2xl font-bold text-green-500">{orderStats.delivered}</p>
                                        <p className="text-xs text-[var(--muted)] uppercase tracking-wider">Delivered</p>
                                    </div>
                                    <div className="bg-[var(--bg)] p-4 rounded-xl text-center">
                                        <p className="text-2xl font-bold text-[var(--primary)]">₹{orderStats.totalAmount.toLocaleString()}</p>
                                        <p className="text-xs text-[var(--muted)] uppercase tracking-wider">Total Spent</p>
                                    </div>
                                </div>
                            )}

                            {/* Order List */}
                            {orderLoading && userOrders?.totalOrders === 0 ? (
                                <div className="flex justify-center py-12">
                                    <div className="w-8 h-8 border-4 border-[var(--secondary-bg)] border-t-[var(--primary)] rounded-full animate-spin"></div>
                                </div>
                            ) : orderError ? (
                                <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-600 text-center">
                                    <FiAlertCircle className="inline mr-2" />
                                    {orderError}
                                </div>
                            ) : userOrders?.data?.length > 0 ? (
                                <div className="space-y-4">
                                    {userOrders.data.map((order) => (
                                        <div
                                            key={order._id}
                                            className="bg-[var(--bg)] rounded-xl p-4 md:p-5 border border-[var(--line)] hover:border-[var(--primary)] transition-all"
                                        >
                                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-3 pb-3 border-b border-[var(--line)]">
                                                <div className="flex items-center gap-3 flex-wrap">
                                                    <span className="text-sm font-mono font-medium text-[var(--text)]">
                                                        #{order._id?.slice(-8).toUpperCase()}
                                                    </span>
                                                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(order.status)}`}>
                                                        {getStatusIcon(order.status)}
                                                        {order.status}
                                                    </span>
                                                    {order.status === 'delivered' && order.deliveredAt && (
                                                        <span className="text-xs text-[var(--muted)] flex items-center gap-1">
                                                            <FiCheck size={12} />
                                                            Delivered on {new Date(order.deliveredAt).toLocaleDateString()}
                                                        </span>
                                                    )}
                                                </div>
                                                <span className="text-sm font-semibold text-[var(--text)]">
                                                    ₹{order.totalAmount.toLocaleString()}
                                                </span>
                                            </div>

                                            {/* Order Items */}
                                            <div className="space-y-2 mb-3">
                                                {order.products?.slice(0, 2).map((item, idx) => (
                                                    <div key={idx} className="flex items-center gap-3 text-sm">
                                                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-200 flex-shrink-0">
                                                            {item.variant?.images ? (
                                                                <img
                                                                    src={item.variant.images}
                                                                    alt={item.product_id?.name || 'Product'}
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            ) : (
                                                                <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400">
                                                                    <FiPackage size={16} />
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-[var(--text)] truncate">
                                                                {item.product_id?.name || 'Product'}
                                                            </p>
                                                            <p className="text-xs text-[var(--muted)]">
                                                                Qty: {item.quantity} × ₹{item.price}
                                                            </p>
                                                        </div>
                                                    </div>
                                                ))}
                                                {order.products?.length > 2 && (
                                                    <p className="text-xs text-[var(--muted)] pl-12">
                                                        +{order.products.length - 2} more items
                                                    </p>
                                                )}
                                            </div>

                                            {/* Order Footer */}
                                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pt-2 border-t border-[var(--line)]">
                                                <div className="text-xs text-[var(--muted)] flex items-center gap-4">
                                                    <span className="flex items-center gap-1">
                                                        <FiCalendar size={12} />
                                                        {new Date(order.createdAt).toLocaleDateString('en-US', {
                                                            year: 'numeric',
                                                            month: 'short',
                                                            day: 'numeric'
                                                        })}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <FiPackage size={12} />
                                                        {order.products?.length || 0} items
                                                    </span>
                                                </div>
                                                <button
                                                    onClick={() => router.push(`/orders/${order._id}`)}
                                                    className="flex items-center gap-1 text-sm text-[var(--primary)] hover:underline"
                                                >
                                                    <FiEye size={14} />
                                                    View Details
                                                </button>
                                            </div>
                                        </div>
                                    ))}

                                    {/* Pagination */}
                                    {userOrders?.totalPages > 1 && (
                                        <div className="flex items-center justify-between gap-4 pt-4 border-t border-[var(--line)]">
                                            <button
                                                onClick={() => setOrderPage(p => Math.max(1, p - 1))}
                                                disabled={orderPage === 1}
                                                className="px-4 py-2 bg-[var(--bg)] text-[var(--text)] rounded-lg font-medium hover:bg-[var(--secondary-bg)] transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                Previous
                                            </button>
                                            <span className="text-sm text-[var(--muted)]">
                                                Page {orderPage} of {userOrders.totalPages}
                                            </span>
                                            <button
                                                onClick={() => setOrderPage(p => Math.min(userOrders.totalPages, p + 1))}
                                                disabled={orderPage === userOrders.totalPages}
                                                className="px-4 py-2 bg-[var(--bg)] text-[var(--text)] rounded-lg font-medium hover:bg-[var(--secondary-bg)] transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                Next
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="text-center py-12 px-4 bg-[var(--bg)] rounded-xl border-2 border-dashed border-[var(--line)]">
                                    <FiShoppingBag className="mx-auto text-[var(--muted)] text-5xl mb-4" />
                                    <p className="text-[var(--text)] font-medium text-lg">No orders yet</p>
                                    <p className="text-[var(--muted)] text-sm mt-1">
                                        Start shopping to see your orders here
                                    </p>
                                    <button
                                        onClick={() => router.push('/')}
                                        className="mt-4 px-6 py-2.5 bg-[var(--primary)] text-white rounded-xl font-medium hover:bg-[var(--primary-dark)] transition-all"
                                    >
                                        Start Shopping
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Addresses Section */}
                    {activeSection === 'addresses' && (
                        <div className="bg-[var(--surface)] rounded-xl shadow-sm p-6 md:p-8">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
                                <div>
                                    <h2 className="text-xl font-semibold text-[var(--text)]">Saved Addresses</h2>
                                    <p className="text-sm text-[var(--muted)]">
                                        {profile?.address?.length > 0
                                            ? `${profile.address.length} address${profile.address.length > 1 ? 'es' : ''} saved`
                                            : 'No addresses saved'}
                                    </p>
                                </div>
                            </div>

                            {profile?.address && profile.address.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {profile.address.map((address, index) => (
                                        <div
                                            key={address._id || index}
                                            className={`bg-[var(--bg)] rounded-xl p-5 border-2 transition-all ${address.isDefault
                                                    ? 'border-[var(--primary)]'
                                                    : 'border-[var(--line)] hover:border-[var(--primary)]'
                                                }`}
                                        >
                                            <div className="flex justify-between items-start mb-3 pb-3 border-b border-[var(--line)]">
                                                <div className="flex items-center gap-2">
                                                    {getAddressIcon(address.addressType)}
                                                    <span className="font-semibold text-sm text-[var(--text)] capitalize">
                                                        {address.addressType} Address
                                                    </span>
                                                    {address.isDefault && (
                                                        <span className="text-xs bg-[var(--primary)] text-white px-2 py-0.5 rounded-full font-medium">
                                                            Default
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="text-sm text-[var(--text)] space-y-1 leading-relaxed">
                                                {address.recipientName && (
                                                    <p className="font-medium">{address.recipientName}</p>
                                                )}
                                                <p className="font-medium">{address.doorNo}</p>
                                                <p>{address.addressLine1}</p>
                                                {address.addressLine2 && <p>{address.addressLine2}</p>}
                                                <p>
                                                    {address.city}, {address.state} - {address.pincode}
                                                </p>
                                                {address.country && <p>{address.country}</p>}
                                                {address.landmark && (
                                                    <p className="text-xs text-[var(--muted)] mt-1">Landmark: {address.landmark}</p>
                                                )}
                                                {address.recipientPhone && (
                                                    <p className="text-xs text-[var(--muted)]">Phone: {address.recipientPhone}</p>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-12 px-4 bg-[var(--bg)] rounded-xl border-2 border-dashed border-[var(--line)]">
                                    <FiMapPin className="mx-auto text-[var(--muted)] text-5xl mb-4" />
                                    <p className="text-[var(--text)] font-medium text-lg">No addresses saved</p>
                                    <p className="text-[var(--muted)] text-sm mt-1">
                                        Add your first address for faster checkout
                                    </p>
                                    <button
                                        onClick={() => router.push('/profile')}
                                        className="mt-4 px-6 py-2.5 bg-[var(--primary)] text-white rounded-xl font-medium hover:bg-[var(--primary-dark)] transition-all"
                                    >
                                        Add Address
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Delete Account Modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-[var(--surface)] rounded-2xl max-w-md w-full p-6 shadow-2xl">
                        <div className="flex items-start gap-4 mb-4">
                            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                                <FiTrash2 className="text-red-600 text-xl" />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-[var(--text)]">Delete Account</h3>
                                <p className="text-sm text-[var(--muted)] mt-1">
                                    This action is permanent and cannot be undone. All your data will be deleted.
                                </p>
                            </div>
                        </div>

                        <div className="mb-4">
                            <label className="block text-sm font-medium text-[var(--text)] mb-1.5">
                                Type <span className="font-bold text-red-600">{profile?.email}</span> to confirm
                            </label>
                            <input
                                type="text"
                                value={deleteConfirm}
                                onChange={(e) => setDeleteConfirm(e.target.value)}
                                placeholder="Enter your email to confirm"
                                className="w-full px-4 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/10 transition-all"
                            />
                            {deleteError && (
                                <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                                    <FiAlertCircle size={14} /> {deleteError}
                                </p>
                            )}
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => {
                                    setShowDeleteModal(false);
                                    setDeleteConfirm('');
                                    setDeleteError('');
                                }}
                                className="flex-1 px-4 py-2.5 bg-[var(--bg)] text-[var(--text)] rounded-xl font-medium hover:bg-[var(--secondary-bg)] transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDeleteAccount}
                                disabled={isDeleting || deleteConfirm !== profile?.email}
                                className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isDeleting ? 'Deleting...' : 'Delete Account'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}