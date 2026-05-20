import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../App/store'; // Nhớ check lại đường dẫn tới store.ts

export const serviceReviewApi = createApi({
  reducerPath: 'serviceReviewApi',
  baseQuery: fetchBaseQuery({
    // ĐỔI LẠI ĐƯỜNG DẪN NÀY CHO KHỚP VỚI CÁCH TRƯỜNG IMPORT TRONG server.ts NHÉ
    // Giả sử trong server.ts Trường ghi: app.use('/api/service-reviews', ...)
    baseUrl: 'http://localhost:5000/api/reviews', 
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) headers.set('authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ['ServiceReview'],
  endpoints: (builder) => ({
    // 1. Lấy danh sách (GET /service/:serviceId)
    getServiceReviews: builder.query<any, string>({
      query: (serviceId) => `service/${serviceId}`, 
      providesTags: ['ServiceReview'],
    }),
    
    // 2. Thêm đánh giá (POST /)
    addServiceReview: builder.mutation<any, { serviceId: string; rating: number; comment: string }>({
      query: (data) => ({ url: '', method: 'POST', body: data }),
      invalidatesTags: ['ServiceReview'],
    }),

    // 3. Sửa đánh giá (PUT /:id)
    editServiceReview: builder.mutation<any, { id: string; rating: number; comment: string }>({
      query: ({ id, rating, comment }) => ({ url: `${id}`, method: 'PUT', body: { rating, comment } }),
      invalidatesTags: ['ServiceReview'],
    }),

    // 4. Xóa đánh giá (DELETE /mine/:id)
    deleteMyServiceReview: builder.mutation<any, string>({
      query: (id) => ({ url: `mine/${id}`, method: 'DELETE' }),
      invalidatesTags: ['ServiceReview'],
    }),
  }),
});

export const { 
  useGetServiceReviewsQuery, 
  useAddServiceReviewMutation,
  useEditServiceReviewMutation,
  useDeleteMyServiceReviewMutation
} = serviceReviewApi;