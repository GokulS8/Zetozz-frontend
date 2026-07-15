// redux/store.js

import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "./slices/cartSlice";
import userReducer from "./slices/profileSlice";
import orderReducer from "./slices/orderSlice"; // Import order slice

// ================= STORE CONFIGURATION =================

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    user: userReducer,
    orders: orderReducer, // Add orders reducer
  }
});


export default store;