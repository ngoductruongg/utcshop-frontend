import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../App/store';

export const bookingApi = createApi({
  reducerPath: 'bookingApi',
  baseQuery: fetchBaseQuery({ 
    baseUrl: 'http://localhost:5000/api/', // Base URL kết thúc bằng /api/
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) headers.set('authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ['Booking'],
  endpoints: (builder) => ({
    
    // 1. Khách đặt lịch
    createBooking: builder.mutation<any, { user: string; service: string; stylist: string; startTime: string; note: string }>({
      query: (newBooking) => ({
        url: 'bookings', 
        method: 'POST',
        body: newBooking,
      }),
      invalidatesTags: ['Booking'],
    }),

    // 2. Khách xem lịch sử
    getMyBookings: builder.query<any, string>({
      query: (userId) => ({
        url: `bookings/user/${userId}`, 
        method: 'GET'
      }),
      providesTags: ['Booking'],
    }),

    // 3. Admin xem tất cả (Dùng cho bảng có phân trang)
    getAllBookings: builder.query<any, { page: number; limit: number; search: string; status: string }>({
      query: (arg) => ({
        url: 'bookings',
        method: 'GET',
        params: {
          page: arg.page,
          limit: arg.limit,
          search: arg.search,
          status: arg.status
        }
      }),
      providesTags: ['Booking'],
    }),

    // 📍 [MỚI] 12. LẤY TẤT CẢ ĐỂ THỐNG KÊ DASHBOARD
    getBookings: builder.query<any, void>({
      query: () => ({
        url: 'bookings',
        method: 'GET',
        params: {
          limit: 10000, // Truyền limit siêu lớn để lấy toàn bộ dữ liệu thống kê
          page: 1
        }
      }),
      providesTags: ['Booking'],
    }),

    // 4. Admin đổi trạng thái
    updateBookingStatus: builder.mutation<any, { id: string; status: string }>({
      query: ({ id, status }) => ({
        url: `bookings/${id}/status`,
        method: 'PUT',
        body: { status },
      }),
      invalidatesTags: ['Booking'],
    }),

    // 5. LẤY GIỜ BẬN CỦA THỢ ĐỂ KHÓA NÚT
    getBusyTimes: builder.query<any, { stylistId: string; date: string }>({
      query: (arg) => ({
        url: 'bookings/busy-times',
        method: 'GET',
        params: {
          stylistId: arg.stylistId,
          date: arg.date
        }
      }),
      providesTags: ['Booking'],
    }),

    // ==========================================
    // 6. ADMIN KHÓA LỊCH NHANH
    // ==========================================
    quickBlockTime: builder.mutation<any, { stylist: string; startTime: string; duration: number; reason?: string }>({
      query: (data) => ({
        url: 'bookings/quick-block',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Booking'], 
    }),

    // ==========================================
    // 7. LẤY DANH SÁCH GIỜ ĐANG KHÓA
    // ==========================================
    getQuickBlocks: builder.query<any, void>({
      query: () => ({
        url: 'bookings/quick-block',
        method: 'GET',
      }),
      providesTags: ['Booking'], 
    }),

    // ==========================================
    // 8. MỞ KHÓA LỊCH
    // ==========================================
    deleteQuickBlock: builder.mutation<any, string>({
      query: (id) => ({
        url: `bookings/quick-block/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Booking'], 
    }),

    // ==========================================
    // 9. LẤY THỐNG KÊ NO-SHOW
    // ==========================================
    getNoShowStats: builder.query<any, void>({
      query: () => ({
        url: 'bookings/stats/no-show',
        method: 'GET',
      }),
      providesTags: ['Booking'], 
    }),

    // ==========================================
    // 10. KHÁCH TỰ HỦY LỊCH
    // ==========================================
    cancelBooking: builder.mutation<any, string>({
      query: (id) => ({
        url: `bookings/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Booking'],
    }),

    // ==========================================
    // 11. KHÁCH GỬI ĐÁNH GIÁ (REVIEW)
    // ==========================================
    createReview: builder.mutation<any, { bookingId: string; rating: number; comment: string; userId: string }>({
      query: (data) => ({
        url: `bookings/${data.bookingId}/review`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Booking'], 
    }),
     getStylistSchedule: builder.query<any, string>({
      // Truyền thêm query ?date=... vào URL
      query: (date) => ({ url: `bookings/my-schedule?date=${date}`, method: 'GET' }),
      providesTags: ['Booking'],
    }),
      getStylistStats: builder.query<any, void>({
      query: () => ({ url: 'bookings/my-stats', method: 'GET' }),
      providesTags: ['Booking'], // Tự động load lại KPI khi bấm Xong đơn
    }),
  }),
 
});

export const { 
  useCreateBookingMutation, 
  useGetMyBookingsQuery, 
  useGetAllBookingsQuery, 
  useGetBookingsQuery, // 👈 ĐÃ XUẤT HOOK NÀY RA CHO Dashboard.tsx DÙNG
  useUpdateBookingStatusMutation,
  useGetBusyTimesQuery,
  useQuickBlockTimeMutation,
  useGetQuickBlocksQuery,     
  useDeleteQuickBlockMutation,
  useCancelBookingMutation,
  useGetNoShowStatsQuery,
  useCreateReviewMutation ,
  useGetStylistScheduleQuery,
  useGetStylistStatsQuery
} = bookingApi;