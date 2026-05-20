import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

export default function PageLoader() {
  const location = useLocation(); // Hook lắng nghe sự thay đổi của thanh địa chỉ URL
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // 1. Mỗi khi URL thay đổi (chuyển trang), bật trạng thái loading
    setIsLoading(true);

    // 2. Cài đặt thời gian tự động tắt hiệu ứng (Khoảng 500ms là đẹp nhất)
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 800);

    // Dọn dẹp timer nếu component bị hủy
    return () => clearTimeout(timer);
  }, [location.pathname]); // 👈 Lắng nghe đường dẫn (pathname)

  // Nếu không loading thì ẩn component này đi
  if (!isLoading) return null;

  return (
    // Lớp phủ (Overlay) mờ đè lên toàn bộ màn hình (z-[9999] đảm bảo nó nằm trên cùng)
    <div className="fixed inset-0 z-[9999] bg-white/70 backdrop-blur-sm flex flex-col items-center justify-center">
      
      {/* Vòng tròn xoay loading (Màu xanh Navy theo tone trang web của bạn) */}
      <div className="w-14 h-14 border-4 border-[#0b2a4a] border-t-transparent rounded-full animate-spin"></div>
      
      {/* Chữ nhấp nháy bên dưới */}
      <p className="mt-4 text-[#0b2a4a] font-black tracking-widest uppercase text-sm animate-pulse">
        Đang tải...
      </p>
      
    </div>
  );
}