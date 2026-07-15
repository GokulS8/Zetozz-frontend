// store/thunks/profileThunk.js
import { createAsyncThunk } from "@reduxjs/toolkit";
import apiClient from "../../lib/apiClient";

// Get Logged-in User
export const getProfile = createAsyncThunk(
    "user/getProfile",
    async (_, { rejectWithValue, dispatch }) => {
        try {
            const response = await apiClient.get("/users/getsingleuser");
            return response.data.data;
        } catch (error) {
            if (
                error.response?.status === 401 ||
                error.response?.data?.message === "Token Expired"
            ) {
                setLogedin(false);
                localStorage.removeItem("zetozzusertoken");
            }
            return rejectWithValue(
                error.response?.data?.message || "Something went wrong"
            );
        }
    }
);

// Update Profile - Updated to handle FormData
export const updateProfile = createAsyncThunk(
    "user/updateProfile",
    async (formData, { rejectWithValue }) => {
        try {
            const response = await apiClient.put("/users/updateprofile", formData, {
                headers: {
                    "Content-Type": "multipart/form-data"
                }
            });
            return response.data.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Something went wrong"
            );
        }
    }
);

// Get All Users (Admin)
export const getAllUsers = createAsyncThunk(
    "user/getAllUsers",
    async (_, { rejectWithValue }) => {
        try {
            const response = await apiClient.get("/users/getalluser");
            return response.data.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Something went wrong"
            );
        }
    }
);

// Address Thunks (unchanged)
export const addAddress = createAsyncThunk(
    "user/addAddress",
    async (addressData, { rejectWithValue }) => {
        try {
            const response = await apiClient.post("/users/addaddress", { address: addressData });
            return response.data.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Failed to add address"
            );
        }
    }
);

export const updateAddress = createAsyncThunk(
    "user/updateAddress",
    async ({ addressId, addressData }, { rejectWithValue }) => {
        try {
            const response = await apiClient.put(`/users/updateaddress/${addressId}`, addressData);
            return response.data.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Failed to update address"
            );
        }
    }
);

export const deleteAddress = createAsyncThunk(
    "user/deleteAddress",
    async (addressId, { rejectWithValue }) => {
        try {
            const response = await apiClient.delete(`/users/deleteaddress/${addressId}`);
            return response.data.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Failed to delete address"
            );
        }
    }
);

export const setDefaultAddress = createAsyncThunk(
    "user/setDefaultAddress",
    async (addressId, { rejectWithValue }) => {
        try {
            const response = await apiClient.put(`/users/setdefaultaddress/${addressId}`);
            return response.data.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || "Failed to set default address"
            );
        }
    }
);