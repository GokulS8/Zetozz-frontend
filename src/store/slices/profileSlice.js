import { createSlice } from "@reduxjs/toolkit";
import {
    getProfile,
    updateProfile,
    getAllUsers,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress
} from "../thunks/profileThunk";

const initialState = {
    profile: null,
    users: [],
    loading: false,
    error: null,
    addressLoading: false,
    addressError: null
};

const userSlice = createSlice({
    name: "user",
    initialState,
    reducers: {
        clearUserError(state) {
            state.error = null;
        },
        clearAddressError(state) {
            state.addressError = null;
        }
    },

    extraReducers: (builder) => {

        // Get Profile
        builder
            .addCase(getProfile.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getProfile.fulfilled, (state, action) => {
                state.loading = false;
                state.profile = action.payload;
            })
            .addCase(getProfile.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });

        // Update Profile
        builder
            .addCase(updateProfile.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateProfile.fulfilled, (state, action) => {
                state.loading = false;
                state.profile = action.payload;
            })
            .addCase(updateProfile.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });

        // Get All Users
        builder
            .addCase(getAllUsers.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(getAllUsers.fulfilled, (state, action) => {
                state.loading = false;
                state.users = action.payload;
            })
            .addCase(getAllUsers.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });

        // ============== ADDRESS REDUCERS ==============

        // Add Address
        builder
            .addCase(addAddress.pending, (state) => {
                state.addressLoading = true;
                state.addressError = null;
            })
            .addCase(addAddress.fulfilled, (state, action) => {
                state.addressLoading = false;
                state.profile = action.payload;
            })
            .addCase(addAddress.rejected, (state, action) => {
                state.addressLoading = false;
                state.addressError = action.payload;
            });

        // Update Address
        builder
            .addCase(updateAddress.pending, (state) => {
                state.addressLoading = true;
                state.addressError = null;
            })
            .addCase(updateAddress.fulfilled, (state, action) => {
                state.addressLoading = false;
                state.profile = action.payload;
            })
            .addCase(updateAddress.rejected, (state, action) => {
                state.addressLoading = false;
                state.addressError = action.payload;
            });

        // Delete Address
        builder
            .addCase(deleteAddress.pending, (state) => {
                state.addressLoading = true;
                state.addressError = null;
            })
            .addCase(deleteAddress.fulfilled, (state, action) => {
                state.addressLoading = false;
                state.profile = action.payload;
            })
            .addCase(deleteAddress.rejected, (state, action) => {
                state.addressLoading = false;
                state.addressError = action.payload;
            });

        // Set Default Address
        builder
            .addCase(setDefaultAddress.pending, (state) => {
                state.addressLoading = true;
                state.addressError = null;
            })
            .addCase(setDefaultAddress.fulfilled, (state, action) => {
                state.addressLoading = false;
                state.profile = action.payload;
            })
            .addCase(setDefaultAddress.rejected, (state, action) => {
                state.addressLoading = false;
                state.addressError = action.payload;
            });
    }
});

export const { clearUserError, clearAddressError } = userSlice.actions;

export default userSlice.reducer;