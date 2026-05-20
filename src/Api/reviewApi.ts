import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const reviewApi = createApi({
  reducerPath: 'reviewApi',
  // 📍 NHỚ ĐỔI baseUrl CHO KHỚP VỚI BACKEND CỦA BẠN (VD: http://localhost:8000/api)
  baseQuery: fetchBaseQuery({ 
    baseUrl: 'http://localhost:5000/api', 
    prepareHeaders: (headers, { getState }: any) => {
      // Lấy token từ Redux store để đính kèm vào header (nếu BE yêu cầu quyền Admin)
      const token = getState().auth?.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Review'], // Dùng tag này để tự động load lại dữ liệu khi xóa
  endpoints: (builder) => ({
    
    // 1. Lấy tất cả đánh giá (Cho Admin)
    getAllReviews: builder.query<any, void>({
      query: () => '/reviews', // 👈 Đổi '/reviews' thành đúng endpoint GET của BE
      providesTags: ['Review'],
    }),

    // 2. Xóa đánh giá (Cho Admin)
    deleteReview: builder.mutation<any, string>({
      query: (id) => ({
        url: `/reviews/${id}`, // 👈 Đổi endpoint DELETE cho khớp với BE
        method: 'DELETE',
      }),
      // Xóa xong tự động báo RTK Query load lại danh sách đánh giá
      invalidatesTags: ['Review'], 
    }),
    
  }),
});

export const { 
  useGetAllReviewsQuery, 
  useDeleteReviewMutation 
} = reviewApi;