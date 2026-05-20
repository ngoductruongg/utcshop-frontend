import { Link } from 'react-router-dom';
import { useGetAllOrdersQuery } from '../../Api/orderApi';
import { useGetBookingsQuery } from '../../Api/bookingApi'; 
import { ResponsiveContainer, ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

export default function Dashboard() {
  const { data: orderData, isLoading: isLoadingOrders } = useGetAllOrdersQuery();
  const { data: bookingData, isLoading: isLoadingBookings } = useGetBookingsQuery();

  if (isLoadingOrders || isLoadingBookings) return <div className="min-h-[50vh] flex items-center justify-center font-bold text-[#0b2a4a] animate-pulse uppercase tracking-widest text-sm sm:text-base">⏳ Đang phân tích dữ liệu kinh doanh...</div>;

  const orders = orderData?.data || [];
  const bookings = Array.isArray(bookingData) ? bookingData : (bookingData?.data || []);

  const today = new Date();
  const currentYear = today.getFullYear();
  const todayString = today.toISOString().split('T')[0];

  // ==========================================
  // KPI ĐƠN HÀNG (Sản phẩm)
  // ==========================================
  const totalOrders = orders.length;
  const totalOrderRevenue = orders
    .filter((order: any) => order.status === 'Hoàn thành')
    .reduce((sum: number, order: any) => sum + order.totalPrice, 0);
  const pendingOrders = orders.filter((order: any) => order.status === 'Chờ thanh toán' || order.status === 'Chờ xác nhận').length;
  const cancelledOrders = orders.filter((order: any) => order.status === 'Đã hủy').length;
  const recentOrders = orders.slice(0, 5);

  // ==========================================
  // THUẬT TOÁN TÌM TOP SẢN PHẨM BÁN CHẠY NHẤT
  // ==========================================
  const productStats: Record<string, { name: string, image: string, totalSold: number, revenue: number }> = {};

  orders.filter((order: any) => order.status === 'Hoàn thành').forEach((order: any) => {
    order.items?.forEach((item: any) => {
      const prodId = item.product?._id;
      if (prodId) {
        if (!productStats[prodId]) {
          productStats[prodId] = {
            name: item.product.name,
            image: item.product.image,
            totalSold: 0,
            revenue: 0
          };
        }
        productStats[prodId].totalSold += item.quantity;
        productStats[prodId].revenue += (item.price * item.quantity);
      }
    });
  });

  // Chuyển object thành mảng, sắp xếp theo số lượng bán giảm dần, lấy top 5
  const topProducts = Object.values(productStats)
    .sort((a, b) => b.totalSold - a.totalSold)
    .slice(0, 5);

  // ==========================================
  // KPI ĐẶT LỊCH (Dịch vụ)
  // ==========================================
  const totalBookings = bookings.length;
  
  const totalBookingRevenue = bookings
    .filter((booking: any) => ['Hoàn thành', 'Đã hoàn thành', 'completed', 'Thành công', 'Đã cắt'].includes(booking.status))
    .reduce((sum: number, booking: any) => {
      const price = booking.totalPrice || booking.price || booking.service?.price || 0;
      return sum + price;
    }, 0);

  const bookingsToday = bookings.filter((booking: any) => {
     if(!booking.date) return false;
     return new Date(booking.date).toISOString().split('T')[0] === todayString;
  }).length;
  
  const cancelledBookings = bookings.filter((booking: any) => ['Đã hủy', 'Hủy', 'cancelled'].includes(booking.status)).length;

  // ==========================================
  // DATA BIỂU ĐỒ
  // ==========================================
  const monthlyData = Array.from({ length: 12 }, (_, i) => ({
    name: `T${i + 1}`,
    DoanhThuDonHang: 0,
    SoDonHang: 0,
    DoanhThuDatLich: 0,
    SoDatLich: 0,
  }));

  orders.forEach((order: any) => {
    const date = new Date(order.createdAt);
    if (date.getFullYear() === currentYear) {
      const monthIndex = date.getMonth();
      monthlyData[monthIndex].SoDonHang += 1;
      if (order.status === 'Hoàn thành') {
        monthlyData[monthIndex].DoanhThuDonHang += order.totalPrice; 
      }
    }
  });

  bookings.forEach((booking: any) => {
    const date = new Date(booking.createdAt || booking.date);
    if (date.getFullYear() === currentYear) {
      const monthIndex = date.getMonth();
      monthlyData[monthIndex].SoDatLich += 1;
      if (['Hoàn thành', 'Đã hoàn thành', 'completed', 'Thành công', 'Đã cắt'].includes(booking.status)) {
        const price = booking.totalPrice || booking.price || booking.service?.price || 0;
        monthlyData[monthIndex].DoanhThuDatLich += price; 
      }
    }
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto space-y-10">
      
      {/* HEADER & TỔNG DOANH THU TOÀN TIỆM */}
      <div className="bg-[#0b2a4a] rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight mb-2 uppercase border-l-4 border-[#F5D580] pl-4">
              Báo Cáo Kinh Doanh {currentYear}
            </h1>
            <p className="text-blue-200 font-medium pl-5 text-sm sm:text-base">Tổng quan hiệu quả hoạt động của hệ thống UTCSHOP</p>
          </div>
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-5 sm:p-6 rounded-2xl w-full lg:w-auto text-left lg:text-right shadow-inner">
            <p className="text-blue-200 font-bold text-[11px] sm:text-xs tracking-widest uppercase mb-1.5 flex items-center lg:justify-end gap-2">
              <span className="w-2 h-2 rounded-full bg-[#F5D580] animate-pulse"></span>
              TỔNG THU DỊCH VỤ & SẢN PHẨM
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#F5D580] to-[#cca352] drop-shadow-sm">
              {(totalOrderRevenue + totalBookingRevenue).toLocaleString()} đ
            </h2>
          </div>
        </div>
        <div className="absolute -right-10 -bottom-20 text-[200px] opacity-[0.03] pointer-events-none rotate-12 filter blur-[2px]">✂️</div>
        <div className="absolute -left-10 top-10 text-[100px] opacity-[0.02] pointer-events-none -rotate-12">💈</div>
      </div>

      {/* ============================================== */}
      {/* PHẦN 1: THỐNG KÊ DỊCH VỤ (ĐẶT LỊCH) */}
      {/* ============================================== */}
      <section className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xl">✂️</div>
          <h2 className="text-xl font-black text-[#0b2a4a] uppercase tracking-widest">Mảng Dịch Vụ Cắt Tóc</h2>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          {/* Cột Trái: 4 Thẻ KPI */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-4">
            <div className="bg-gray-50 border border-gray-100 rounded-2xl p-5 hover:shadow-md transition-shadow relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-[#3b82f6]"></div>
              <p className="text-gray-500 font-bold text-[11px] uppercase tracking-wider mb-2">Tổng Lượt Đặt</p>
              <h3 className="text-3xl font-black text-[#0b2a4a] group-hover:scale-105 transition-transform origin-left">{totalBookings} <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">khách</span></h3>
            </div>
            
            <div className="bg-gray-50 border border-gray-100 rounded-2xl p-5 hover:shadow-md transition-shadow relative overflow-hidden group">
               <div className="absolute top-0 left-0 w-1.5 h-full bg-[#10b981]"></div>
               <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-green-100 px-2 py-1 rounded-full border border-green-200">
                 <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span></span>
                 <span className="text-[9px] font-black text-green-700 tracking-wider">HÔM NAY</span>
               </div>
              <p className="text-gray-500 font-bold text-[11px] uppercase tracking-wider mb-2">Lịch Hôm Nay</p>
              <h3 className="text-3xl font-black text-[#0b2a4a] group-hover:scale-105 transition-transform origin-left">{bookingsToday} <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">lịch</span></h3>
            </div>

            <div className="bg-gray-50 border border-gray-100 rounded-2xl p-5 hover:shadow-md transition-shadow relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-[#f59e0b]"></div>
              <p className="text-gray-500 font-bold text-[11px] uppercase tracking-wider mb-2">Doanh thu Dịch vụ</p>
              <h3 className="text-2xl font-black text-[#f59e0b] group-hover:scale-105 transition-transform origin-left">{totalBookingRevenue.toLocaleString()} đ</h3>
            </div>

            <div className="bg-gray-50 border border-gray-100 rounded-2xl p-5 hover:shadow-md transition-shadow relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-[#ef4444]"></div>
              <p className="text-gray-500 font-bold text-[11px] uppercase tracking-wider mb-2">Khách Hủy Lịch</p>
              <h3 className="text-3xl font-black text-red-500 group-hover:scale-105 transition-transform origin-left">{cancelledBookings} <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">lịch</span></h3>
            </div>
          </div>

          {/* Cột Phải: Biểu đồ Dịch vụ */}
          <div className="xl:col-span-3 bg-gray-50 rounded-2xl border border-gray-100 p-4 sm:p-6 flex flex-col">
            <h3 className="text-sm font-black text-[#0b2a4a] uppercase tracking-wider mb-6 flex items-center gap-2">
              📉 Biểu đồ Doanh thu Dịch vụ
            </h3>
            <div className="flex-1 min-h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={monthlyData} margin={{ top: 10, right: 0, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 11, fontWeight: 'bold'}} dy={10} />
                  <YAxis yAxisId="left" tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`} axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 11}} />
                  <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 11}} />
                  <Tooltip 
                    cursor={{fill: '#f3f4f6'}}
                    formatter={(value: number, name: string) => {
                      if (name === 'DoanhThuDatLich') return [`${value.toLocaleString()} đ`, 'Doanh Thu Dịch Vụ'];
                      return [value, 'Số Khách Làm Dịch Vụ'];
                    }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                  />
                  <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase' }} />
                  <Bar yAxisId="left" dataKey="DoanhThuDatLich" name="DoanhThuDatLich" fill="#0b2a4a" radius={[6, 6, 0, 0]} barSize={35} />
                  <Line yAxisId="right" type="monotone" dataKey="SoDatLich" name="SoDatLich" stroke="#F5D580" strokeWidth={4} dot={{ r: 5, fill: '#fff', strokeWidth: 2, stroke: '#F5D580' }} activeDot={{ r: 7 }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================== */}
      {/* PHẦN 2: THỐNG KÊ SẢN PHẨM (ĐƠN HÀNG) */}
      {/* ============================================== */}
      <section className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center text-xl">🧴</div>
          <h2 className="text-xl font-black text-[#0b2a4a] uppercase tracking-widest">Mảng Bán Sản Phẩm</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-gradient-to-br from-[#0b2a4a] to-[#1a4a7c] rounded-2xl p-5 text-white shadow-lg relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 text-6xl opacity-10 group-hover:scale-110 transition-transform">📦</div>
            <p className="text-blue-200 font-bold text-[10px] uppercase tracking-widest mb-2">Tổng Đơn Hàng</p>
            <h3 className="text-3xl font-black">{totalOrders}</h3>
          </div>
          
          <div className="bg-gradient-to-br from-[#926533] to-[#cca352] rounded-2xl p-5 text-white shadow-lg relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 text-6xl opacity-10 group-hover:scale-110 transition-transform">💰</div>
            <p className="text-yellow-100 font-bold text-[10px] uppercase tracking-widest mb-2">Doanh Thu Bán Lẻ</p>
            <h3 className="text-2xl font-black">{totalOrderRevenue.toLocaleString()} đ</h3>
          </div>

          <div className="bg-gradient-to-br from-gray-700 to-gray-800 rounded-2xl p-5 text-white shadow-lg relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 text-6xl opacity-10 group-hover:scale-110 transition-transform">⏳</div>
            <p className="text-gray-300 font-bold text-[10px] uppercase tracking-widest mb-2">Đơn Đang Xử Lý</p>
            <h3 className="text-3xl font-black">{pendingOrders}</h3>
          </div>

          <div className="bg-gradient-to-br from-red-600 to-red-700 rounded-2xl p-5 text-white shadow-lg relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 text-6xl opacity-10 group-hover:scale-110 transition-transform">🗑️</div>
            <p className="text-red-200 font-bold text-[10px] uppercase tracking-widest mb-2">Đơn Bị Hủy</p>
            <h3 className="text-3xl font-black">{cancelledOrders}</h3>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Biểu đồ Sản phẩm */}
          <div className="lg:col-span-2 bg-gray-50 rounded-2xl border border-gray-100 p-4 sm:p-6 flex flex-col">
            <h3 className="text-sm font-black text-[#0b2a4a] uppercase tracking-wider mb-6 flex items-center gap-2">
              📉 Biểu đồ Doanh thu Sản Phẩm
            </h3>
            <div className="flex-1 min-h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={monthlyData} margin={{ top: 10, right: 0, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 11, fontWeight: 'bold'}} dy={10} />
                  <YAxis yAxisId="left" tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`} axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 11}} />
                  <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 11}} />
                  <Tooltip 
                    cursor={{fill: '#f3f4f6'}}
                    formatter={(value: number, name: string) => {
                      if (name === 'DoanhThuDonHang') return [`${value.toLocaleString()} đ`, 'Doanh Thu Bán Lẻ'];
                      return [value, 'Số Lượng Đơn'];
                    }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                  />
                  <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase' }} />
                  <Bar yAxisId="left" dataKey="DoanhThuDonHang" name="DoanhThuDonHang" fill="#926533" radius={[6, 6, 0, 0]} barSize={35} />
                  <Line yAxisId="right" type="monotone" dataKey="SoDonHang" name="SoDonHang" stroke="#0b2a4a" strokeWidth={4} dot={{ r: 5, fill: '#fff', strokeWidth: 2, stroke: '#0b2a4a' }} activeDot={{ r: 7 }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 📍 BẢNG XẾP HẠNG SẢN PHẨM BÁN CHẠY NHẤT */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col h-full overflow-hidden relative">
             <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#F5D580] to-[#cca352]"></div>
             <div className="px-5 py-4 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
                <span className="text-xl">🏆</span>
                <h2 className="text-sm font-black text-[#0b2a4a] uppercase tracking-wider">Top Sản Phẩm Bán Chạy</h2>
             </div>
             
             <div className="p-4 flex-1 overflow-y-auto custom-scrollbar">
                <div className="space-y-3">
                  {topProducts.length === 0 ? (
                    <p className="text-center text-gray-500 py-10 text-xs font-bold uppercase tracking-widest opacity-50">Chưa có dữ liệu</p>
                  ) : (
                    topProducts.map((prod: any, index: number) => (
                      <div key={index} className="flex items-center gap-3 p-3 hover:bg-orange-50/50 rounded-xl transition border border-gray-100 relative group">
                        
                        {/* Huy hiệu Top 1, 2, 3 */}
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 ${
                          index === 0 ? 'bg-[#F5D580] text-[#0b2a4a] shadow-sm' : 
                          index === 1 ? 'bg-gray-200 text-gray-600' : 
                          index === 2 ? 'bg-orange-200 text-orange-800' : 
                          'bg-gray-50 text-gray-400 border border-gray-200'
                        }`}>
                          #{index + 1}
                        </div>

                        <img src={prod.image || 'https://via.placeholder.com/40'} alt={prod.name} className="w-12 h-12 rounded-lg object-cover border border-gray-200 bg-white shrink-0"/>
                        
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-xs text-[#0b2a4a] line-clamp-2 leading-tight mb-1" title={prod.name}>{prod.name}</p>
                          <div className="flex items-center gap-3 text-[10px] font-black">
                            <span className="text-[#926533]">Đã bán: {prod.totalSold}</span>
                            <span className="text-gray-300">|</span>
                            <span className="text-red-500">{prod.revenue.toLocaleString()}đ</span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
             </div>
          </div>

        </div>
      </section>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { height: 4px; width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 8px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
      `}</style>

    </div>
  );
}