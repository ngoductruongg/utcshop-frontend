
import { useState } from 'react';
import { 
  useGetAllBookingsQuery, 
  useUpdateBookingStatusMutation,
  useQuickBlockTimeMutation,
  useGetQuickBlocksQuery,      
  useDeleteQuickBlockMutation, 
  useGetNoShowStatsQuery 
} from '../../Api/bookingApi';
import Swal from 'sweetalert2'; 

const formatDateTime = (isoString: string) => {
  if (!isoString) return { date: '', time: '' };
  const dateObj = new Date(isoString);
  const time = dateObj.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  const date = dateObj.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  return { time, date };
};

// 📍 MỚI: TẠO DANH SÁCH KHUNG GIỜ CỐ ĐỊNH (Cách nhau 30 phút)
const timeSlots: string[] = [];
for (let h = 8; h <= 21; h++) {
  timeSlots.push(`${h.toString().padStart(2, '0')}:00`);
  timeSlots.push(`${h.toString().padStart(2, '0')}:30`);
}

export default function ManageBookings() {
  const [page, setPage] = useState(1);
  const [limit] = useState(10); 
  const [searchInput, setSearchInput] = useState(''); 
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); 

  // --- CÁC HOOK GỌI API ---
  const { data, isLoading, isFetching } = useGetAllBookingsQuery({ 
    page, limit, search: searchQuery, status: statusFilter 
  });
  
  const [updateStatus, { isLoading: isUpdating }] = useUpdateBookingStatusMutation();
  const [quickBlock, { isLoading: isBlocking }] = useQuickBlockTimeMutation(); 

  const { data: blocksData } = useGetQuickBlocksQuery();
  const activeBlocks = blocksData?.data || [];
  const [deleteBlock, { isLoading: isUnblocking }] = useDeleteQuickBlockMutation();

  const { data: statsData } = useGetNoShowStatsQuery();
  const noShowStats = statsData?.data || [];

  const bookings = data?.data || [];
  const uniqueStylists = Array.from(new Set(bookings.map((b: any) => b.stylist?._id)))
    .map(id => bookings.find((b: any) => b.stylist?._id === id)?.stylist)
    .filter(Boolean);

  // --- CÁC HÀM XỬ LÝ ---
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(searchInput);
    setPage(1); 
  };

  const handleStatusFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(e.target.value);
    setPage(1); 
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await updateStatus({ id, status: newStatus }).unwrap();
      Swal.fire({
        toast: true, position: 'top-end', icon: 'success',
        title: 'Cập nhật trạng thái thành công!',
        showConfirmButton: false, timer: 1500
      });
    } catch (error) {
      Swal.fire({
        icon: 'error', title: 'Lỗi!', text: 'Cập nhật trạng thái thất bại!',
        customClass: { popup: 'rounded-2xl' }, confirmButtonColor: '#0b2a4a'
      });
    }
  };

  const handleQuickBlock = async (stylistId: string, time: string, date: string, duration: number) => {
    const confirm = await Swal.fire({
      title: 'Khóa lịch nhanh?',
      text: `Bạn muốn khóa lịch lúc ${time} ngày ${date} trong ${duration} phút?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626', 
      cancelButtonColor: '#9ca3af',
      confirmButtonText: 'Khóa ngay',
      cancelButtonText: 'Hủy bỏ',
      customClass: { popup: 'rounded-2xl' }
    });

    if (!confirm.isConfirmed) return;

    const startTimeStr = `${date}T${time}:00`;

    try {
      await quickBlock({
        stylist: stylistId,
        startTime: new Date(startTimeStr).toISOString(),
        duration: duration,
        reason: "Khách vãng lai"
      }).unwrap();

      Swal.fire({
        icon: 'success',
        title: 'Thành công!',
        text: 'Đã khóa lịch thành công!',
        timer: 1500,
        showConfirmButton: false
      });
    } catch (error: any) {
      Swal.fire({
        icon: 'error',
        title: 'Không thể khóa lịch',
        text: error?.data?.message || "Có lỗi hệ thống xảy ra khi khóa lịch!",
        confirmButtonColor: '#0b2a4a',
        customClass: { popup: 'rounded-2xl' }
      });
    }
  };

  const handleUnlock = async (id: string, time: string) => {
    const confirm = await Swal.fire({
      title: 'Mở khóa lịch?',
      text: `Bạn có chắc chắn muốn MỞ KHÓA lúc ${time} không? Khách hàng sẽ có thể tiếp tục đặt vào giờ này.`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#ea580c', 
      cancelButtonColor: '#9ca3af',
      confirmButtonText: 'Có, Mở khóa',
      cancelButtonText: 'Hủy bỏ',
      customClass: { popup: 'rounded-2xl' }
    });

    if (!confirm.isConfirmed) return;

    try {
      await deleteBlock(id).unwrap();
      Swal.fire({
        icon: 'success',
        title: 'Đã mở khóa!',
        text: 'Khung giờ này đã sẵn sàng để đặt lịch lại.',
        timer: 1500,
        showConfirmButton: false
      });
    } catch (error: any) {
      Swal.fire({
        icon: 'error',
        title: 'Lỗi',
        text: error?.data?.message || "Không thể mở khóa lịch!",
        confirmButtonColor: '#0b2a4a',
        customClass: { popup: 'rounded-2xl' }
      });
    }
  };

  const pagination = data?.pagination || { currentPage: 1, totalPages: 1 };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 min-h-[80vh] flex flex-col">
      
      {/* ================= 1. KHU VỰC KHÓA LỊCH NHANH ================= */}
      <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 shadow-sm flex flex-col xl:flex-row items-center gap-4">
        <div className="flex items-center gap-2 min-w-max">
          <span className="text-3xl">🚨</span>
          <div>
            <h3 className="font-black text-red-800 uppercase text-sm">Khách vãng lai đến tiệm?</h3>
            <p className="text-xs text-red-600 font-medium">Khóa lịch nhanh để chống đặt trùng</p>
          </div>
        </div>

        <form 
          className="flex flex-1 flex-wrap items-center gap-3 w-full xl:justify-end"
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.target as any;
            handleQuickBlock(form.stylist.value, form.time.value, form.date.value, Number(form.duration.value));
          }}
        >
          <select name="stylist" required className="px-3 py-2 border border-red-200 rounded-lg text-sm font-bold text-gray-700 outline-none focus:ring-2 focus:ring-red-400">
            <option value="">-- Chọn Thợ Cắt --</option>
            {uniqueStylists.map((s: any) => (
              <option key={s._id} value={s._id}>{s.name}</option>
            ))}
          </select>

          <input type="date" name="date" required defaultValue={new Date().toISOString().split('T')[0]} className="px-3 py-2 border border-red-200 rounded-lg text-sm font-bold text-gray-700 outline-none focus:ring-2 focus:ring-red-400"/>
          
          {/* 📍 ĐÃ SỬA: Đổi Input Time thành Select Time */}
          <select 
            name="time" 
            required 
            className="px-3 py-2 border border-red-200 rounded-lg text-sm font-bold text-gray-700 outline-none focus:ring-2 focus:ring-red-400 bg-white"
          >
            <option value="">-- Chọn Giờ --</option>
            {timeSlots.map((time) => (
              <option key={time} value={time}>{time}</option>
            ))}
          </select>

          <select name="duration" required className="px-3 py-2 border border-red-200 rounded-lg text-sm font-bold text-red-700 outline-none focus:ring-2 focus:ring-red-400 bg-white">
            <option value="30">Khóa 30 phút</option>
            <option value="45">Khóa 45 phút (Cắt chuẩn)</option>
            <option value="60">Khóa 60 phút</option>
            <option value="90">Khóa 90 phút (Hóa chất)</option>
          </select>

          <button type="submit" disabled={isBlocking} className="bg-red-600 hover:bg-red-700 text-white font-black px-6 py-2 rounded-lg transition shadow-md disabled:bg-red-300">
            {isBlocking ? '⏳ ĐANG KHÓA...' : '🔒 KHÓA NGAY'}
          </button>
        </form>
      </div>

      {/* ================= 2. BẢNG PHONG THẦN KHÁCH BÙNG LỊCH ================= */}
      {noShowStats.length > 0 && (
        <div className="bg-gray-900 rounded-xl p-5 mb-6 shadow-xl border border-gray-800 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 bg-red-500 h-full"></div>
          <h3 className="font-bold text-gray-200 text-sm mb-4 flex items-center gap-2">
            <span className="text-xl">⚠️</span> THỐNG KÊ: THỢ BỊ KHÁCH "BỎ BOM" NHIỀU NHẤT
          </h3>
          <div className="flex flex-wrap gap-4">
            {noShowStats.map((stat: any, index: number) => {
              const realImage = stat.avatar?.startsWith('http') ? stat.avatar : stat.avatar ? `http://localhost:5000${stat.avatar.startsWith('/') ? '' : '/'}${stat.avatar}` : null;
              
              return (
                <div key={stat.stylistId} className="bg-gray-800 rounded-lg p-3 flex items-center gap-4 min-w-[220px] border border-gray-700">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full bg-gray-600 flex items-center justify-center text-white font-bold overflow-hidden border-2 border-gray-500 shadow-inner">
                      {realImage ? (
                        <img src={realImage} alt={stat.name} className="w-full h-full object-cover" onError={(e) => { (e.target as any).src = `https://ui-avatars.com/api/?name=${stat.name}`; }}/>
                      ) : (
                        stat.name.charAt(0).toUpperCase()
                      )}
                    </div>
                    {index === 0 && <span className="absolute -top-3 -right-2 text-2xl filter drop-shadow-md">👑</span>}
                  </div>
                  <div>
                    <p className="font-bold text-white text-sm">{stat.name}</p>
                    <p className="text-xs text-red-400 font-semibold mt-1">
                      Đã bị bùng: <span className="text-lg text-red-400 font-black px-1">{stat.noShowCount}</span> đơn
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= 3. DANH SÁCH GIỜ ĐANG BỊ KHÓA ================= */}
      {activeBlocks.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 mb-8 shadow-sm">
          <h3 className="font-bold text-orange-800 text-sm mb-3 flex items-center gap-2">
            <span>🔒</span> CÁC KHUNG GIỜ ĐANG BỊ LỄ TÂN KHÓA 
          </h3>
          <div className="flex flex-wrap gap-3">
            {activeBlocks.map((block: any) => {
              const { time, date } = formatDateTime(block.startTime);
              return (
                <div key={block._id} className="bg-white border border-orange-300 rounded-lg p-3 flex items-center justify-between gap-4 shadow-sm min-w-[250px] hover:shadow-md transition-shadow">
                  <div>
                    <p className="text-xs text-gray-500 font-semibold">{date}</p>
                    <p className="font-black text-orange-700 text-lg">{time}</p>
                    <p className="text-xs font-bold text-gray-800 mt-1 flex items-center gap-1">
                      <span className="w-4 h-4 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-[10px]">
                        {block.stylist?.name?.charAt(0).toUpperCase() || 'S'}
                      </span>
                      {block.stylist?.name || 'Thợ không rõ'}
                    </p>
                  </div>
                  <button 
                    onClick={() => handleUnlock(block._id, time)}
                    disabled={isUnblocking}
                    className="bg-white border-2 border-red-100 hover:bg-red-50 text-red-600 px-3 py-1.5 rounded-md text-xs font-bold transition-colors disabled:opacity-50"
                  >
                    MỞ KHÓA
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= HEADER BỘ LỌC TÌM KIẾM ================= */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6 pb-6 border-b border-gray-100">
        <h1 className="text-2xl font-bold text-gray-800">📅 Quản lý Lịch hẹn (V2)</h1>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <select 
            value={statusFilter} 
            onChange={handleStatusFilterChange}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-200 outline-none font-semibold text-gray-700 bg-white min-w-[180px] shadow-sm cursor-pointer"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="pending">⏳ Chờ duyệt</option>
            <option value="confirmed">✅ Đã xác nhận</option>
            <option value="completed">🎉 Đã hoàn thành</option>
            <option value="cancelled">❌ Đã hủy</option>
            <option value="no-show">⚠️ Bỏ bom (No-show)</option>
          </select>

          <form onSubmit={handleSearch} className="flex flex-1 sm:w-72 shadow-sm">
            <input type="text" placeholder="Tên, SĐT khách..." value={searchInput} onChange={(e) => setSearchInput(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-l-lg focus:ring-2 focus:ring-blue-200 outline-none"/>
            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-r-lg font-bold transition-colors">Tìm</button>
          </form>
        </div>
      </div>

      {/* ================= BẢNG DANH SÁCH ĐƠN HÀNG ================= */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 flex-1">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-100 text-gray-700 uppercase text-xs font-bold whitespace-nowrap">
              <th className="p-4 border-b">Khách hàng</th>
              <th className="p-4 border-b">Dịch vụ</th>
              <th className="p-4 border-b text-blue-700 bg-blue-50">Thợ Cắt (Stylist)</th>
              <th className="p-4 border-b">Thời gian hẹn</th>
              <th className="p-4 border-b">Ghi chú</th>
              <th className="p-4 border-b w-44 text-center">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="relative">
            {isFetching && (
              <tr className="absolute inset-0 bg-white/60 backdrop-blur-[1px] z-10 flex items-center justify-center">
                <td><p className="font-bold text-blue-600 animate-pulse bg-white px-4 py-2 rounded-full shadow-md">⏳ Đang tải dữ liệu...</p></td>
              </tr>
            )}

            {bookings.length > 0 ? bookings.map((item: any) => {
              const { time, date } = formatDateTime(item.startTime);

              return (
                <tr key={item._id} className="hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-none">
                  
                  {/* Cột 1: Khách hàng */}
                  <td className="p-4">
                    <p className="font-bold text-[#0b2a4a] text-sm truncate max-w-[150px]">{item.user?.name || 'Khách vãng lai'}</p>
                    <p className="text-xs text-gray-500 font-medium mt-0.5">{item.user?.phone || 'Không có SĐT'}</p>
                  </td>

                  {/* Cột 2: Dịch vụ */}
                  <td className="p-4">
                    <p className="font-bold text-[#926533] text-sm truncate max-w-[150px]">{item.service?.name || 'Chưa chọn'}</p>
                    <p className="text-xs text-gray-500 font-medium mt-0.5">{item.service?.price?.toLocaleString()}đ</p>
                  </td>

                  {/* Cột 3: Stylist */}
                  <td className="p-4 bg-blue-50/30">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#0b2a4a] text-white flex items-center justify-center text-xs font-bold flex-shrink-0 shadow-sm border border-[#0b2a4a]/20">
                        {item.stylist?.name?.charAt(0) || 'S'}
                      </div>
                      <span className="font-bold text-[#0b2a4a] text-sm whitespace-nowrap">{item.stylist?.name || 'Chưa xếp thợ'}</span>
                    </div>
                  </td>

                  {/* Cột 4: Thời gian */}
                  <td className="p-4 whitespace-nowrap">
                    <p className="font-black text-red-600 text-sm">{time}</p>
                    <p className="text-[11px] text-gray-500 font-bold uppercase tracking-wider mt-0.5">{date}</p>
                  </td>

                  {/* Cột 5: Ghi chú */}
                  <td className="p-4">
                    <p className="text-xs text-gray-600 font-medium bg-gray-50 p-2 rounded border border-gray-100 line-clamp-2 max-w-[150px] italic" title={item.note}>
                      {item.note || 'Không có ghi chú'}
                    </p>
                  </td>
                  {/* Cột 6: Trạng thái & Hành động */}
                  <td className="p-4 text-center">
                    <select
                      value={item.status}
                      onChange={(e) => handleStatusChange(item._id, e.target.value)}
                      disabled={item.status === 'completed' || item.status === 'cancelled' || isUpdating}
                      className={`text-xs font-bold px-3 py-2 rounded-lg border outline-none cursor-pointer transition-all w-full shadow-sm
                        ${item.status === 'pending' ? 'bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100' : ''}
                        ${item.status === 'confirmed' ? 'bg-[#0b2a4a]/10 text-[#0b2a4a] border-[#0b2a4a]/30 hover:bg-[#0b2a4a]/20' : ''}
                        ${item.status === 'completed' ? 'bg-green-50 text-green-700 border-green-200 cursor-not-allowed opacity-80' : ''}
                        ${item.status === 'cancelled' ? 'bg-gray-100 text-gray-500 border-gray-200 cursor-not-allowed opacity-80' : ''}
                        ${item.status === 'no-show' ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100' : ''}
                      `}
                    >
                      <option value="pending">⏳ Chờ duyệt</option>
                      <option value="confirmed">✅ Đã xác nhận</option>
                      <option value="completed">🎉 Hoàn thành</option>
                      <option value="cancelled">❌ Đã hủy</option>
                      <option value="no-show">⚠️ Khách bỏ bom</option>
                    </select>
                  </td>
                </tr>
              );
            }) : (
              // Bảng Trống
              <tr>
                <td colSpan={6} className="py-20 text-center">
                  <p className="text-4xl mb-4 opacity-50">📅</p>
                  <p className="text-gray-500 font-bold text-sm">Không tìm thấy đơn đặt lịch nào phù hợp!</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {/* ================= 4. PHÂN TRANG ================= */}
      {pagination.totalPages > 1 && (
        <div className="flex justify-between items-center mt-6 pt-6 border-t border-gray-100">
          <p className="text-xs text-gray-500 font-medium hidden sm:block">
            Hiển thị trang <span className="font-bold text-[#0b2a4a]">{page}</span> trên tổng số <span className="font-bold text-[#0b2a4a]">{pagination.totalPages}</span> trang
          </p>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-center">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-bold text-[#0b2a4a] hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              ← Trước
            </button>
            
            <span className="text-sm font-bold text-[#0b2a4a] px-4 bg-gray-50 py-2 rounded-lg border border-gray-100 sm:hidden">
              {page} / {pagination.totalPages}
            </span>

            <button
              onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
              disabled={page === pagination.totalPages}
              className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-bold text-[#0b2a4a] hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Sau →
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

