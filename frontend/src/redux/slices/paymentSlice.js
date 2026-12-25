// import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
// import api from '../../https/axios';
// import { toast } from 'react-toastify';

// export const createPaymentOrder = createAsyncThunk(
//     'payment/createOrder',
//     async (orderData, { rejectWithValue }) => {
//         try {
//             const response = await api.post('/payment/create-order', orderData);
//             return response.data;
//         } catch (error) {
//             return rejectWithValue(error.response?.data?.message || 'Failed to create payment session');
//         }
//     }
// );

// const initialState = {
//   paymentData: null,
//   loading: false,
//   error: null,
//   paymentSessionId: null,
//   orderId: null,
// };

// const paymentSlice = createSlice({
//   name: 'payment',
//   initialState,
//   reducers: {
//     setPaymentData: (state, action) => {
//       state.paymentData = action.payload;
//     },
//     clearPaymentData: (state) => {
//       state.paymentData = null;
//       state.paymentSessionId = null;
//       state.orderId = null;
//     }
//   },
//   extraReducers: (builder) => {
//     builder
//         .addCase(createPaymentOrder.pending, (state) => {
//             state.loading = true;
//             state.error = null;
//         })
//         .addCase(createPaymentOrder.fulfilled, (state, action) => {
//             state.loading = false;
//             if (action.payload.success) {
//                 state.paymentSessionId = action.payload.payment_session_id;
//                 state.orderId = action.payload.order_id;
//             }
//         })
//         .addCase(createPaymentOrder.rejected, (state, action) => {
//             state.loading = false;
//             state.error = action.payload;
//             toast.error(action.payload);
//         });
//   }
// });

// export const { setPaymentData, clearPaymentData } = paymentSlice.actions;
// export default paymentSlice.reducer;

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../https/axios';
import { toast } from 'react-toastify';
import { t } from '../../hooks/useTranslation';

export const createPaymentOrder = createAsyncThunk(
  'payment/createOrder',
  async (orderData, { rejectWithValue }) => {
    try {
      const response = await api.post('/api/eduvora-pay/create-order', orderData);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || t('payment.errors.createOrderFailed')
      );
    }
  }
);

export const resumePaymentOrder = createAsyncThunk(
  'payment/resumeOrder',
  async (orderNumber, { rejectWithValue }) => {
    try {
      const response = await api.post('/api/eduvora-pay/resume-order', {
        orderNumber,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || t('payment.errors.resumeOrderFailed')
      );
    }
  }
);

const initialState = {
  paymentData: null,
  loading: false,
  resumingOrderNumber: null,
  error: null,
  sessionId: null,
  paymentSessionId: null,
  orderId: null,
  checkoutUrl: null,
};

const paymentSlice = createSlice({
  name: 'payment',
  initialState,
  reducers: {
    setPaymentData: (state, action) => {
      state.paymentData = action.payload;
    },
    clearPaymentData: (state) => {
      state.paymentData = null;
      state.sessionId = null;
      state.paymentSessionId = null;
      state.orderId = null;
      state.checkoutUrl = null;
      state.resumingOrderNumber = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createPaymentOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createPaymentOrder.fulfilled, (state, action) => {
        state.loading = false;
        const payload = action.payload || {};
        state.sessionId = payload.sessionId || null;
        state.paymentSessionId =
          payload.paymentSessionId || payload.payment_session_id || null;
        state.orderId = payload.orderId || payload.order_id || null;
        state.checkoutUrl = payload.checkoutUrl || null;
      })
      .addCase(createPaymentOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        toast.error(action.payload);
      })
      .addCase(resumePaymentOrder.pending, (state, action) => {
        state.resumingOrderNumber = action.meta?.arg || null;
        state.error = null;
      })
      .addCase(resumePaymentOrder.fulfilled, (state, action) => {
        state.resumingOrderNumber = null;
        const payload = action.payload || {};
        state.sessionId = payload.sessionId || null;
        state.paymentSessionId =
          payload.paymentSessionId || payload.payment_session_id || null;
        state.orderId = payload.orderId || payload.order_id || null;
        state.checkoutUrl = payload.checkoutUrl || null;
      })
      .addCase(resumePaymentOrder.rejected, (state, action) => {
        state.resumingOrderNumber = null;
        state.error = action.payload;
        toast.error(action.payload);
      });
  },
});

export const { setPaymentData, clearPaymentData } = paymentSlice.actions;
export default paymentSlice.reducer;