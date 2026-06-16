import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../App/store';

export const orderApi = createApi({
  reducerPath: 'orderApi',
  baseQuery: fetchBaseQuery({ 
    baseUrl: 'http://localhost:5000/api/orders/', 
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) headers.set('authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ['Order', 'Cart'],
  endpoints: (builder) => ({
    // ==========================================
    // CÁC API DÀNH CHO KHÁCH HÀNG (CLIENT)
    // ==========================================
    createOrder: builder.mutation<any, { shippingAddress: string; phone: string; paymentMethod: string }>({
      query: (data) => ({ url: '', method: 'POST', body: data }),
      invalidatesTags: ['Order', 'Cart'], 
    }),
    
    getMyOrders: builder.query<any, void>({ 
      query: () => 'me', 
      providesTags: ['Order'] 
    }),

    // 📍 THÊM MỚI: API cho Khách bấm xác nhận đã nhận hàng
    confirmReceiveOrder: builder.mutation<any, string>({
      query: (id) => ({
        url: `${id}/receive`,
        method: 'PUT',
      }),
      invalidatesTags: ['Order'], // Đổi xong tự động load lại danh sách
    }),

    // ==========================================
    // CÁC API DÀNH CHO QUẢN TRỊ VIÊN (ADMIN)
    // ==========================================
    getAllOrders: builder.query<any, void>({
      query: () => ({
        url: '',
        method: 'GET',
        params: {
          limit: 10000, 
          page: 1
        }
      }), 
      providesTags: ['Order'],
    }),

    updateOrderStatus: builder.mutation<any, { id: string; status: string }>({
      query: ({ id, status }) => ({
        url: `${id}/status`,
        method: 'PUT',
        body: { status },
      }),
      invalidatesTags: ['Order'], 
    }),
  }),
});

export const { 
  useCreateOrderMutation, 
  useGetMyOrdersQuery,
  useConfirmReceiveOrderMutation, // 👈 Xuất hook mới ra đây
  useGetAllOrdersQuery,          
  useUpdateOrderStatusMutation   
} = orderApi;