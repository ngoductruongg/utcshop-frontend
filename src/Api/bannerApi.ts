import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../App/store';

export const bannerApi = createApi({
  reducerPath: 'bannerApi',
  baseQuery: fetchBaseQuery({ 
    baseUrl: 'http://localhost:5000/api/', 
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) headers.set('authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ['Banner'],
  endpoints: (builder) => ({
    
    // Lấy danh sách banner 
    getBanners: builder.query<any, string | void>({
      query: (queryString) => `banners${queryString || ''}`,
      providesTags: ['Banner'],
    }),

    // Thêm Banner mới 
    createBanner: builder.mutation<any, FormData>({
      query: (formData) => ({
        url: 'banners',
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: ['Banner'],
    }),

    // 📍 Cập nhật Banner (Sửa tên hoặc Ảnh)
    updateBanner: builder.mutation<any, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `banners/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Banner'],
    }),

    // Bật/Tắt Banner
    toggleBannerStatus: builder.mutation<any, string>({
      query: (id) => ({
        url: `banners/${id}/status`,
        method: 'PUT',
      }),
      invalidatesTags: ['Banner'],
    }),

    // Xóa Banner
    deleteBanner: builder.mutation<any, string>({
      query: (id) => ({
        url: `banners/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Banner'],
    }),
  }),
});

// Bổ sung useUpdateBannerMutation vào danh sách export
export const { 
  useGetBannersQuery, 
  useCreateBannerMutation, 
  useUpdateBannerMutation,
  useToggleBannerStatusMutation, 
  useDeleteBannerMutation 
} = bannerApi;