import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../App/store';
export const commentApi = createApi({
  reducerPath: 'commentApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'http://localhost:5000/api/product-comments/', // Khớp với Backend
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) headers.set('authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ['Comment'],
  endpoints: (builder) => ({
    getComments: builder.query<any, string>({
      query: (productId) => `${productId}`,
      providesTags: ['Comment'],
    }),
    addComment: builder.mutation<any, { productId: string; content: string }>({
      query: (data) => ({ url: '', method: 'POST', body: data }),
      invalidatesTags: ['Comment'], // Tự động load lại danh sách khi bình luận xong
    }),
  }),
});

export const { useGetCommentsQuery, useAddCommentMutation } = commentApi;