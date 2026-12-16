import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import dashboardReducer from './slices/dashboardSlice';
import commissionReducer from './slices/commissionSlice';
import paymentReducer from './slices/paymentSlice';
import orderReducer from './slices/orderSlice';
import networkReducer from './slices/networkSlice';
import userReducer from './slices/userSlice';
import walletReducer from './slices/walletSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    dashboard: dashboardReducer,
    commission: commissionReducer,
    payment: paymentReducer,
    order: orderReducer,
    network: networkReducer,
    user: userReducer,
    wallet: walletReducer,
  },
});

export default store;
