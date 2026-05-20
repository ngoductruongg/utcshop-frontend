import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../App/store';

export const cartApi = createApi({
  reducerPath: 'cartApi',
  baseQuery: fetchBaseQuery({ 
    baseUrl: 'http://localhost:5000/api/cart/', // Khớp với route BE
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) headers.set('authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ['Cart'],
  endpoints: (builder) => ({
    getCart: builder.query<any, void>({ query: () => '', providesTags: ['Cart'] }),
    addToCart: builder.mutation<any, { productId: string; quantity: number }>({
      query: (data) => ({ url: '', method: 'POST', body: data }),
      invalidatesTags: ['Cart'],
    }),
    decreaseQuantity: builder.mutation<any, { productId: string }>({
      query: (data) => ({ url: 'decrease', method: 'PUT', body: data }),
      invalidatesTags: ['Cart'],
    }),
    removeFromCart: builder.mutation<any, string>({
      query: (productId) => ({ url: `${productId}`, method: 'DELETE' }),
      invalidatesTags: ['Cart'],
    }),
  }),
});
export const { useGetCartQuery, useAddToCartMutation, useDecreaseQuantityMutation, useRemoveFromCartMutation } = cartApi;