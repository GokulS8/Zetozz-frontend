// components/EditProfileModal.jsx
"use client";

import { useState, useEffect, useRef } from "react";

export default function EditProfileModal({ profile, onClose, onSave, loading }) {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        Phone: "",
        bio: "",
        dateOfBirth: "",
        gender: "prefer-not-to-say"
    });
    const [profileImage, setProfileImage] = useState(null);
    const [imagePreview, setImagePreview] = useState("");
    const [imageFile, setImageFile] = useState(null);
    const fileInputRef = useRef(null);

    useEffect(() => {
        if (profile) {
            setFormData({
                name: profile.name || "",
                email: profile.email || "",
                Phone: profile.Phone || "",
                bio: profile.bio || "",
                dateOfBirth: profile.dateOfBirth ? profile.dateOfBirth.split('T')[0] : "",
                gender: profile.gender || "prefer-not-to-say"
            });
            setImagePreview(profile.profileImg || "/default-user.png");
        }
    }, [profile]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRemoveImage = () => {
        setImageFile(null);
        setImagePreview(profile.profileImg || "/default-user.png");
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        // Create FormData for multipart upload
        const formDataToSend = new FormData();
        
        // Append all text fields
        Object.keys(formData).forEach(key => {
            if (formData[key]) {
                formDataToSend.append(key, formData[key]);
            }
        });
        
        // Append image if changed
        if (imageFile) {
            formDataToSend.append("profileImg", imageFile);
        }
        
        // If image was removed, send a flag
        if (imagePreview === "/default-user.png" && profile.profileImg !== "/default-user.png") {
            formDataToSend.append("removeImage", "true");
        }
        
        onSave(formDataToSend);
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
                        Edit Profile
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
                    {/* Profile Image Section */}
                    <div className="flex flex-col items-center mb-6">
                        <div className="relative group">
                            <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-[var(--primary)] shadow-lg bg-[var(--bg)]">
                                <img
                                    src={imagePreview || "/default-user.png"}
                                    alt="Profile"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            
                            {/* Overlay with edit button */}
                            <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-all cursor-pointer">
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="text-white text-sm font-medium flex items-center gap-1"
                                >
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                                        <circle cx="12" cy="13" r="4" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                        
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            className="hidden"
                        />
                        
                        <div className="flex gap-2 mt-3">
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="text-xs bg-[var(--primary)] text-white px-3 py-1 rounded-full hover:bg-[var(--primary-dark)] transition-all"
                            >
                                Change Photo
                            </button>
                            {imagePreview !== "/default-user.png" && (
                                <button
                                    type="button"
                                    onClick={handleRemoveImage}
                                    className="text-xs bg-red-500 text-white px-3 py-1 rounded-full hover:bg-red-600 transition-all"
                                >
                                    Remove
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label htmlFor="name" className="block font-medium text-[var(--text)] text-sm mb-1.5">
                                Full Name *
                            </label>
                            <input
                                type="text"
                                id="name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 transition-all"
                                placeholder="Enter your full name"
                            />
                        </div>

                        <div>
                            <label htmlFor="email" className="block font-medium text-[var(--text)] text-sm mb-1.5">
                                Email Address *
                            </label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 transition-all"
                                placeholder="Enter your email"
                            />
                        </div>

                        <div>
                            <label htmlFor="Phone" className="block font-medium text-[var(--text)] text-sm mb-1.5">
                                Phone Number
                            </label>
                            <input
                                type="tel"
                                id="Phone"
                                name="Phone"
                                value={formData.Phone}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 transition-all"
                                placeholder="Enter your phone number"
                            />
                        </div>

                        <div>
                            <label htmlFor="bio" className="block font-medium text-[var(--text)] text-sm mb-1.5">
                                Bio
                            </label>
                            <textarea
                                id="bio"
                                name="bio"
                                value={formData.bio}
                                onChange={handleChange}
                                rows="3"
                                className="w-full px-4 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 transition-all resize-none"
                                placeholder="Tell us about yourself"
                            />
                        </div>

                        <div>
                            <label htmlFor="dateOfBirth" className="block font-medium text-[var(--text)] text-sm mb-1.5">
                                Date of Birth
                            </label>
                            <input
                                type="date"
                                id="dateOfBirth"
                                name="dateOfBirth"
                                value={formData.dateOfBirth}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 transition-all"
                            />
                        </div>

                        <div>
                            <label htmlFor="gender" className="block font-medium text-[var(--text)] text-sm mb-1.5">
                                Gender
                            </label>
                            <select
                                id="gender"
                                name="gender"
                                value={formData.gender}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/10 transition-all"
                            >
                                <option value="prefer-not-to-say">Prefer not to say</option>
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                                <option value="other">Other</option>
                            </select>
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
                            {loading ? "Saving..." : "Save Changes"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}