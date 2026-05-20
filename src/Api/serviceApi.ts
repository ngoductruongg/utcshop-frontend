import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
// 1. Nhớ import RootState từ store để TypeScript không chửi
import type { RootState } from '../App/store'; 

export const serviceApi = createApi({
  reducerPath: 'serviceApi',
  
  // 2. CẬP NHẬT LẠI ĐOẠN NÀY
  baseQuery: fetchBaseQuery({ 
    baseUrl: 'http://localhost:5000/api/',
    
    // Kỹ năng tự động đính kèm Token vào mọi request
    prepareHeaders: (headers, { getState }) => {
      // Thò tay vào kho Redux (authSlice) để lấy Token ra
      const token = (getState() as RootState).auth.token;
      
      // Nếu có Token thì gắn vào Header với chuẩn 'Bearer'
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      
      return headers;
    },
  }),
  // KHAI BÁO TAG ĐỂ QUẢN LÝ CACHE (Tự động cập nhật giao diện)
  tagTypes: ['Service'], 

  endpoints: (builder) => ({
    // 1. Lấy danh sách (READ)
    getServices: builder.query<any, void>({
      query: () => 'services',
      transformResponse: (response: any) => response.data || response,
      providesTags: ['Service'],
    }),
    
    // 2. Lấy chi tiết 1 dịch vụ (HÀM VỪA BỊ THẤT LẠC ĐÂY RỒI!)
    getServiceById: builder.query<any, string>({
      query: (id) => `services/${id}`,
      transformResponse: (response: any) => response.data || response,
    }),

    // 3. Thêm mới (CREATE) - Nhận vào FormData để có ảnh
    addService: builder.mutation<any, FormData>({
      query: (newServiceFormData) => ({
        url: 'services',
        method: 'POST',
        body: newServiceFormData,
      }),
      invalidatesTags: ['Service'],
    }),

    // 4. Cập nhật (UPDATE) - Cũng nhận FormData để cho phép đổi ảnh
    updateService: builder.mutation<any, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `services/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Service'],
    }),

    // 5. Xóa (DELETE)
    deleteService: builder.mutation<any, string>({
      query: (id) => ({
        url: `services/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Service'],
    }),
  }),
});

// Export ĐẦY ĐỦ 5 cái Hooks
export const { 
  useGetServicesQuery, 
  useGetServiceByIdQuery, // Đã khôi phục
  useAddServiceMutation,
  useUpdateServiceMutation, // Đã khôi phục
  useDeleteServiceMutation
} = serviceApi;