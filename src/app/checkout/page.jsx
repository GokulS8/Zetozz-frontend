"use client";

import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import {
    FiMapPin,
    FiCreditCard,
    FiTruck,
    FiCheck,
    FiPlus,
    FiEdit2,
    FiHome,
    FiBriefcase,
    FiArrowLeft,
    FiLock,
    FiShoppingBag,
    FiTag,
    FiX,
    FiAlertCircle,
    FiPackage,
    FiDollarSign,
    FiClock,
    FiShield,
    FiChevronDown,
    FiChevronUp,
    FiLoader,
    FiSmartphone
} from "react-icons/fi";
import { getProfile, addAddress, updateAddress, deleteAddress } from "../../store/thunks/profileThunk";
import { fetchCart, clearCart } from "../../store/thunks/cartThunk";
import { createOrder, verifyRazorpayPayment } from "../../store/thunks/orderThunk";
import { resetOrderState } from "../../store/slices/orderSlice";

const RAZORPAY_KEY_ID = "rzp_test_TBkBSpdV5GyVPo";

export default function CheckoutPage() {
    const dispatch = useDispatch();
    const router = useRouter();

    const { profile, loading: profileLoading } = useSelector((state) => state.user);
    const { items, totalAmount, totalQuantity, loading: cartLoading } = useSelector((state) => state.cart);
    const { loading: orderLoading, error: orderError, success: orderSuccess, currentOrder } = useSelector((state) => state.orders);

    const [selectedAddress, setSelectedAddress] = useState(null);
    const [showAddressList, setShowAddressList] = useState(false);
    const [showAddAddress, setShowAddAddress] = useState(false);
    const [isEditingAddress, setIsEditingAddress] = useState(false);
    const [editingAddressId, setEditingAddressId] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState('cod');
    const [couponCode, setCouponCode] = useState('');
    const [couponApplied, setCouponApplied] = useState(false);
    const [discount, setDiscount] = useState(0);
    const [addressError, setAddressError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [razorpayLoaded, setRazorpayLoaded] = useState(false);
    const [razorpayLoading, setRazorpayLoading] = useState(true);
    const [paymentProcessing, setPaymentProcessing] = useState(false);

    const [addressData, setAddressData] = useState({
        doorNo: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        pincode: '',
        country: 'India',
        addressType: 'home',
        isDefault: false,
        landmark: '',
        recipientName: '',
        recipientPhone: ''
    });

    // Load Razorpay script on mount - FIXED
    useEffect(() => {
        const loadRazorpayScript = async () => {
            try {
                // Check if already loaded
                if (window.Razorpay) {
                    console.log('Razorpay already loaded');
                    setRazorpayLoaded(true);
                    setRazorpayLoading(false);
                    return;
                }

                // Wait for existing scripts
                const existingScript = document.querySelector('script[src*="checkout.razorpay.com"]');
                if (existingScript) {
                    console.log('Razorpay script already in DOM, waiting...');
                    // Wait for it to load
                    const checkLoaded = setInterval(() => {
                        if (window.Razorpay) {
                            console.log('Razorpay loaded from existing script');
                            setRazorpayLoaded(true);
                            setRazorpayLoading(false);
                            clearInterval(checkLoaded);
                        }
                    }, 100);
                    // Timeout after 10 seconds
                    setTimeout(() => {
                        clearInterval(checkLoaded);
                        if (!window.Razorpay) {
                            console.error('Razorpay script load timeout');
                            setRazorpayLoaded(false);
                            setRazorpayLoading(false);
                        }
                    }, 10000);
                    return;
                }

                console.log('Loading Razorpay script...');
                const script = document.createElement('script');
                script.src = 'https://checkout.razorpay.com/v1/checkout.js';
                script.async = true;
                script.id = 'razorpay-checkout-script';

                script.onload = () => {
                    console.log('Razorpay script loaded successfully');
                    // Wait a moment for Razorpay to initialize
                    setTimeout(() => {
                        if (window.Razorpay) {
                            setRazorpayLoaded(true);
                        } else {
                            console.error('Razorpay not available after script load');
                            setRazorpayLoaded(false);
                        }
                        setRazorpayLoading(false);
                    }, 500);
                };

                script.onerror = () => {
                    console.error('Failed to load Razorpay script');
                    setRazorpayLoaded(false);
                    setRazorpayLoading(false);
                };

                document.body.appendChild(script);
            } catch (error) {
                console.error('Error loading Razorpay:', error);
                setRazorpayLoaded(false);
                setRazorpayLoading(false);
            }
        };

        loadRazorpayScript();
    }, []);

    // Load data on mount
    useEffect(() => {
        if (!profile) {
            dispatch(getProfile());
        }
        if (!items || items.length === 0) {
            dispatch(fetchCart());
        }
        dispatch(resetOrderState());
    }, [dispatch]);

    // Set default address when profile loads
    useEffect(() => {
        if (profile?.address && profile.address.length > 0) {
            const defaultAddress = profile.address.find(addr => addr.isDefault) || profile.address[0];
            setSelectedAddress(defaultAddress);
        }
    }, [profile]);

    // Handle order success - FIXED
    useEffect(() => {
        if (orderSuccess && currentOrder) {
            console.log('Order success detected:', currentOrder);

            // For COD orders or already completed payments, redirect
            if (currentOrder.paymentMethod !== 'razorpay' || currentOrder.paymentStatus === 'completed') {
                dispatch(clearCart());
                setTimeout(() => {
                    router.push(`/orders/${currentOrder._id}`);
                }, 2000);
            }
        }
    }, [orderSuccess, currentOrder, dispatch, router]);

    // Calculate totals
    const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal > 500 ? 0 : 99;
    const tax = Math.round(subtotal * 0.12);
    const totalDiscount = couponApplied ? discount : 0;
    const total = subtotal + shipping + tax - totalDiscount;
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

    const handleAddressSelect = (address) => {
        setSelectedAddress(address);
        setShowAddressList(false);
        setIsEditingAddress(false);
        setShowAddAddress(false);
        setAddressError('');
    };

    const handleAddressSubmit = async (e) => {
        e.preventDefault();

        if (!addressData.recipientName || !addressData.doorNo || !addressData.addressLine1 ||
            !addressData.city || !addressData.state || !addressData.pincode) {
            setAddressError('Please fill in all required fields');
            return;
        }

        try {
            setIsSubmitting(true);
            setAddressError('');

            let result;
            if (isEditingAddress && editingAddressId) {
                result = await dispatch(updateAddress({
                    addressId: editingAddressId,
                    addressData: addressData
                })).unwrap();
            } else {
                result = await dispatch(addAddress(addressData)).unwrap();
            }

            await dispatch(getProfile()).unwrap();
            setSelectedAddress(isEditingAddress ? addressData : result.address);
            setShowAddAddress(false);
            setIsEditingAddress(false);
            setEditingAddressId(null);
            setAddressError('');
            resetAddressForm();

        } catch (error) {
            setAddressError(error.message || 'Failed to save address. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const resetAddressForm = () => {
        setAddressData({
            doorNo: '',
            addressLine1: '',
            addressLine2: '',
            city: '',
            state: '',
            pincode: '',
            country: 'India',
            addressType: 'home',
            isDefault: false,
            landmark: '',
            recipientName: '',
            recipientPhone: ''
        });
    };

    const handleEditAddress = (address) => {
        setAddressData(address);
        setIsEditingAddress(true);
        setEditingAddressId(address._id);
        setShowAddAddress(true);
        setShowAddressList(false);
    };

    const handleApplyCoupon = async () => {
        if (!couponCode) return;

        try {
            if (couponCode.toUpperCase() === 'SAVE10') {
                setDiscount(Math.round(subtotal * 0.1));
                setCouponApplied(true);
                setAddressError('');
            } else {
                setAddressError('Invalid coupon code');
                setTimeout(() => setAddressError(''), 3000);
            }
        } catch (error) {
            setAddressError('Failed to apply coupon');
            setTimeout(() => setAddressError(''), 3000);
        }
    };

    const handleRemoveCoupon = () => {
        setCouponApplied(false);
        setCouponCode('');
        setDiscount(0);
    };

    // Initialize Razorpay payment - FIXED
    const initializeRazorpay = (orderData) => {
        console.log('=== INITIALIZING RAZORPAY ===');
        console.log('Order data:', orderData);

        if (!window.Razorpay) {
            console.error('Razorpay not loaded');
            setAddressError('Payment system not loaded. Please refresh and try again.');
            setIsSubmitting(false);
            setPaymentProcessing(false);
            return;
        }

        const options = {
            key: orderData.keyId || RAZORPAY_KEY_ID,
            amount: orderData.amount,
            currency: orderData.currency || 'INR',
            name: 'Zetozz',
            description: `Order #${orderData.orderId?.slice(-8) || 'New'}`,
            // REMOVE the image or use a data URI/base64 image to avoid CORS
            // image: '/logo.png',  // <-- REMOVE THIS LINE - causes CORS error
            order_id: orderData.razorpayOrderId,
            prefill: {
                name: profile?.name || '',
                email: profile?.email || '',
                contact: profile?.Phone || '',
            },
            notes: {
                address: selectedAddress ?
                    `${selectedAddress.doorNo}, ${selectedAddress.addressLine1}, ${selectedAddress.city}` : '',
                orderId: orderData.orderId || ''
            },
            theme: {
                color: '#9F6538',
            },
            handler: function (response) {
                console.log('=== RAZORPAY HANDLER FIRED ===');
                console.log('Payment response:', response);
                // This is what triggers verifyRazorpayPayment -> your backend's /verify-payment
                handlePaymentSuccess(response, orderData);
            },
            modal: {
                ondismiss: function () {
                    console.log('Razorpay modal closed');
                    setIsSubmitting(false);
                    setPaymentProcessing(false);
                    setAddressError('Payment cancelled. Please try again.');
                }
            }
        };

        console.log('Razorpay options:', options);

        try {
            const razorpay = new window.Razorpay(options);

            razorpay.on('payment.failed', function (response) {
                console.error('Razorpay payment failed:', response);
                const errorMsg = response.error?.description || 'Payment failed. Please try again.';
                setAddressError(errorMsg);
                setIsSubmitting(false);
                setPaymentProcessing(false);
            });

            razorpay.open();
            console.log('Razorpay modal opened successfully');

        } catch (error) {
            console.error('Error opening Razorpay:', error);
            setAddressError('Failed to open payment window. Please try again.');
            setIsSubmitting(false);
            setPaymentProcessing(false);
        }
    };

    // Handle payment success - FIXED
    const handlePaymentSuccess = async (razorpayResponse, orderData) => {
        console.log('=== PAYMENT SUCCESS ===');
        console.log('Razorpay response:', razorpayResponse);
        console.log('Order data:', orderData);

        try {
            setPaymentProcessing(true);

            const verificationData = {
                razorpay_payment_id: razorpayResponse.razorpay_payment_id,
                razorpay_order_id: razorpayResponse.razorpay_order_id,
                razorpay_signature: razorpayResponse.razorpay_signature,
                orderId: orderData.orderId
            };

            console.log('Verification data:', verificationData);

            // Verify payment on backend
            const result = await dispatch(verifyRazorpayPayment(verificationData)).unwrap();
            console.log('Verification result:', result);

            if (result.success && result.order) {
                // Clear cart
                dispatch(clearCart());

                // Reset states
                setIsSubmitting(false);
                setPaymentProcessing(false);

                // Small delay before redirect
                setTimeout(() => {
                    router.push(`/orders/${result.order._id}`);
                }, 500);
            } else {
                throw new Error(result.message || 'Payment verification failed');
            }

        } catch (error) {
            console.error('Payment verification failed:', error);
            setAddressError('Payment verification failed. Please contact support.');
            setIsSubmitting(false);
            setPaymentProcessing(false);
        }
    };

    // Create order and initiate payment - FIXED
    const handlePlaceOrder = async () => {
        console.log('=== PLACE ORDER STARTED ===');
        console.log('Selected address:', selectedAddress);
        console.log('Payment method:', paymentMethod);
        console.log('Total:', total);

        if (!selectedAddress) {
            setAddressError('Please select a delivery address');
            return;
        }

        if (paymentMethod === 'razorpay' && !razorpayLoaded) {
            setAddressError('Payment system is loading. Please wait...');
            return;
        }

        try {
            setIsSubmitting(true);
            setAddressError('');

            const addressIndex = profile.address.findIndex(addr => addr._id === selectedAddress._id);
            console.log('Address index:', addressIndex);

            if (addressIndex === -1) {
                throw new Error('Selected address not found in your profile');
            }

            const orderPayload = {
                addressIndex: addressIndex,
                paymentMethod: paymentMethod,
                ...(couponApplied && couponCode && { couponCode }),
                ...(couponApplied && discount && { discount })
            };

            console.log('Order payload:', orderPayload);

            if (paymentMethod === 'cod') {
                const result = await dispatch(createOrder(orderPayload)).unwrap();
                console.log('COD order result:', result);
                return;
            }

            if (paymentMethod === 'razorpay') {
                console.log('Creating Razorpay order...');

                // Make sure we're sending the correct data
                const result = await dispatch(createOrder({
                    addressIndex: addressIndex,
                    paymentMethod: 'razorpay',
                    ...(couponApplied && couponCode && { couponCode }),
                    ...(couponApplied && discount && { discount })
                })).unwrap();

                console.log('Razorpay order response:', result);

                if (!result || !result.razorpayOrderId) {
                    throw new Error(result?.message || 'Failed to create payment order');
                }

                // Store the order ID for verification
                const orderId = result.order?._id || result.orderId;

                // Initialize Razorpay payment with the response
                initializeRazorpay({
                    ...result,
                    orderId: orderId
                });
            }

        } catch (error) {
            console.error('Order failed:', error);
            console.error('Error stack:', error.stack);

            let errorMessage = error.message || 'Failed to place order. Please try again.';

            if (errorMessage.includes('Razorpay')) {
                errorMessage = 'Payment service error: ' + errorMessage;
            }

            setAddressError(errorMessage);
            setIsSubmitting(false);
            setPaymentProcessing(false);
        }
    };

    const getAddressIcon = (type) => {
        switch (type) {
            case 'home': return <FiHome size={16} />;
            case 'work': return <FiBriefcase size={16} />;
            default: return <FiMapPin size={16} />;
        }
    };

    const allAddresses = profile?.address || [];

    if (profileLoading || cartLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
                <div className="w-12 h-12 border-4 border-[var(--secondary-bg)] border-t-[var(--primary)] rounded-full animate-spin"></div>
                <p className="text-[var(--muted)] font-medium">Loading checkout...</p>
            </div>
        );
    }

    if (!items || items.length === 0) {
        return (
            <div className="max-w-2xl mx-auto px-4 py-12 text-center">
                <div className="bg-[var(--surface)] rounded-2xl shadow-xl p-8">
                    <div className="w-20 h-20 bg-[var(--secondary-bg)] rounded-full flex items-center justify-center mx-auto mb-6">
                        <FiShoppingBag className="text-[var(--primary)] text-4xl" />
                    </div>
                    <h1 className="text-2xl font-bold text-[var(--text)] mb-2">Your cart is empty</h1>
                    <p className="text-[var(--muted)] mb-6">Looks like you haven't added any items to your cart yet</p>
                    <button
                        onClick={() => router.push('/')}
                        className="px-6 py-3 bg-[var(--primary)] text-white rounded-xl font-medium hover:bg-[var(--primary-dark)] transition-all"
                    >
                        Start Shopping
                    </button>
                </div>
            </div>
        );
    }

    // FIXED: Check both paymentStatus and orderSuccess for redirection
    if (orderSuccess && currentOrder &&
        (currentOrder.paymentMethod !== 'razorpay' || currentOrder.paymentStatus === 'completed')) {
        return (
            <div className="max-w-2xl mx-auto px-4 py-12">
                <div className="bg-[var(--surface)] rounded-2xl shadow-xl p-8 text-center">
                    <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
                        <FiCheck className="text-green-600 text-5xl" />
                    </div>
                    <h1 className="text-2xl font-bold text-[var(--text)] mb-2">Order Placed Successfully!</h1>
                    <p className="text-[var(--muted)] mb-2">Thank you for your order</p>
                    <div className="bg-[var(--bg)] rounded-xl p-4 mb-6 inline-block">
                        <p className="text-sm text-[var(--muted)]">Order Number</p>
                        <p className="font-mono font-medium text-[var(--text)]">{currentOrder._id?.slice(-8).toUpperCase()}</p>
                    </div>
                    <div className="flex gap-3 justify-center">
                        <button
                            onClick={() => router.push('/orders')}
                            className="px-6 py-3 bg-[var(--primary)] text-white rounded-xl font-medium hover:bg-[var(--primary-dark)] transition-all"
                        >
                            View Orders
                        </button>
                        <button
                            onClick={() => router.push('/')}
                            className="px-6 py-3 bg-[var(--bg)] text-[var(--text)] rounded-xl font-medium hover:bg-[var(--secondary-bg)] transition-all"
                        >
                            Continue Shopping
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const renderAddressForm = () => (
        <form onSubmit={handleAddressSubmit} className="space-y-4">
            <h3 className="font-semibold text-[var(--text)] text-lg">
                {isEditingAddress ? 'Edit Address' : 'Add New Address'}
            </h3>

            {addressError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-red-600 text-sm">
                    <FiAlertCircle size={16} />
                    <span>{addressError}</span>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-[var(--text)] mb-1.5">
                        Recipient Name *
                    </label>
                    <input
                        type="text"
                        value={addressData.recipientName}
                        onChange={(e) => setAddressData({ ...addressData, recipientName: e.target.value })}
                        className="w-full px-4 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 transition-all"
                        required
                        disabled={isSubmitting}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-[var(--text)] mb-1.5">
                        Recipient Phone *
                    </label>
                    <input
                        type="tel"
                        value={addressData.recipientPhone}
                        onChange={(e) => setAddressData({ ...addressData, recipientPhone: e.target.value })}
                        className="w-full px-4 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 transition-all"
                        required
                        disabled={isSubmitting}
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-[var(--text)] mb-1.5">
                    Door/Building No *
                </label>
                <input
                    type="text"
                    value={addressData.doorNo}
                    onChange={(e) => setAddressData({ ...addressData, doorNo: e.target.value })}
                    className="w-full px-4 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 transition-all"
                    required
                    disabled={isSubmitting}
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-[var(--text)] mb-1.5">
                    Address Line 1 *
                </label>
                <input
                    type="text"
                    value={addressData.addressLine1}
                    onChange={(e) => setAddressData({ ...addressData, addressLine1: e.target.value })}
                    className="w-full px-4 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 transition-all"
                    required
                    disabled={isSubmitting}
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-[var(--text)] mb-1.5">
                    Address Line 2
                </label>
                <input
                    type="text"
                    value={addressData.addressLine2}
                    onChange={(e) => setAddressData({ ...addressData, addressLine2: e.target.value })}
                    className="w-full px-4 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 transition-all"
                    disabled={isSubmitting}
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-[var(--text)] mb-1.5">
                        City *
                    </label>
                    <input
                        type="text"
                        value={addressData.city}
                        onChange={(e) => setAddressData({ ...addressData, city: e.target.value })}
                        className="w-full px-4 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 transition-all"
                        required
                        disabled={isSubmitting}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-[var(--text)] mb-1.5">
                        State *
                    </label>
                    <input
                        type="text"
                        value={addressData.state}
                        onChange={(e) => setAddressData({ ...addressData, state: e.target.value })}
                        className="w-full px-4 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 transition-all"
                        required
                        disabled={isSubmitting}
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-[var(--text)] mb-1.5">
                        Pincode *
                    </label>
                    <input
                        type="text"
                        value={addressData.pincode}
                        onChange={(e) => setAddressData({ ...addressData, pincode: e.target.value })}
                        className="w-full px-4 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 transition-all"
                        required
                        disabled={isSubmitting}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-[var(--text)] mb-1.5">
                        Landmark
                    </label>
                    <input
                        type="text"
                        value={addressData.landmark}
                        onChange={(e) => setAddressData({ ...addressData, landmark: e.target.value })}
                        className="w-full px-4 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 transition-all"
                        disabled={isSubmitting}
                    />
                </div>
            </div>

            <div className="flex items-center gap-4">
                <div className="flex-1">
                    <label className="block text-sm font-medium text-[var(--text)] mb-1.5">
                        Address Type
                    </label>
                    <select
                        value={addressData.addressType}
                        onChange={(e) => setAddressData({ ...addressData, addressType: e.target.value })}
                        className="w-full px-4 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 transition-all"
                        disabled={isSubmitting}
                    >
                        <option value="home">Home</option>
                        <option value="work">Work</option>
                        <option value="other">Other</option>
                    </select>
                </div>
                <div className="flex items-end pb-1">
                    <label className="flex items-center gap-2 text-sm text-[var(--text)] cursor-pointer">
                        <input
                            type="checkbox"
                            checked={addressData.isDefault}
                            onChange={(e) => setAddressData({ ...addressData, isDefault: e.target.checked })}
                            className="w-4 h-4 accent-[var(--primary)]"
                            disabled={isSubmitting}
                        />
                        Set as Default
                    </label>
                </div>
            </div>

            <div className="flex gap-3 pt-2">
                <button
                    type="button"
                    onClick={() => {
                        setShowAddAddress(false);
                        setIsEditingAddress(false);
                        setEditingAddressId(null);
                        setAddressError('');
                        resetAddressForm();
                    }}
                    className="px-4 py-2.5 bg-[var(--bg)] text-[var(--text)] rounded-xl font-medium hover:bg-[var(--secondary-bg)] transition-all"
                    disabled={isSubmitting}
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 px-4 py-2.5 bg-[var(--primary)] text-white rounded-xl font-medium hover:bg-[var(--primary-dark)] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                    {isSubmitting ? (
                        <>
                            <FiLoader className="animate-spin" size={18} />
                            Saving...
                        </>
                    ) : (
                        isEditingAddress ? 'Update Address' : 'Save Address'
                    )}
                </button>
            </div>
        </form>
    );

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => router.back()}
                        className="p-2 hover:bg-[var(--bg)] rounded-xl transition-all"
                        disabled={isSubmitting || orderLoading || paymentProcessing}
                    >
                        <FiArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-[var(--text)]">Checkout</h1>
                        <p className="text-sm text-[var(--muted)]">Complete your order</p>
                    </div>
                </div>
                <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
                    <span className="flex items-center gap-1">
                        <FiPackage size={16} />
                        {itemCount} items
                    </span>
                    <span className="w-px h-4 bg-[var(--line)]"></span>
                    <span className="flex items-center gap-1">
                        <FiDollarSign size={16} />
                        ₹{total.toLocaleString()}
                    </span>
                </div>
            </div>

            {/* Order Error */}
            {orderError && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-600">
                    <FiAlertCircle size={20} />
                    <span className="flex-1">{orderError}</span>
                    <button
                        onClick={() => dispatch(resetOrderState())}
                        className="text-red-600 hover:text-red-800"
                    >
                        <FiX size={18} />
                    </button>
                </div>
            )}

            {addressError && !showAddAddress && !isEditingAddress && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-red-600 text-sm">
                    <FiAlertCircle size={16} />
                    <span>{addressError}</span>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Step 1: Delivery Address */}
                    <div className="bg-[var(--surface)] rounded-2xl shadow-sm border border-[var(--line)] overflow-hidden">
                        <div className="p-6 border-b border-[var(--line)] bg-[var(--bg)]">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-[var(--primary)] text-white flex items-center justify-center text-sm font-bold">
                                    1
                                </div>
                                <h2 className="text-lg font-semibold text-[var(--text)]">Delivery Address</h2>
                                {selectedAddress && (
                                    <span className="ml-auto text-sm text-green-600 flex items-center gap-1 bg-green-50 px-3 py-1 rounded-full">
                                        <FiCheck size={14} /> Selected
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="p-6">
                            {showAddAddress || isEditingAddress ? (
                                renderAddressForm()
                            ) : (
                                <div>
                                    {selectedAddress && (
                                        <div className="bg-[var(--bg)] rounded-xl p-4 border-2 border-[var(--primary)]/20 mb-4">
                                            <div className="flex justify-between items-start">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        {getAddressIcon(selectedAddress.addressType)}
                                                        <span className="font-medium text-[var(--text)] capitalize">
                                                            {selectedAddress.addressType} Address
                                                        </span>
                                                        {selectedAddress.isDefault && (
                                                            <span className="text-xs bg-[var(--primary)] text-white px-2 py-0.5 rounded-full">
                                                                Default
                                                            </span>
                                                        )}
                                                    </div>
                                                    {selectedAddress.recipientName && (
                                                        <p className="font-medium text-[var(--text)]">{selectedAddress.recipientName}</p>
                                                    )}
                                                    <p className="text-[var(--text)]">{selectedAddress.doorNo}</p>
                                                    <p className="text-[var(--text)]">{selectedAddress.addressLine1}</p>
                                                    {selectedAddress.addressLine2 && (
                                                        <p className="text-[var(--text)]">{selectedAddress.addressLine2}</p>
                                                    )}
                                                    <p className="text-[var(--text)]">
                                                        {selectedAddress.city}, {selectedAddress.state} - {selectedAddress.pincode}
                                                    </p>
                                                    {selectedAddress.recipientPhone && (
                                                        <p className="text-sm text-[var(--muted)]">📱 {selectedAddress.recipientPhone}</p>
                                                    )}
                                                </div>
                                                <button
                                                    onClick={() => handleEditAddress(selectedAddress)}
                                                    className="p-2 text-[var(--muted)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 rounded-lg transition-all ml-4"
                                                    disabled={isSubmitting}
                                                >
                                                    <FiEdit2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {allAddresses.length > 0 && (
                                        <button
                                            onClick={() => setShowAddressList(!showAddressList)}
                                            className="w-full flex items-center justify-between p-3 bg-[var(--bg)] rounded-xl hover:bg-[var(--secondary-bg)] transition-all"
                                            disabled={isSubmitting}
                                        >
                                            <span className="text-sm font-medium text-[var(--text)]">
                                                {showAddressList ? 'Hide' : 'Show'} all addresses ({allAddresses.length})
                                            </span>
                                            {showAddressList ? <FiChevronUp size={18} /> : <FiChevronDown size={18} />}
                                        </button>
                                    )}

                                    {showAddressList && allAddresses.length > 0 && (
                                        <div className="mt-3 space-y-3 max-h-60 overflow-y-auto">
                                            {allAddresses.map((address) => (
                                                <div
                                                    key={address._id}
                                                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedAddress?._id === address._id
                                                        ? 'border-[var(--primary)] bg-[var(--primary)]/5'
                                                        : 'border-[var(--line)] hover:border-[var(--primary)] bg-[var(--bg)]'
                                                        }`}
                                                    onClick={() => handleAddressSelect(address)}
                                                >
                                                    <div className="flex items-start gap-3">
                                                        <div className="mt-0.5">
                                                            {selectedAddress?._id === address._id ? (
                                                                <div className="w-5 h-5 rounded-full bg-[var(--primary)] flex items-center justify-center">
                                                                    <FiCheck className="text-white" size={12} />
                                                                </div>
                                                            ) : (
                                                                <div className="w-5 h-5 rounded-full border-2 border-[var(--line)]"></div>
                                                            )}
                                                        </div>
                                                        <div className="flex-1">
                                                            <div className="flex items-center gap-2">
                                                                {getAddressIcon(address.addressType)}
                                                                <span className="font-medium text-sm text-[var(--text)] capitalize">
                                                                    {address.addressType} Address
                                                                </span>
                                                                {address.isDefault && (
                                                                    <span className="text-xs bg-[var(--primary)] text-white px-2 py-0.5 rounded-full">
                                                                        Default
                                                                    </span>
                                                                )}
                                                            </div>
                                                            {address.recipientName && (
                                                                <p className="text-sm font-medium text-[var(--text)]">{address.recipientName}</p>
                                                            )}
                                                            <p className="text-sm text-[var(--text)]">{address.doorNo}</p>
                                                            <p className="text-sm text-[var(--text)]">{address.addressLine1}</p>
                                                            <p className="text-sm text-[var(--text)]">
                                                                {address.city}, {address.state} - {address.pincode}
                                                            </p>
                                                            {address.recipientPhone && (
                                                                <p className="text-xs text-[var(--muted)]">📱 {address.recipientPhone}</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    <button
                                        onClick={() => {
                                            setShowAddAddress(true);
                                            resetAddressForm();
                                        }}
                                        className="mt-3 text-sm text-[var(--primary)] hover:underline flex items-center gap-1"
                                        disabled={isSubmitting}
                                    >
                                        <FiPlus size={14} />
                                        Add new address
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Step 2: Payment Method */}
                    <div className="bg-[var(--surface)] rounded-2xl shadow-sm border border-[var(--line)] overflow-hidden">
                        <div className="p-6 border-b border-[var(--line)] bg-[var(--bg)]">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-[var(--primary)] text-white flex items-center justify-center text-sm font-bold">
                                    2
                                </div>
                                <h2 className="text-lg font-semibold text-[var(--text)]">Payment Method</h2>
                            </div>
                        </div>

                        <div className="p-6">
                            <div className="space-y-3">
                                <label className={`flex items-center gap-4 p-4 bg-[var(--bg)] rounded-xl cursor-pointer hover:bg-[var(--secondary-bg)] transition-all border-2 ${paymentMethod === 'cod' ? 'border-[var(--primary)] bg-[var(--primary)]/5' : 'border-transparent hover:border-[var(--primary)]'
                                    }`}>
                                    <input
                                        type="radio"
                                        name="payment"
                                        value="cod"
                                        checked={paymentMethod === 'cod'}
                                        onChange={(e) => setPaymentMethod(e.target.value)}
                                        className="w-4 h-4 accent-[var(--primary)]"
                                        disabled={isSubmitting || paymentProcessing}
                                    />
                                    <div className="flex-1">
                                        <p className="font-medium text-[var(--text)]">Cash on Delivery</p>
                                        <p className="text-sm text-[var(--muted)]">Pay when you receive your order</p>
                                    </div>
                                    <div className="w-10 h-10 bg-[var(--primary)]/10 rounded-full flex items-center justify-center">
                                        <FiTruck className="text-[var(--primary)] text-xl" />
                                    </div>
                                </label>

                                <label className={`flex items-center gap-4 p-4 bg-[var(--bg)] rounded-xl cursor-pointer hover:bg-[var(--secondary-bg)] transition-all border-2 ${paymentMethod === 'razorpay' ? 'border-[var(--primary)] bg-[var(--primary)]/5' : 'border-transparent hover:border-[var(--primary)]'
                                    }`}>
                                    <input
                                        type="radio"
                                        name="payment"
                                        value="razorpay"
                                        checked={paymentMethod === 'razorpay'}
                                        onChange={(e) => setPaymentMethod(e.target.value)}
                                        className="w-4 h-4 accent-[var(--primary)]"
                                        disabled={isSubmitting || paymentProcessing}
                                    />
                                    <div className="flex-1">
                                        <p className="font-medium text-[var(--text)]">Pay with Razorpay</p>
                                        <p className="text-sm text-[var(--muted)]">Credit/Debit Card, UPI, NetBanking, Wallet</p>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <div className="w-10 h-10 bg-[var(--primary)]/10 rounded-full flex items-center justify-center">
                                            <FiSmartphone className="text-[var(--primary)] text-xl" />
                                        </div>
                                        {razorpayLoading && (
                                            <div className="w-4 h-4 border-2 border-[var(--primary)] border-t-transparent rounded-full animate-spin"></div>
                                        )}
                                    </div>
                                </label>

                                {paymentMethod === 'razorpay' && (
                                    <div className="mt-3 p-4 bg-[var(--bg)] rounded-xl border border-[var(--line)]">
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                            <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                                                <FiShield className="text-[var(--primary)]" size={14} />
                                                Secure Payment
                                            </div>
                                            <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                                                <FiLock className="text-[var(--primary)]" size={14} />
                                                Encrypted
                                            </div>
                                            <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                                                <FiCreditCard className="text-[var(--primary)]" size={14} />
                                                All Cards Accepted
                                            </div>
                                            <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
                                                <FiSmartphone className="text-[var(--primary)]" size={14} />
                                                UPI & Wallets
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column - Order Summary */}
                <div className="lg:col-span-1">
                    <div className="bg-[var(--surface)] rounded-2xl shadow-sm border border-[var(--line)] p-6 sticky top-4">
                        <h2 className="text-lg font-semibold text-[var(--text)] mb-4 flex items-center gap-2">
                            <FiShoppingBag size={18} />
                            Order Summary
                            <span className="ml-auto text-sm font-normal text-[var(--muted)]">
                                {itemCount} items
                            </span>
                        </h2>

                        <div className="space-y-3 mb-4 max-h-64 overflow-y-auto pr-2">
                            {items.map((item, index) => (
                                <div key={item._id || index} className="flex gap-3 p-3 bg-[var(--bg)] rounded-xl">
                                    <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-gray-200">
                                        {item.variant?.images && (
                                            <img
                                                src={item.variant.images}
                                                alt={item.product?.name || 'Product'}
                                                className="w-full h-full object-cover"
                                            />
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-[var(--text)] truncate">
                                            {item.product?.name || 'Product'}
                                        </p>
                                        <p className="text-xs text-[var(--muted)]">Qty: {item.quantity}</p>
                                        <p className="text-sm font-semibold text-[var(--text)]">
                                            ₹{(item.price * item.quantity).toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Coupon */}
                        <div className="mb-4">
                            {couponApplied ? (
                                <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-xl">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                                            <FiTag className="text-green-600" size={14} />
                                        </div>
                                        <span className="text-sm font-medium text-green-700">Coupon Applied!</span>
                                    </div>
                                    <button
                                        onClick={handleRemoveCoupon}
                                        className="text-green-600 hover:text-red-600 transition-all p-1"
                                        disabled={isSubmitting || paymentProcessing}
                                    >
                                        <FiX size={16} />
                                    </button>
                                </div>
                            ) : (
                                <div className="flex gap-2">
                                    <div className="relative flex-1">
                                        <FiTag className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={16} />
                                        <input
                                            type="text"
                                            placeholder="Enter coupon code"
                                            value={couponCode}
                                            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                                            className="w-full pl-10 pr-3 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 transition-all"
                                            disabled={isSubmitting || paymentProcessing}
                                        />
                                    </div>
                                    <button
                                        onClick={handleApplyCoupon}
                                        disabled={!couponCode || isSubmitting || paymentProcessing}
                                        className="px-4 py-2.5 bg-[var(--primary)] text-white rounded-xl font-medium hover:bg-[var(--primary-dark)] transition-all text-sm whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Apply
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Totals */}
                        <div className="space-y-2 pt-4 border-t border-[var(--line)]">
                            <div className="flex justify-between text-sm">
                                <span className="text-[var(--muted)]">Subtotal</span>
                                <span className="text-[var(--text)]">₹{subtotal.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-[var(--muted)]">Shipping</span>
                                <span className="text-[var(--text)] font-medium">
                                    {shipping === 0 ? 'Free' : `₹${shipping}`}
                                </span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-[var(--muted)]">Tax (12%)</span>
                                <span className="text-[var(--text)]">₹{tax.toLocaleString()}</span>
                            </div>
                            {totalDiscount > 0 && (
                                <div className="flex justify-between text-sm text-green-600">
                                    <span>Discount</span>
                                    <span>-₹{totalDiscount.toLocaleString()}</span>
                                </div>
                            )}
                            <div className="flex justify-between text-lg font-bold pt-3 border-t border-[var(--line)]">
                                <span>Total</span>
                                <span className="text-[var(--primary)]">₹{total.toLocaleString()}</span>
                            </div>
                        </div>

                        {/* Place Order Button */}
                        <button
                            onClick={handlePlaceOrder}
                            disabled={isSubmitting || orderLoading || paymentProcessing || !selectedAddress || (paymentMethod === 'razorpay' && (!razorpayLoaded || razorpayLoading))}
                            className="w-full mt-4 py-3.5 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-dark)] text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-[var(--primary)]/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {isSubmitting || orderLoading || paymentProcessing ? (
                                <>
                                    <FiLoader className="animate-spin" size={20} />
                                    {paymentProcessing ? 'Processing Payment...' : orderLoading ? 'Placing Order...' : 'Processing...'}
                                </>
                            ) : (
                                paymentMethod === 'razorpay' ? (
                                    `Pay with Razorpay • ₹${total.toLocaleString()}`
                                ) : (
                                    `Place Order • ₹${total.toLocaleString()}`
                                ))}
                        </button>

                        {(paymentMethod === 'razorpay' && (razorpayLoading || !razorpayLoaded)) && (
                            <p className="mt-2 text-xs text-center text-yellow-600">
                                {razorpayLoading ? 'Loading payment system...' : 'Payment system unavailable. Please try COD.'}
                            </p>
                        )}

                        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-[var(--muted)]">
                            <FiLock size={12} />
                            Secure checkout powered by Razorpay
                        </div>

                        <div className="mt-4 p-3 bg-[var(--bg)] rounded-xl flex items-center gap-3">
                            <div className="w-8 h-8 bg-[var(--secondary-bg)] rounded-full flex items-center justify-center">
                                <FiClock className="text-[var(--primary)]" size={14} />
                            </div>
                            <div>
                                <p className="text-xs font-medium text-[var(--text)]">Estimated Delivery</p>
                                <p className="text-xs text-[var(--muted)]">3-5 business days</p>
                            </div>
                        </div>

                        {paymentMethod === 'razorpay' && razorpayLoaded && (
                            <div className="mt-3 flex items-center justify-center gap-1 text-xs text-[var(--muted)]">
                                <span>Powered by</span>
                                <span className="font-semibold text-[#1A1A1A]">Razorpay</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}