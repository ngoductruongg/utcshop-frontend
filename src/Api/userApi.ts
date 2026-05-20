import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../App/store';

export const userApi = createApi({
  reducerPath: 'userApi',
  baseQuery: fetchBaseQuery({ 
    baseUrl: 'http://localhost:5000/api/',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) headers.set('authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ['User'],
  endpoints: (builder) => ({
    // Lấy thông tin cá nhân
    getProfile: builder.query<any, void>({
      query: () => 'users/me', // Giả định route BE là GET /api/users/profile
      providesTags: ['User'],
    }),
    // Cập nhật thông tin
    updateProfile: builder.mutation<any, { name: string; phone: string }>({
      query: (data) => ({
        url: 'users/me',
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['User'],
    }),
    //đổi mật khẩu
    changePassword: builder.mutation<any, { oldPassword: string; newPassword: string }>({
      query: (data) => ({
        url: 'users/change-password', // Khớp với route ở Backend
        method: 'PUT',
        body: data,
      }),
    }),
    // Thêm vào trong builder của bạn:
getUsers: builder.query<any, void>({
 query: () => ({ url: 'users/admin/list', method: 'GET' }),
  providesTags: ['User'],
}),
updateUserRole: builder.mutation<any, { id: string; role: string }>({
  query: ({ id, role }) => ({
   url: `users/admin/${id}/role`,
    method: 'PUT',
    body: { role },
  }),
  invalidatesTags: ['User'],
}),
toggleUserStatus: builder.mutation<any, { id: string; isBlocked: boolean }>({
  query: ({ id, isBlocked }) => ({
  url: `users/admin/${id}/toggle-block`,
    method: 'PUT',
    body: { isBlocked },
  }),
  invalidatesTags: ['User'],
}),
  }),
});

export const { useGetProfileQuery, useUpdateProfileMutation,useChangePasswordMutation, useGetUsersQuery, useUpdateUserRoleMutation, useToggleUserStatusMutation } = userApi;