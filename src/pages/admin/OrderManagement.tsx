import { useState } from 'react'; 
import Swal from 'sweetalert2';
import { useGetAllOrdersQuery, useUpdateOrderStatusMutation } from '../../Api/orderApi';

const statusColors: any = {
  'Chờ thanh toán': 'bg-orange-50 text-orange-700 border-orange-200',
  'Chờ xác nhận': 'bg-blue-50 text-blue-700 border-blue-200',
  'Đang giao': 'bg-purple-50 text-purple-700 border-purple-200',
  'Hoàn thành': 'bg-green-50 text-green-700 border-green-200',
  'Đã hủy': 'bg-red-50 text-red-700 border-red-200',
};

const STATUS_OPTIONS = ['Chờ thanh toán', 'Chờ xác nhận', 'Đang giao', 'Hoàn thành', 'Đã hủy'];

export default function OrderManagement() {
  const { data: orderData, isLoading } = useGetAllOrdersQuery();
  const [updateStatus, { isLoading: isUpdating }] = useUpdateOrderStatusMutation();

  const [filterStatus, setFilterStatus] = useState('Tất cả');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  if (isLoading) return <div className="min-h-[50vh] flex items-center justify-center font-bold text-[#0b2a4a] animate-pulse uppercase tracking-widest text-sm sm:text-base">⏳ Đang tải danh sách đơn hàng...</div>;

  const orders = orderData?.data || [];

  const filteredOrders = orders.filter((order: any) => {
    const matchStatus = filterStatus === 'Tất cả' || order.status === filterStatus;
    const searchString = searchTerm.toLowerCase();
    const matchSearch = order._id.toLowerCase().includes(searchString) || 
                        order.phone?.includes(searchString) || 
                        (order.user?.name || order.name || '').toLowerCase().includes(searchString);
    return matchStatus && matchSearch;       
  });

  const handleStatusChange = (orderId: string, newStatus: string) => {
    Swal.fire({
      title: 'Xác nhận thay đổi?', text: `Chuyển đơn hàng sang: "${newStatus}"`, icon: 'question', showCancelButton: true, confirmButtonColor: '#0b2a4a', cancelButtonColor: '#d33', confirmButtonText: 'Đồng ý', cancelButtonText: 'Hủy bỏ', customClass: { popup: 'rounded-2xl' }
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await updateStatus({ id: orderId, status: newStatus }).unwrap();
          Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Cập nhật thành công!', showConfirmButton: false, timer: 1500 });
        } catch (error) {
          Swal.fire({ icon: 'error', title: 'Lỗi', text: 'Cập nhật thất bại. Vui lòng thử lại!', customClass: { popup: 'rounded-2xl' } });
        }
      }
    });
  };

  const handleViewDetails = (order: any) => { setSelectedOrder(order); setIsModalOpen(true); };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0b2a4a] uppercase tracking-widest border-l-4 border-[#926533] pl-3">Quản Lý Đơn Hàng</h1>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <div className="flex items-center bg-white px-4 py-2.5 rounded-xl border border-gray-200 shadow-sm w-full sm:w-56">
            <span className="text-gray-400 mr-2">🔍</span>
            <input type="text" placeholder="Mã đơn, Tên, SĐT..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-transparent outline-none text-sm font-medium text-[#0b2a4a]" />
          </div>

          <div className="flex items-center gap-3 bg-white px-4 py-2.5 rounded-xl border border-gray-100 w-full sm:w-auto shadow-sm">
            <span className="font-bold text-[#0b2a4a] text-xs uppercase">Lọc:</span>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="font-bold text-sm bg-gray-50 border outline-none rounded-lg px-2 py-1">
              <option value="Tất cả">Tất cả</option>
              {STATUS_OPTIONS.map(status => <option key={status} value={status}>{status}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden relative">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-[#0b2a4a] text-white text-[10px] sm:text-xs uppercase tracking-widest">
                <th className="p-4 font-bold rounded-tl-2xl whitespace-nowrap min-w-[120px]">Mã Đơn / Ngày</th>
                <th className="p-4 font-bold min-w-[200px]">Khách hàng</th>
                <th className="p-4 font-bold whitespace-nowrap text-center">Sản phẩm</th>
                <th className="p-4 font-bold whitespace-nowrap">Tổng tiền</th>
                <th className="p-4 font-bold text-center whitespace-nowrap">Thanh toán</th>
                <th className="p-4 font-bold text-center rounded-tr-2xl w-48 whitespace-nowrap">Trạng thái xử lý</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center"><p className="text-4xl mb-4 opacity-50">📭</p><p className="text-gray-500 font-bold text-sm">Không tìm thấy đơn hàng nào!</p></td>
                </tr>
              ) : (
                filteredOrders.map((order: any) => (
                  <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4 whitespace-nowrap">
                      <span className="font-black text-[#926533] uppercase text-xs">#{order._id.substring(order._id.length - 6)}</span>
                      <p className="text-[11px] text-gray-500 font-bold mt-1 tracking-wider">{new Date(order.createdAt).toLocaleDateString('vi-VN')}</p>
                    </td>
                    <td className="p-4">
                      <p className="font-bold text-[#0b2a4a] text-sm truncate max-w-[200px]">{order.user?.name || order.name || 'Khách Vãng Lai'}</p>
                      <div className="flex flex-col gap-0.5 mt-1">
                        <p className="text-[11px] text-gray-600 font-medium">📞 {order.phone}</p>
                        <p className="text-[11px] text-gray-500 truncate max-w-[200px]" title={order.shippingAddress}>📍 {order.shippingAddress}</p>
                      </div>
                    </td>
                    <td className="p-4 whitespace-nowrap text-center">
                      <button onClick={() => handleViewDetails(order)} className="bg-blue-50 text-blue-600 border border-blue-200 px-3 py-1.5 rounded-lg text-[11px] font-black uppercase mx-auto shadow-sm">👁️ Xem {order.items.length} món</button>
                    </td>
                    <td className="p-4 whitespace-nowrap font-black text-red-600">{order.totalPrice.toLocaleString()} đ</td>
                    <td className="p-4 whitespace-nowrap text-center">
                      <span className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase border ${order.paymentMethod === 'Chuyển khoản' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-gray-50 text-gray-600 border-gray-200'}`}>{order.paymentMethod}</span>
                    </td>
                    <td className="p-4 text-center">
                      <select 
                        value={order.status}
                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                        disabled={isUpdating || order.status === 'Đã hủy' || order.status === 'Hoàn thành'}
                        className={`font-bold text-xs rounded-lg px-3 py-2 border outline-none cursor-pointer w-full text-center appearance-none ${statusColors[order.status]} hover:brightness-95 disabled:opacity-60`}
                      >
                        {STATUS_OPTIONS.filter(status => !((order.paymentMethod === 'Tiền mặt' || order.paymentMethod === 'COD') && status === 'Chờ thanh toán')).map(status => (
                            <option key={status} value={status} className="bg-white text-gray-800 text-left">{status}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && selectedOrder && (
        <div className="fixed inset-0 bg-[#0b2a4a]/60 z-[60] flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden border border-gray-100 flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <div>
                <h2 className="text-xl font-black text-[#0b2a4a] uppercase">🧾 Chi tiết đơn hàng</h2>
                <p className="text-xs text-[#926533] font-black mt-1 uppercase">MÃ ĐƠN: #{selectedOrder._id.substring(selectedOrder._id.length - 6).toUpperCase()}</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="w-8 h-8 rounded-full border flex items-center justify-center text-xl font-bold">&times;</button>
            </div>
            <div className="p-6 overflow-y-auto custom-scrollbar flex-1 bg-white">
              <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100 mb-6">
                <h3 className="text-[11px] font-black text-blue-800 uppercase mb-3 border-b pb-2">Thông tin giao hàng</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-700">
                  <p><span className="font-bold text-gray-500">Khách hàng:</span> {selectedOrder.user?.name || selectedOrder.name || 'Khách Vãng Lai'}</p>
                  <p><span className="font-bold text-gray-500">Số điện thoại:</span> {selectedOrder.phone}</p>
                  <p className="sm:col-span-2"><span className="font-bold text-gray-500">Địa chỉ:</span> {selectedOrder.shippingAddress}</p>
                </div>
              </div>
              <h3 className="text-[11px] font-black text-gray-500 uppercase tracking-widest mb-3 pl-1">Sản phẩm đã đặt</h3>
              <div className="space-y-3">
                {selectedOrder.items?.map((item: any, index: number) => (
                  <div key={index} className="flex items-center gap-4 bg-gray-50 p-3 rounded-xl border border-gray-100">
                    <img src={item.product?.image || 'https://via.placeholder.com/60'} alt="Sản phẩm" className="w-16 h-16 object-cover rounded-lg border bg-white"/>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-[#0b2a4a] text-sm line-clamp-1">{item.product?.name || 'Sản phẩm đã bị xóa'}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-red-600 text-sm">{(item.price || 0).toLocaleString()}đ</p>
                      <p className="text-xs font-bold text-gray-500 mt-1">x {item.quantity}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-4 border-t border-dashed flex justify-end">
                <div className="text-right">
                  <p className="text-xs font-bold text-gray-500 mb-1 uppercase">Tổng thanh toán</p>
                  <p className="text-2xl font-black text-red-600">{selectedOrder.totalPrice.toLocaleString()} VNĐ</p>
                </div>
              </div>
            </div>
            <div className="p-4 border-t bg-gray-50 flex justify-end">
               <button onClick={() => setIsModalOpen(false)} className="px-6 py-2.5 bg-[#0b2a4a] text-white font-bold rounded-xl text-xs uppercase">Đóng hóa đơn</button>
            </div>
          </div>
        </div>
      )}
      <style>{`.animate-fade-in { animation: fadeIn 0.2s ease-out forwards; } .custom-scrollbar::-webkit-scrollbar { height: 6px; width: 6px; } .custom-scrollbar::-webkit-scrollbar-track { background: transparent; } .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 8px; }`}</style>
    </div>
  );
}