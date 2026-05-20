import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';


export const newsApi = createApi({
  reducerPath: 'newsApi',
  baseQuery: fetchBaseQuery({ 
    baseUrl: 'http://localhost:5000/api/', 
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as any).auth.token;
      if (token) headers.set('authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ['News'],
  endpoints: (builder) => ({
    getNews: builder.query<any, void>({
      query: () => 'news',
      providesTags: ['News'],
    }),
    // 📍 API CẬP NHẬT BÀI VIẾT (Dùng cho cả Sửa nội dung lẫn Duyệt bài)
    updateNews: builder.mutation<any, { id: string; data: any }>({
      query: ({ id, data }) => ({
        url: `news/${id}`, // Tuỳ thuộc backend của bạn, có thể là /news/:id
        method: 'PUT',     // Hoặc PATCH tuỳ backend quy định
        body: data,
      }),
      invalidatesTags: ['News'], // Cập nhật xong tự động load lại bảng
    }),
    getNewsById: builder.query<any, string>({
      query: (id) => `news/${id}`,
      providesTags: ['News'],
    }),
    createNews: builder.mutation<any, FormData>({
      query: (formData) => ({
        url: 'news',
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: ['News'],
    }),
    deleteNews: builder.mutation<any, string>({
      query: (id) => ({
        url: `news/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['News'],
    }),
  }),
});

export const 
{ useGetNewsQuery,
   useCreateNewsMutation,
    useDeleteNewsMutation,
    useGetNewsByIdQuery,
    useUpdateNewsMutation } = newsApi;