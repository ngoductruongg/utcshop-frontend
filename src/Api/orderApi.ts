import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../App/store';

export const orderApi = createApi({
  reducerPath: 'orderApi',
  baseQuery: fetchBaseQuery({ 
    baseUrl: 'http://localhost:5000/api/orders/', // Khớp với route BE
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
      invalidatesTags: ['Order', 'Cart'], // Tự động làm mới Giỏ hàng sau khi đặt xong
    }),
    
    getMyOrders: builder.query<any, void>({ 
      query: () => 'me', 
      providesTags: ['Order'] 
    }),

    // ==========================================
    // CÁC API DÀNH CHO QUẢN TRỊ VIÊN (ADMIN)
    // ==========================================
    // 📍 ĐÃ SỬA LẠI: Thêm params limit và page để tránh lỗi 400 Bad Request
    getAllOrders: builder.query<any, void>({
      query: () => ({
        url: '',
        method: 'GET',
        params: {
          limit: 10000, // Truyền limit lớn để lấy đủ data làm biểu đồ Dashboard
          page: 1
        }
      }), 
      providesTags: ['Order'],
    }),

    // Admin cập nhật trạng thái đơn hàng (Chờ xác nhận -> Đang giao...)
    updateOrderStatus: builder.mutation<any, { id: string; status: string }>({
      query: ({ id, status }) => ({
        url: `${id}/status`,
        method: 'PUT',
        body: { status },
      }),
      invalidatesTags: ['Order'], // Đổi xong tự động load lại bảng OrderManagement
    }),
  }),
});

// Xuất đầy đủ 4 hooks ra để sử dụng
export const { 
  useCreateOrderMutation, 
  useGetMyOrdersQuery,
  useGetAllOrdersQuery,          // Hook này đã được fix lỗi 400
  useUpdateOrderStatusMutation   
} = orderApi;