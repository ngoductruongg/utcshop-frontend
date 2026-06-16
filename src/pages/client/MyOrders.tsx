import { useState } from 'react';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useGetMyOrdersQuery, useUpdateOrderStatusMutation, useConfirmReceiveOrderMutation } from '../../Api/orderApi';

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('vi-VN', {
    hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric'
  });
};

const statusConfig: any = {
  'Chờ thanh toán': 'bg-orange-50 text-orange-600 border-orange-200',
  'Chờ xác nhận': 'bg-blue-50 text-blue-600 border-blue-200',
  'Đang giao': 'bg-purple-50 text-purple-600 border-purple-200',
  'Hoàn thành': 'bg-green-50 text-green-600 border-green-200',
  'Đã hủy': 'bg-red-50 text-red-600 border-red-200',
};

const filterOptions = ['Tất cả', 'Chờ thanh toán', 'Chờ xác nhận', 'Đang giao', 'Hoàn thành', 'Đã hủy'];

export default function MyOrders() {
  const { data: orderData, isLoading } = useGetMyOrdersQuery();
  const [updateOrderStatus, { isLoading: isUpdating }] = useUpdateOrderStatusMutation();
  
  // 📍 KHAI BÁO HOOK MỚI
  const [confirmReceive, { isLoading: isConfirming }] = useConfirmReceiveOrderMutation();

  const [activeFilter, setActiveFilter] = useState('Tất cả');

  const orders = orderData?.data || [];

  const filteredOrders = activeFilter === 'Tất cả' 
    ? orders 
    : orders.filter((order: any) => order.status === activeFilter);

  const handleCancelOrder = (orderId: string) => {
    Swal.fire({
      title: 'Hủy đơn hàng này?',
      text: 'Bạn có chắc chắn muốn hủy đơn hàng? Hành động này không thể hoàn tác.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#0b2a4a',
      confirmButtonText: 'Đồng ý hủy',
      cancelButtonText: 'Không, giữ lại',
      customClass: { popup: 'rounded-3xl' }
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await updateOrderStatus({ id: orderId, status: 'Đã hủy' }).unwrap();
          Swal.fire({
            toast: true, position: 'top-end', icon: 'success',
            title: 'Hủy đơn hàng thành công!',
            showConfirmButton: false, timer: 2000,
          });
        } catch (error) {
          Swal.fire({
            icon: 'error', title: 'Thất bại!',
            text: 'Không thể hủy đơn hàng lúc này. Vui lòng liên hệ Hotline.',
            confirmButtonColor: '#0b2a4a', customClass: { popup: 'rounded-3xl' }
          });
        }
      }
    });
  };

  // 📍 HÀM XỬ LÝ KHÁCH BẤM ĐÃ NHẬN HÀNG
  const handleConfirmReceive = (orderId: string) => {
    Swal.fire({
      title: 'Xác nhận nhận hàng?',
      text: 'Vui lòng chỉ xác nhận khi bạn đã nhận được hàng và hài lòng với sản phẩm nhé!',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#10b981', // Màu xanh lá
      cancelButtonColor: '#9ca3af',
      confirmButtonText: 'Đã nhận được hàng',
      cancelButtonText: 'Chưa nhận được',
      customClass: { popup: 'rounded-3xl' }
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await confirmReceive(orderId).unwrap();
          Swal.fire({
            icon: 'success',
            title: 'Tuyệt vời!',
            text: 'Cảm ơn bạn đã mua sắm tại UTC Shop. Chúc bạn một ngày tốt lành!',
            confirmButtonColor: '#0b2a4a',
            customClass: { popup: 'rounded-3xl' }
          });
        } catch (error) {
          Swal.fire({
            icon: 'error', title: 'Thất bại!',
            text: 'Có lỗi xảy ra, không thể xác nhận lúc này.',
            confirmButtonColor: '#0b2a4a', customClass: { popup: 'rounded-3xl' }
          });
        }
      }
    });
  };

  if (isLoading) {
    return <div className="min-h-[60vh] flex items-center justify-center text-[#926533] font-bold animate-pulse uppercase tracking-widest">📦 Đang tải lịch sử đơn hàng...</div>;
  }

  return (
    <div className="bg-gray-50 min-h-screen py-10 sm:py-16">
      
      <style>{`
        @keyframes traky-gradient { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }
        .text-gold-gradient { background: linear-gradient(90deg, #926533 0%, #F5D580 50%, #926533 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; display: inline-block; }
        .btn-gold-gradient { background: linear-gradient(90deg, #926533 0%, #F5D580 50%, #926533 100%); background-size: 400% 400%; animation: traky-gradient 8s ease infinite; color: #000 !important; transition: all 0.3s ease; }
        .btn-gold-gradient:hover { background: #000; color: #F5D580 !important; animation: none; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(15px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in { animation: fadeIn 0.5s ease-out forwards; }
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-6 border-b-2 border-gray-200 pb-4 flex items-center gap-3">
          <span className="text-3xl sm:text-4xl">📦</span>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-black uppercase tracking-widest text-gold-gradient mt-1">
            Lịch Sử Mua Hàng
          </h1>
        </div>

        {orders.length > 0 && (
          <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-4 mb-6 hide-scrollbar">
            {filterOptions.map(status => (
              <button
                key={status}
                onClick={() => setActiveFilter(status)}
                className={`whitespace-nowrap px-5 py-2.5 rounded-full font-bold text-xs sm:text-sm transition-all duration-300 border ${
                  activeFilter === status
                    ? 'bg-[#0b2a4a] text-[#F5D580] border-[#0b2a4a] shadow-md'
                    : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-100 hover:text-[#0b2a4a]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        )}

        {orders.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-gray-100 animate-fade-in">
            <div className="w-32 h-32 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6"><span className="text-6xl opacity-50">🛍️</span></div>
            <p className="text-[#0b2a4a] font-black text-xl mb-2 uppercase tracking-wide">Chưa có đơn hàng nào!</p>
            <p className="text-gray-500 font-medium text-sm mb-8">Bạn chưa thực hiện giao dịch nào trên hệ thống của chúng tôi.</p>
            <Link to="/products" className="btn-gold-gradient px-8 py-3.5 rounded-xl font-black uppercase tracking-widest text-xs inline-block shadow-md">Mua sắm ngay</Link>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-gray-100 animate-fade-in">
            <span className="text-5xl opacity-50 mb-4 block">🔍</span>
            <p className="text-[#0b2a4a] font-black text-lg uppercase tracking-wide">Không tìm thấy đơn hàng</p>
            <p className="text-gray-500 font-medium text-sm mt-2">Không có đơn hàng nào ở trạng thái "{activeFilter}".</p>
            <button onClick={() => setActiveFilter('Tất cả')} className="mt-6 text-[#926533] font-bold text-sm border border-[#926533] px-6 py-2 rounded-full hover:bg-[#926533] hover:text-white transition-colors">Xem tất cả đơn hàng</button>
          </div>
        ) : (
          <div className="space-y-6 sm:space-y-8">
            {filteredOrders.map((order: any, index: number) => {
              
              const canCancel = order.status === 'Chờ xác nhận' || order.status === 'Chờ thanh toán';
              // 📍 THÊM ĐIỀU KIỆN XÁC NHẬN NHẬN HÀNG
              const canConfirm = order.status === 'Đang giao';

              return (
                <div key={order._id} className="bg-white rounded-3xl shadow-lg shadow-gray-200/50 border border-gray-100 overflow-hidden animate-fade-in flex flex-col" style={{ animationDelay: `${index * 0.1}s` }}>
                  
                  <div className="bg-[#0b2a4a] px-6 py-5 flex flex-col sm:flex-row justify-between sm:items-center gap-4 relative overflow-hidden">
                    <div className="absolute inset-0 opacity-10 pointer-events-none">
                      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="a" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M0 40L40 0H20L0 20M40 40V20L20 40" stroke="#ffffff" strokeWidth="2" fill="none"/></pattern></defs><rect width="100%" height="100%" fill="url(#a)"/></svg>
                    </div>
                    
                    <div className="relative z-10">
                      <p className="text-[11px] font-bold text-[#F5D580] uppercase tracking-widest mb-1">Mã Đơn Hàng</p>
                      <p className="text-lg font-black text-white tracking-wider">#{order._id.substring(order._id.length - 6).toUpperCase()}</p>
                      <p className="text-[12px] text-gray-300 mt-1 flex items-center gap-1.5"><span>🕒</span> {formatDate(order.createdAt)}</p>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-3 relative z-10">
                      <span className="text-[10px] sm:text-[11px] font-black text-[#0b2a4a] uppercase tracking-widest px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#F5D580] to-[#cca352] shadow-sm">{order.paymentMethod}</span>
                      <span className={`text-[10px] sm:text-[11px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border ${statusConfig[order.status] || 'bg-gray-100 text-gray-600 border-gray-200'}`}>{order.status}</span>
                    </div>
                  </div>

                  <div className="p-6 space-y-4 flex-1">
                    {order.items.map((item: any, idx: number) => (
                      <div key={idx} className="flex items-center gap-4 sm:gap-6 group">
                        <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-tr from-gray-100 to-white rounded-xl p-1.5 border border-gray-100 shrink-0">
                          <img src={item.product?.image || 'https://via.placeholder.com/150'} className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300" alt="Product"/>
                        </div>
                        <div className="flex-1 min-w-0">
                          <Link to={item.product?._id ? `/products/${item.product._id}` : '#'}>
                            <p className="font-black text-[#0b2a4a] text-sm sm:text-base line-clamp-2 hover:text-[#926533] transition-colors leading-snug">{item.product?.name || 'Sản phẩm đã bị xóa'}</p>
                          </Link>
                          <p className="text-[13px] text-gray-500 font-bold mt-1 uppercase tracking-wider">Số lượng: <span className="text-gray-900">{item.quantity}</span></p>
                        </div>
                        <p className="font-black text-red-600 text-sm sm:text-lg whitespace-nowrap">{(item.price * item.quantity).toLocaleString()}đ</p>
                      </div>
                    ))}
                  </div>

                  <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex flex-col sm:flex-row justify-between sm:items-center gap-4 shrink-0">
                    
                    <div className="w-full sm:w-auto flex gap-2 flex-wrap">
                      {/* NÚT HỦY ĐƠN */}
                      {canCancel && (
                        <button onClick={() => handleCancelOrder(order._id)} disabled={isUpdating} className="flex-1 sm:flex-none text-[11px] sm:text-xs font-black uppercase tracking-widest text-red-500 hover:text-white hover:bg-red-500 px-5 py-2.5 rounded-xl transition-all border border-red-200 hover:border-red-500 disabled:opacity-50 flex items-center justify-center gap-1.5">
                          {isUpdating ? <span className="animate-pulse">Đang xử lý...</span> : '🗑️ Hủy đơn hàng'}
                        </button>
                      )}

                      {/* 📍 NÚT ĐÃ NHẬN HÀNG */}
                      {canConfirm && (
                        <button onClick={() => handleConfirmReceive(order._id)} disabled={isConfirming} className="flex-1 sm:flex-none text-[11px] sm:text-xs font-black uppercase tracking-widest text-white bg-green-500 hover:bg-green-600 px-5 py-2.5 rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-1.5">
                          {isConfirming ? <span className="animate-pulse">Đang xử lý...</span> : '✅ Đã nhận được hàng'}
                        </button>
                      )}
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
                      <span className="text-[11px] sm:text-xs font-black text-gray-400 uppercase tracking-widest">Tổng Thanh Toán</span>
                      <span className="text-2xl sm:text-3xl font-black text-red-600 drop-shadow-sm">{order.totalPrice.toLocaleString()} đ</span>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}