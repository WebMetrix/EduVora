import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import dashboardReducer from './slices/dashboardSlice';
import commissionReducer from './slices/commissionSlice';
import paymentReducer from './slices/paymentSlice';
import orderReducer from './slices/orderSlice';
import networkReducer from './slices/networkSlice';
import userReducer from './slices/userSlice';
import walletReducer from './slices/walletSlice';
import contentReducer from './slices/contentSlice';
import packageReducer from './slices/packageSlice';
import rankReducer from './slices/rankSlice';
import reportReducer from './slices/reportSlice';
import settingsReducer from './slices/settingsSlice';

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
    content: contentReducer,
    package: packageReducer,
    rank: rankReducer,
    report: reportReducer,
    settings: settingsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      immutableCheck: false,
      serializableCheck: false,
    }),
});

export default store;
