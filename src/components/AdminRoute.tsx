import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../App/store';

export default function AdminRoute() {
  // Lấy thông tin user và trạng thái đăng nhập từ Redux
 const { isAuthenticated, user } = useSelector((state: RootState) => state.auth as {
  isAuthenticated: boolean;
  user: { role?: string; [key: string]: any } | null;
});
  // 1. Nếu chưa đăng nhập -> Đá về trang Login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // 2. Nếu đã đăng nhập NHƯNG không phải là admin -> Đuổi về Trang chủ
  if (user?.role !== 'admin') {
    alert('⛔ Bạn không có quyền truy cập khu vực Quản trị!');
    return <Navigate to="/" replace />;
  }

  // 3. Nếu là Admin -> Mở cổng cho đi tiếp vào các trang bên trong (Outlet)
  return <Outlet />;
}