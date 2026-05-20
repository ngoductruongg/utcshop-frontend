import { createSlice } from '@reduxjs/toolkit';

// Định nghĩa interface cho User
interface User {
  name: string;
  email: string;
  // Thêm các trường khác nếu cần
}

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null as User | null, // Lưu thông tin tên, email...
    token: null, // Lưu chìa khóa Token
    isAuthenticated: false, // Cờ đánh dấu đã đăng nhập hay chưa
  },
  reducers: {
    // Hành động 1: Cất dữ liệu vào kho khi Đăng nhập thành công
    setCredentials: (state, action) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
    },
    // Hành động 2: Xóa sạch dữ liệu khi Đăng xuất
    logOut: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
    },
  },
});

export const { setCredentials, logOut } = authSlice.actions;
export default authSlice.reducer;