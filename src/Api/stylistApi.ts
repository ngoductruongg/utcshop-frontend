import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../App/store';

export const stylistApi = createApi({
  reducerPath: 'stylistApi',
  baseQuery: fetchBaseQuery({
    // Bỏ dấu / ở cuối baseUrl để dễ ghép nối link hơn
    baseUrl: 'http://localhost:5000/api/stylists', 
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) headers.set('authorization', `Bearer ${token}`);
      
      // 💡 LƯU Ý QUAN TRỌNG: 
      // Tuyệt đối KHÔNG set header 'Content-Type': 'application/json' ở đây.
      // Cứ để trống, khi bạn gửi FormData, trình duyệt sẽ TỰ ĐỘNG set thành 'multipart/form-data'.
      return headers;
    },
  }),
  tagTypes: ['Stylist'],
  endpoints: (builder) => ({
    
    // 1. Lấy danh sách
    getStylists: builder.query<any, void>({
      query: () => '/',
      providesTags: ['Stylist'],
    }),

    // 2. Thêm mới (Ép kiểu nhận vào là FormData)
    addStylist: builder.mutation<any, FormData>({
      query: (newStylist) => ({ 
        url: '/', 
        method: 'POST', 
        body: newStylist 
      }),
      invalidatesTags: ['Stylist'],
    }),

    // 3. Cập nhật (Nhận id và FormData để hỗ trợ đổi ảnh)
    updateStylist: builder.mutation<any, { id: string; data: FormData }>({
      query: ({ id, data }) => ({ 
        url: `/${id}`, 
        method: 'PUT', 
        body: data 
      }),
      invalidatesTags: ['Stylist'],
    }),

    // 4. Xóa
    deleteStylist: builder.mutation<any, string>({
      query: (id) => ({ 
        url: `/${id}`, 
        method: 'DELETE' 
      }),
      invalidatesTags: ['Stylist'],
    }),
getMyReviews: builder.query<any, void>({
  query: () => ({ url: '/my-reviews', method: 'GET' }),
  providesTags: ['Stylist'],
}),
getMyProfile: builder.query<any, void>({
  query: () => ({ url: '/my-profile', method: 'GET' }),
  providesTags: ['Stylist'],
}),
updateMyProfile: builder.mutation<any, FormData>({
  query: (data) => ({ url: '/my-profile', method: 'PUT', body: data }),
  invalidatesTags: ['Stylist'],
}),
  }),
    
});

export const { 
  useGetStylistsQuery, 
  useAddStylistMutation, 
  useUpdateStylistMutation, 
  useDeleteStylistMutation ,
  useGetMyReviewsQuery,
  useGetMyProfileQuery,
  useUpdateMyProfileMutation,
} = stylistApi;