// components/EditAddressModal.jsx
"use client";

import { useState, useEffect } from "react";

export default function EditAddressModal({ address, onClose, onSave, loading }) {
    const [formData, setFormData] = useState({
        doorNo: "",
        addressLine1: "",
        addressLine2: "",
        city: "",
        state: "",
        pincode: "",
        country: "India",
        addressType: "home",
        isDefault: false,
        landmark: "",
        recipientName: "",
        recipientPhone: ""
    });

    useEffect(() => {
        if (address) {
            setFormData({
                doorNo: address.doorNo || "",
                addressLine1: address.addressLine1 || "",
                addressLine2: address.addressLine2 || "",
                city: address.city || "",
                state: address.state || "",
                pincode: address.pincode || "",
                country: address.country || "India",
                addressType: address.addressType || "home",
                isDefault: address.isDefault || false,
                landmark: address.landmark || "",
                recipientName: address.recipientName || "",
                recipientPhone: address.recipientPhone || ""
            });
        }
    }, [address]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div 
            className="fixed inset-0 bg-[var(--text)]/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={onClose}
        >
            <div 
                className="bg-[var(--surface)] rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-center p-5 border-b border-[var(--line)]">
                    <h2 className="text-xl font-semibold text-[var(--text)] font-cormorant">
                        Edit Address
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-1 text-[var(--muted)] hover:bg-[var(--bg)] rounded-lg transition-all"
                    >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M18 6L6 18" />
                            <path d="M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6">
                    <div className="space-y-4">
                        <div>
                            <label className="block font-medium text-[var(--text)] text-sm mb-1.5">
                                Recipient Name
                            </label>
                            <input
                                type="text"
                                name="recipientName"
                                value={formData.recipientName}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 transition-all"
                                placeholder="Full name of recipient"
                            />
                        </div>

                        <div>
                            <label className="block font-medium text-[var(--text)] text-sm mb-1.5">
                                Door/Building No *
                            </label>
                            <input
                                type="text"
                                name="doorNo"
                                value={formData.doorNo}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 transition-all"
                                placeholder="123, Building Name"
                            />
                        </div>

                        <div>
                            <label className="block font-medium text-[var(--text)] text-sm mb-1.5">
                                Address Line 1 *
                            </label>
                            <input
                                type="text"
                                name="addressLine1"
                                value={formData.addressLine1}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 transition-all"
                                placeholder="Street address"
                            />
                        </div>

                        <div>
                            <label className="block font-medium text-[var(--text)] text-sm mb-1.5">
                                Address Line 2
                            </label>
                            <input
                                type="text"
                                name="addressLine2"
                                value={formData.addressLine2}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 transition-all"
                                placeholder="Apartment, Suite, etc."
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block font-medium text-[var(--text)] text-sm mb-1.5">
                                    City *
                                </label>
                                <input
                                    type="text"
                                    name="city"
                                    value={formData.city}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 transition-all"
                                    placeholder="City"
                                />
                            </div>
                            <div>
                                <label className="block font-medium text-[var(--text)] text-sm mb-1.5">
                                    State *
                                </label>
                                <input
                                    type="text"
                                    name="state"
                                    value={formData.state}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 transition-all"
                                    placeholder="State"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block font-medium text-[var(--text)] text-sm mb-1.5">
                                    Pincode *
                                </label>
                                <input
                                    type="text"
                                    name="pincode"
                                    value={formData.pincode}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 transition-all"
                                    placeholder="123456"
                                />
                            </div>
                            <div>
                                <label className="block font-medium text-[var(--text)] text-sm mb-1.5">
                                    Country
                                </label>
                                <input
                                    type="text"
                                    name="country"
                                    value={formData.country}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 transition-all"
                                    placeholder="Country"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block font-medium text-[var(--text)] text-sm mb-1.5">
                                Landmark
                            </label>
                            <input
                                type="text"
                                name="landmark"
                                value={formData.landmark}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 transition-all"
                                placeholder="Near City Mall, Opposite Park"
                            />
                        </div>

                        <div>
                            <label className="block font-medium text-[var(--text)] text-sm mb-1.5">
                                Recipient Phone
                            </label>
                            <input
                                type="tel"
                                name="recipientPhone"
                                value={formData.recipientPhone}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 transition-all"
                                placeholder="9876543210"
                            />
                        </div>

                        <div className="flex gap-4">
                            <div className="flex-1">
                                <label className="block font-medium text-[var(--text)] text-sm mb-1.5">
                                    Address Type
                                </label>
                                <select
                                    name="addressType"
                                    value={formData.addressType}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 transition-all"
                                >
                                    <option value="home">🏠 Home</option>
                                    <option value="work">💼 Work</option>
                                    <option value="other">📍 Other</option>
                                </select>
                            </div>
                            <div className="flex items-end">
                                <label className="flex items-center gap-2 text-sm text-[var(--text)] cursor-pointer">
                                    <input
                                        type="checkbox"
                                        name="isDefault"
                                        checked={formData.isDefault}
                                        onChange={handleChange}
                                        className="w-4 h-4 accent-[var(--primary)]"
                                    />
                                    Set as Default
                                </label>
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-3 mt-6 pt-6 border-t border-[var(--line)]">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-2.5 bg-[var(--bg)] text-[var(--text)] rounded-xl font-medium hover:bg-[var(--secondary-bg)] transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 px-4 py-2.5 bg-[var(--primary)] text-white rounded-xl font-medium hover:bg-[var(--primary-dark)] transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {loading ? "Updating..." : "Update Address"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}