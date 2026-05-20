import { configureStore, combineReducers, isRejectedWithValue } from '@reduxjs/toolkit';
import { persistStore, persistReducer, FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from 'redux-persist';
import type { Middleware } from '@reduxjs/toolkit';
import Swal from 'sweetalert2'; // 📍 THÊM IMPORT SWEETALERT2 Ở ĐÂY

// Import các API
import { serviceApi } from '../Api/serviceApi';
import { productApi } from '../Api/productApi';
import { authApi } from '../Api/authApi';
import { categoryApi } from '../Api/categoryApi';
import { bookingApi } from '../Api/bookingApi';
import { userApi } from '../Api/userApi';
import { cartApi } from '../Api/cartApi';
import { orderApi } from '../Api/orderApi';
import { commentApi } from '../Api/commentApi';
import { serviceReviewApi } from '../Api/serviceReviewApi';
import { stylistApi } from '../Api/stylistApi';
import { bannerApi } from '../Api/bannerApi';
import { newsApi } from '../Api/newsApi';
import { reviewApi } from '../Api/reviewApi';

// Import các Slice
import authReducer from './slices/authSlice'; 

// ============================================================
// 1. TẠO MIDDLEWARE BẮT LỖI TOÀN CỤC (CẢNH SÁT GÁC CỔNG API)
// ============================================================
const rtkQueryErrorLogger: Middleware = (api) => (next) => (action: any) => {
  // Nếu có bất kỳ API nào gọi lên mà bị Backend từ chối (báo lỗi)
  if (isRejectedWithValue(action)) {
    
    // Nếu mã lỗi trả về là 401 (Token hết hạn hoặc không hợp lệ)
    if (action.payload?.status === 401) {
      
      // 1. Dọn sạch rác ngay lập tức để chặn các request lỗi tiếp theo
      localStorage.removeItem('token'); 
      localStorage.removeItem('user'); 
      
      // Dọn sạch State Auth trong Redux
      api.dispatch({ type: 'auth/logout' }); 

      // 2. Hiện Popup SweetAlert2 thay vì alert mặc định
      Swal.fire({
        icon: 'warning',
        title: 'Chưa đăng nhập hoặc Hết phiên!',
        text: 'Vui lòng đăng nhập để tiếp tục thao tác.',
        confirmButtonColor: '#0b2a4a',
        confirmButtonText: 'Đăng nhập ngay',
        customClass: { popup: 'rounded-3xl' },
        allowOutsideClick: false // Bắt buộc bấm nút mới tắt được popup
      }).then(() => {
        // 3. Sau khi khách bấm nút thì mới chuyển trang
        window.location.href = '/login';
      });
    }
  }

  return next(action);
};

// Tự định nghĩa Storage tương thích 100% với Vite
const storage = {
  getItem(key: string) {
    return Promise.resolve(localStorage.getItem(key));
  },
  setItem(key: string, value: string) {
    return Promise.resolve(localStorage.setItem(key, value));
  },
  removeItem(key: string) {
    return Promise.resolve(localStorage.removeItem(key));
  },
};

// Cấu hình Persist (Lưu trữ cục bộ)
const persistConfig = {
  key: 'root',
  storage,
  // Thêm 'auth' vào whitelist để giữ nguyên đăng nhập khi F5
  whitelist: ['cart', 'auth'], 
};

// Gộp tất cả các Reducer lại
const rootReducer = combineReducers({
  [serviceApi.reducerPath]: serviceApi.reducer,
  [productApi.reducerPath]: productApi.reducer,
  [authApi.reducerPath]: authApi.reducer,
  [categoryApi.reducerPath]: categoryApi.reducer,
  [bookingApi.reducerPath]: bookingApi.reducer, 
  [userApi.reducerPath]: userApi.reducer,
  [cartApi.reducerPath]: cartApi.reducer,
  [orderApi.reducerPath]: orderApi.reducer,
  [serviceReviewApi.reducerPath]: serviceReviewApi.reducer,
  [commentApi.reducerPath]: commentApi.reducer,
  [bannerApi.reducerPath]: bannerApi.reducer,
  [newsApi.reducerPath]: newsApi.reducer,
  [stylistApi.reducerPath]: stylistApi.reducer,
  [reviewApi.reducerPath]: reviewApi.reducer,
  auth: authReducer, 
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    })
    .concat(serviceApi.middleware)
    .concat(productApi.middleware)
    .concat(authApi.middleware)
    .concat(categoryApi.middleware)
    .concat(bookingApi.middleware)
    .concat(userApi.middleware)
    .concat(cartApi.middleware)
    .concat(orderApi.middleware)
    .concat(commentApi.middleware)
    .concat(serviceReviewApi.middleware)
    .concat(stylistApi.middleware)
    .concat(bannerApi.middleware)
    .concat(newsApi.middleware)
    .concat(reviewApi.middleware)
    .concat(rtkQueryErrorLogger), // <=== MIDDLEWARE BẮT LỖI 401 HOẠT ĐỘNG TẠI ĐÂY
});

export const persistor = persistStore(store);

// Khai báo type cho TypeScript
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;