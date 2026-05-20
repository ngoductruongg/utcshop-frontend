import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const authApi = createApi({
  reducerPath: 'authApi',
  // LƯU Ý: Chú ý đường dẫn baseUrl này. Nếu Backend của bạn login bằng /api/users/login thì đổi thành /api/users/
  // Nếu là /api/auth/login thì để nguyên /api/auth/
  baseQuery: fetchBaseQuery({ baseUrl: 'http://localhost:5000/api/auth/' }), 
  endpoints: (builder) => ({
    
    // 1. API Đăng nhập (Đã được khôi phục)
    login: builder.mutation<any, any>({
      query: (credentials) => ({
        url: 'login',
        method: 'POST',
        body: credentials,
      }),
    }),

    // 2. API Đăng ký (Đã được khôi phục)
    register: builder.mutation<any, any>({
      query: (userInfo) => ({
        url: 'register',
        method: 'POST',
        body: userInfo,
      }),
    }),

    // 3. API Gửi yêu cầu OTP (Quên mật khẩu)
    forgotPassword: builder.mutation<any, { email: string }>({
      query: (data) => ({
        url: 'forgot-password',
        method: 'POST',
        body: data,
      }),
    }),
    
    // 4. API Gửi OTP và Mật khẩu mới để reset
    resetPassword: builder.mutation<any, { email: string; otp: string; newPassword: string }>({
      query: (data) => ({
        url: 'reset-password',
        method: 'POST',
        body: data,
      }),
    }),
  }),
});

// XUẤT ĐẦY ĐỦ TẤT CẢ CÁC HÀM ĐỂ CÁC TRANG KHÁC DÙNG ĐƯỢC
export const { 
  useLoginMutation, 
  useRegisterMutation, 
  useForgotPasswordMutation, 
  useResetPasswordMutation 
} = authApi;