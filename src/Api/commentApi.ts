import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../App/store';

export const commentApi = createApi({
  reducerPath: 'commentApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'http://localhost:5000/api/product-comments/', 
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) headers.set('authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ['Comment'],
  endpoints: (builder) => ({
    // 1. Lấy danh sách (Khớp với route GET /product/:productId của bạn)
    getComments: builder.query<any, string>({
      query: (productId) => `product/${productId}`,
      providesTags: ['Comment'],
    }),
    
    // 2. Viết bình luận
    addComment: builder.mutation<any, { productId: string; content: string }>({
      query: (data) => ({ url: '', method: 'POST', body: data }),
      invalidatesTags: ['Comment'], 
    }),

    // 3. Sửa bình luận của mình (PUT /:id)
    editComment: builder.mutation<any, { id: string; content: string }>({
      query: ({ id, content }) => ({ url: `${id}`, method: 'PUT', body: { content } }),
      invalidatesTags: ['Comment'],
    }),

    // 4. Xóa bình luận của mình (DELETE /mine/:id)
    deleteMyComment: builder.mutation<any, string>({
      query: (id) => ({ url: `mine/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Comment'],
    }),
    // 5. THÊM MỚI: Admin lấy tất cả bình luận
    getAllComments: builder.query<any, void>({
      query: () => '', // Gọi thẳng vào '/'
      providesTags: ['Comment'],
    }),

    // 6. THÊM MỚI: Admin xóa bình luận (DELETE /:id)
    deleteCommentByAdmin: builder.mutation<any, string>({
      query: (id) => ({ url: `${id}`, method: 'DELETE' }),
      invalidatesTags: ['Comment'],
    }),
  }),
});

export const { 
  useGetCommentsQuery, 
  useAddCommentMutation,
  useEditCommentMutation,
  useDeleteMyCommentMutation,
  useGetAllCommentsQuery,       // Thêm dòng này
  useDeleteCommentByAdminMutation // Thêm dòng này
} = commentApi;