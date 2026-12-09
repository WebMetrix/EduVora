import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import dashboardReducer from './slices/dashboardSlice';
import commissionReducer from './slices/commissionSlice';
import paymentReducer from './slices/paymentSlice';
import orderReducer from './slices/orderSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    dashboard: dashboardReducer,
    commission: commissionReducer,
    payment: paymentReducer,
    order: orderReducer,
  },
});

export default store;
