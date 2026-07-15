"use client";

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { 
    getProfile, 
    updateProfile,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress
} from "../../store/thunks/profileThunk";
import EditProfileModal from "./EditProfileModal";
import AddAddressModal from "./AddAddressModal";
import EditAddressModal from "./EditAddressModal";
import { 
    FiUser, 
    FiMail, 
    FiPhone, 
    FiCalendar, 
    FiMapPin,
    FiHome,
    FiBriefcase,
    FiStar,
    FiEdit2,
    FiTrash2,
    FiCheck,
    FiPlus
} from "react-icons/fi";

export default function ProfilePage() {
    const dispatch = useDispatch();
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isAddAddressOpen, setIsAddAddressOpen] = useState(false);
    const [isEditAddressOpen, setIsEditAddressOpen] = useState(false);
    const [selectedAddress, setSelectedAddress] = useState(null);
    const { profile, loading, error, addressLoading } = useSelector((state) => state.user);

    useEffect(() => {
        dispatch(getProfile());
    }, [dispatch]);

    const handleEditClick = () => setIsEditModalOpen(true);
    const handleCloseModal = () => setIsEditModalOpen(false);

    const handleAddAddressClick = () => setIsAddAddressOpen(true);
    const handleCloseAddAddress = () => setIsAddAddressOpen(false);

    const handleEditAddressClick = (address) => {
        setSelectedAddress(address);
        setIsEditAddressOpen(true);
    };
    const handleCloseEditAddress = () => {
        setIsEditAddressOpen(false);
        setSelectedAddress(null);
    };

    const handleSaveProfile = (updatedData) => {
        dispatch(updateProfile(updatedData));
        setIsEditModalOpen(false);
    };

    const handleAddAddress = (addressData) => {
        dispatch(addAddress(addressData));
        setIsAddAddressOpen(false);
    };

    const handleUpdateAddress = (addressData) => {
        dispatch(updateAddress({ 
            addressId: selectedAddress._id, 
            addressData 
        }));
        setIsEditAddressOpen(false);
        setSelectedAddress(null);
    };

    const handleDeleteAddress = (addressId) => {
        if (window.confirm("Are you sure you want to delete this address?")) {
            dispatch(deleteAddress(addressId));
        }
    };

    const handleSetDefaultAddress = (addressId) => {
        dispatch(setDefaultAddress(addressId));
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
                <div className="w-12 h-12 border-4 border-[var(--secondary-bg)] border-t-[var(--primary)] rounded-full animate-spin"></div>
                <p className="text-[var(--muted)] font-medium">Loading your profile...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-red-600 font-medium p-8 bg-[var(--surface)] rounded-xl shadow-sm">{error}</div>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-[var(--muted)] font-medium p-8 bg-[var(--surface)] rounded-xl shadow-sm">No profile found.</div>
            </div>
        );
    }

    const getAddressIcon = (type) => {
        switch(type) {
            case 'home': return <FiHome className="text-[var(--primary)]" size={14} />;
            case 'work': return <FiBriefcase className="text-[var(--primary)]" size={14} />;
            default: return <FiMapPin className="text-[var(--primary)]" size={14} />;
        }
    };

    return (
        <div className="max-w-6xl mx-auto px-4 py-8">
            <div className="bg-[var(--surface)] rounded-2xl shadow-xl overflow-hidden">
                {/* Hero Section */}
                <div className="relative bg-gradient-to-r from-[var(--primary)] via-[var(--primary-dark)] to-[var(--accent)]">
                    <div className="absolute inset-0 bg-black/10"></div>
                    <div className="relative px-6 md:px-10 py-8 md:py-10">
                        <div className="flex flex-col md:flex-row items-center gap-6 md:gap-8">
                            {/* Avatar */}
                            <div className="relative group flex-shrink-0">
                                <div className="w-24 h-24 md:w-32 md:h-32 rounded-full border-4 border-white/80 shadow-xl overflow-hidden bg-white/20 backdrop-blur-sm">
                                    <img
                                        src={profile.profileImg || "/default-user.png"}
                                        alt={profile.name}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                <button className="absolute bottom-0 right-0 bg-white text-[var(--primary)] p-1.5 rounded-full hover:bg-[var(--primary)] hover:text-white transition-all shadow-lg opacity-0 group-hover:opacity-100">
                                    <FiEdit2 size={14} />
                                </button>
                            </div>

                            {/* User Info */}
                            <div className="flex-1 text-center md:text-left text-white">
                                <div className="flex flex-col md:flex-row items-center gap-3">
                                    <h1 className="text-2xl md:text-3xl font-bold">
                                        {profile.name}
                                    </h1>
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wider bg-white/20 backdrop-blur-sm ${
                                        profile.role === 'admin' 
                                            ? 'text-white' 
                                            : 'text-white'
                                    }`}>
                                        {profile.role}
                                    </span>
                                    {profile.isActive ? (
                                        <span className="px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wider bg-green-500/30 backdrop-blur-sm text-white">
                                            <FiCheck className="inline mr-1" size={12} /> Active
                                        </span>
                                    ) : (
                                        <span className="px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wider bg-red-500/30 backdrop-blur-sm text-white">
                                            Inactive
                                        </span>
                                    )}
                                </div>
                                <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-2 text-sm text-white/80">
                                    <span className="flex items-center gap-1">
                                        <FiMail size={14} /> {profile.email}
                                    </span>
                                    {profile.Phone && (
                                        <span className="flex items-center gap-1">
                                            <FiPhone size={14} /> {profile.Phone}
                                        </span>
                                    )}
                                    <span className="flex items-center gap-1">
                                        <FiCalendar size={14} /> Joined {new Date(profile.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                                {profile.bio && (
                                    <p className="mt-2 text-sm text-white/70 italic">"{profile.bio}"</p>
                                )}
                            </div>

                            {/* Edit Button */}
                            <button
                                onClick={handleEditClick}
                                className="flex items-center gap-2 px-5 py-2.5 bg-white text-[var(--primary)] rounded-xl font-medium hover:bg-white/90 transition-all hover:shadow-lg whitespace-nowrap text-sm flex-shrink-0"
                            >
                                <FiEdit2 size={16} />
                                Edit Profile
                            </button>
                        </div>
                    </div>
                </div>

                {/* Profile Details */}
                <div className="px-6 md:px-10 py-8">
                    {/* Personal Information */}
                    <div className="mb-8">
                        <h3 className="text-lg font-semibold text-[var(--text)] mb-4 flex items-center gap-2">
                            <FiUser className="text-[var(--primary)]" size={18} />
                            Personal Information
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <div className="bg-[var(--bg)] p-4 rounded-xl">
                                <p className="text-xs text-[var(--muted)] uppercase tracking-wider font-medium">Full Name</p>
                                <p className="text-[var(--text)] font-medium mt-1">{profile.name}</p>
                            </div>
                            <div className="bg-[var(--bg)] p-4 rounded-xl">
                                <p className="text-xs text-[var(--muted)] uppercase tracking-wider font-medium">Email Address</p>
                                <p className="text-[var(--text)] font-medium mt-1">{profile.email}</p>
                            </div>
                            <div className="bg-[var(--bg)] p-4 rounded-xl">
                                <p className="text-xs text-[var(--muted)] uppercase tracking-wider font-medium">Phone Number</p>
                                <p className="text-[var(--text)] font-medium mt-1">
                                    {profile.Phone || "Not added"}
                                </p>
                            </div>
                            <div className="bg-[var(--bg)] p-4 rounded-xl">
                                <p className="text-xs text-[var(--muted)] uppercase tracking-wider font-medium">Bio</p>
                                <p className="text-[var(--text)] font-medium mt-1">
                                    {profile.bio || "No bio added"}
                                </p>
                            </div>
                            <div className="bg-[var(--bg)] p-4 rounded-xl">
                                <p className="text-xs text-[var(--muted)] uppercase tracking-wider font-medium">Date of Birth</p>
                                <p className="text-[var(--text)] font-medium mt-1">
                                    {profile.dateOfBirth ? new Date(profile.dateOfBirth).toLocaleDateString() : "Not set"}
                                </p>
                            </div>
                            <div className="bg-[var(--bg)] p-4 rounded-xl">
                                <p className="text-xs text-[var(--muted)] uppercase tracking-wider font-medium">Gender</p>
                                <p className="text-[var(--text)] font-medium mt-1 capitalize">
                                    {profile.gender?.replace('-', ' ') || "Not specified"}
                                </p>
                            </div>
                            <div className="bg-[var(--bg)] p-4 rounded-xl">
                                <p className="text-xs text-[var(--muted)] uppercase tracking-wider font-medium">Member Since</p>
                                <p className="text-[var(--text)] font-medium mt-1">
                                    {new Date(profile.createdAt).toLocaleDateString("en-US", {
                                        year: "numeric",
                                        month: "long",
                                        day: "numeric",
                                    })}
                                </p>
                            </div>
                            <div className="bg-[var(--bg)] p-4 rounded-xl">
                                <p className="text-xs text-[var(--muted)] uppercase tracking-wider font-medium">Last Updated</p>
                                <p className="text-[var(--text)] font-medium mt-1">
                                    {new Date(profile.updatedAt).toLocaleDateString("en-US", {
                                        year: "numeric",
                                        month: "long",
                                        day: "numeric",
                                    })}
                                </p>
                            </div>
                            {profile.cart_id && (
                                <div className="bg-[var(--bg)] p-4 rounded-xl">
                                    <p className="text-xs text-[var(--muted)] uppercase tracking-wider font-medium">Cart ID</p>
                                    <p className="text-[var(--text)] font-medium mt-1 text-xs font-mono">
                                        {profile.cart_id}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Addresses Section */}
                    <div>
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
                            <h3 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
                                <FiMapPin className="text-[var(--primary)]" size={18} />
                                Saved Addresses ({profile.address?.length || 0})
                            </h3>
                            <button 
                                onClick={handleAddAddressClick}
                                className="flex items-center gap-2 px-4 py-2 bg-[var(--primary)] text-white rounded-lg font-medium hover:bg-[var(--primary-dark)] transition-all text-sm"
                                disabled={addressLoading}
                            >
                                <FiPlus size={14} />
                                {addressLoading ? "Adding..." : "Add New Address"}
                            </button>
                        </div>

                        {profile.address && profile.address.length === 0 ? (
                            <div className="text-center py-12 px-4 bg-[var(--bg)] rounded-xl border-2 border-dashed border-[var(--line)]">
                                <FiMapPin className="mx-auto text-[var(--muted)] text-4xl mb-3" />
                                <p className="text-[var(--muted)] font-medium">No addresses added yet</p>
                                <p className="text-[var(--muted)] text-sm opacity-70 mt-1">
                                    Add your first address for faster checkout
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {profile.address.map((item, index) => (
                                    <div
                                        key={item._id || index}
                                        className={`bg-[var(--bg)] rounded-xl p-5 border-2 transition-all hover:shadow-md ${
                                            item.isDefault 
                                                ? 'border-[var(--primary)]' 
                                                : 'border-[var(--line)] hover:border-[var(--primary)]'
                                        }`}
                                    >
                                        <div className="flex justify-between items-start mb-3 pb-3 border-b border-[var(--line)]">
                                            <div className="flex items-center gap-2">
                                                {getAddressIcon(item.addressType)}
                                                <span className="font-semibold text-sm text-[var(--text)] capitalize">
                                                    {item.addressType} Address
                                                </span>
                                                {item.isDefault && (
                                                    <span className="text-xs bg-[var(--primary)] text-white px-2 py-0.5 rounded-full font-medium">
                                                        Default
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex gap-1">
                                                {!item.isDefault && (
                                                    <button 
                                                        onClick={() => handleSetDefaultAddress(item._id)}
                                                        className="p-1.5 text-[var(--muted)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 rounded transition-all"
                                                        title="Set as default"
                                                    >
                                                        <FiStar size={14} />
                                                    </button>
                                                )}
                                                <button 
                                                    onClick={() => handleEditAddressClick(item)}
                                                    className="p-1.5 text-[var(--muted)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 rounded transition-all"
                                                >
                                                    <FiEdit2 size={14} />
                                                </button>
                                                <button 
                                                    onClick={() => handleDeleteAddress(item._id)}
                                                    className="p-1.5 text-[var(--muted)] hover:text-red-600 hover:bg-red-50 rounded transition-all"
                                                >
                                                    <FiTrash2 size={14} />
                                                </button>
                                            </div>
                                        </div>
                                        <div className="text-sm text-[var(--text)] space-y-1 leading-relaxed">
                                            {item.recipientName && (
                                                <p className="font-medium">{item.recipientName}</p>
                                            )}
                                            <p className="font-medium">{item.doorNo}</p>
                                            <p>{item.addressLine1}</p>
                                            {item.addressLine2 && <p>{item.addressLine2}</p>}
                                            <p>
                                                {item.city}, {item.state} - {item.pincode}
                                            </p>
                                            {item.country && <p>{item.country}</p>}
                                            {item.landmark && (
                                                <p className="text-xs text-[var(--muted)] mt-1">Landmark: {item.landmark}</p>
                                            )}
                                            {item.recipientPhone && (
                                                <p className="text-xs text-[var(--muted)]">Phone: {item.recipientPhone}</p>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modals */}
            {isEditModalOpen && (
                <EditProfileModal
                    profile={profile}
                    onClose={handleCloseModal}
                    onSave={handleSaveProfile}
                />
            )}

            {isAddAddressOpen && (
                <AddAddressModal
                    onClose={handleCloseAddAddress}
                    onSave={handleAddAddress}
                    loading={addressLoading}
                />
            )}

            {isEditAddressOpen && selectedAddress && (
                <EditAddressModal
                    address={selectedAddress}
                    onClose={handleCloseEditAddress}
                    onSave={handleUpdateAddress}
                    loading={addressLoading}
                />
            )}
        </div>
    );
}