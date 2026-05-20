import { useState } from 'react';
import Swal from 'sweetalert2';
import { useGetProductsQuery } from '../../Api/productApi';
import { useCreateOrderMutation } from '../../Api/orderApi';

export default function POS() {
  const { data: productData, isLoading } = useGetProductsQuery();
  const [createOrder, { isLoading: isCreating }] = useCreateOrderMutation();

  const [cart, setCart] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Tiền mặt');

  // Lấy danh sách sản phẩm an toàn
  const products = Array.isArray(productData) 
    ? productData 
    : (productData?.data?.docs || productData?.data || productData?.products || []);
  
  const filteredProducts = products.filter((p: any) => 
    p?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const addToCart = (product: any) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item._id === product._id);
      if (existingItem) {
        return prevCart.map(item => 
          item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prevCart => prevCart.map(item => {
      if (item._id === id) {
        const newQuantity = item.quantity + delta;
        return newQuantity > 0 ? { ...item, quantity: newQuantity } : item;
      }
      return item;
    }));
  };

  const removeFromCart = (id: string) => {
    setCart(prevCart => prevCart.filter(item => item._id !== id));
  };

  const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  // 📍 HÀM THANH TOÁN (ĐÃ CHUẨN HÓA DỮ LIỆU KHỚP VỚI BACKEND MỚI)
  const handleCheckout = () => {
    if (cart.length === 0) {
      return Swal.fire({ toast: true, position: 'top-end', icon: 'warning', title: 'Chưa có sản phẩm nào!', showConfirmButton: false, timer: 1500 });
    }

    Swal.fire({
      title: 'Xác nhận thu tiền?',
      html: `Tổng tiền hóa đơn: <b class="text-red-500 text-xl">${totalAmount.toLocaleString()} đ</b>`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#0b2a4a',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Đã thu tiền',
      cancelButtonText: 'Quay lại',
      customClass: { popup: 'rounded-3xl' }
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const orderPayload = {
            user: null, 
            name: customerName || 'Khách vãng lai',
            phone: customerPhone || '0000000000',
            shippingAddress: 'Mua trực tiếp tại quầy',
            // Trả về đúng chữ "items" để Backend mới sửa nhận diện được
            items: cart.map(item => ({
              product: item._id,
              quantity: item.quantity,
              price: item.price,
              color: 'Mặc định' 
            })),
            totalPrice: totalAmount,
            paymentMethod: paymentMethod,
            status: 'Hoàn thành' 
          };

          await createOrder(orderPayload).unwrap();
          
          Swal.fire({
            icon: 'success', title: 'Thanh toán thành công!', text: 'Hóa đơn đã được lưu vào hệ thống.',
            confirmButtonColor: '#0b2a4a', customClass: { popup: 'rounded-3xl' }
          });

          // Reset lại form sau khi bán xong
          setCart([]);
          setCustomerName('');
          setCustomerPhone('');
          setPaymentMethod('Tiền mặt');

        } catch (error: any) {
          console.error("Lỗi POS:", error);
          Swal.fire({ icon: 'error', title: 'Lỗi', text: 'Không thể tạo đơn hàng! Kiểm tra lại Backend.', confirmButtonColor: '#0b2a4a' });
        }
      }
    });
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      
      <div className="mb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0b2a4a] uppercase tracking-widest border-l-4 border-[#926533] pl-3">
            Máy Tính Tiền (POS)
          </h1>
          <p className="text-gray-500 text-xs sm:text-sm mt-1.5 font-medium pl-1">Tạo đơn hàng trực tiếp cho khách mua tại quầy</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        
        {/* ===================================== */}
        {/* CỘT TRÁI: KHU VỰC SẢN PHẨM (Chiếm 3/5) */}
        {/* ===================================== */}
        <div className="xl:col-span-3 bg-white rounded-3xl shadow-sm border border-gray-100 flex flex-col">
          
          <div className="p-4 border-b border-gray-100 bg-gray-50 rounded-t-3xl">
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              </span>
              <input 
                type="text" 
                placeholder="Tìm tên sản phẩm (Sáp, gôm, xịt phồng...)"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#0b2a4a]/20 focus:border-[#0b2a4a] font-bold text-sm text-[#0b2a4a] transition-all shadow-sm"
              />
              {searchTerm && (
                <button onClick={() => setSearchTerm('')} className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-red-500">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
              )}
            </div>
          </div>

          <div className="p-4 bg-gray-50/50 rounded-b-3xl">
            {isLoading ? (
              <div className="py-20 flex items-center justify-center font-bold text-[#0b2a4a] animate-pulse">⏳ Đang tải kệ hàng...</div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-20 text-gray-400 font-bold flex flex-col items-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mb-4 opacity-50"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line></svg>
                {searchTerm ? `Không tìm thấy sản phẩm có chứa "${searchTerm}"` : 'Kho chưa có sản phẩm nào.'}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {filteredProducts.map((product: any) => (
                  <div 
                    key={product._id} 
                    onClick={() => addToCart(product)}
                    className="bg-white p-3 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-[#0b2a4a] cursor-pointer transition-all flex flex-col group"
                  >
                    <div className="w-full aspect-square rounded-xl bg-gray-100 mb-3 overflow-hidden">
                      <img src={product.image || 'https://via.placeholder.com/150'} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform"/>
                    </div>
                    <p className="font-bold text-[#0b2a4a] text-xs line-clamp-2 flex-1 leading-relaxed" title={product.name}>
                      {product.name}
                    </p>
                    <p className="font-black text-red-600 mt-2 text-sm">
                      {product.price?.toLocaleString()}đ
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ===================================== */}
        {/* CỘT PHẢI: MÁY TÍNH TIỀN (Chiếm 2/5) */}
        {/* ===================================== */}
        <div className="xl:col-span-2 bg-white rounded-3xl shadow-lg border border-gray-100 flex flex-col relative sticky top-6 self-start">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-[#0b2a4a] to-[#926533] rounded-t-3xl"></div>
          
          <div className="p-5 border-b border-gray-100 bg-gray-50/50 mt-1.5 rounded-t-3xl">
            <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-3">Thông tin khách (Tùy chọn)</h3>
            <div className="space-y-3">
              <input type="text" placeholder="Số điện thoại khách..." value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} className="w-full px-4 py-3 text-sm font-bold bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#0b2a4a]/20" />
              <input type="text" placeholder="Tên khách hàng..." value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full px-4 py-3 text-sm font-bold bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#0b2a4a]/20" />
            </div>
          </div>

          <div className="p-5 bg-white max-h-[40vh] overflow-y-auto custom-scrollbar">
            {cart.length === 0 ? (
              <div className="py-10 flex flex-col items-center justify-center opacity-30">
                <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mb-4">
                  <circle cx="9" cy="21" r="1"></circle>
                  <circle cx="20" cy="21" r="1"></circle>
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                </svg>
                <p className="text-sm font-black uppercase tracking-widest text-gray-600">Giỏ hàng trống</p>
              </div>
            ) : (
              <div className="space-y-4">
                {cart.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100 group">
                    <div className="flex-1 min-w-0 pr-4">
                      <p className="font-bold text-[#0b2a4a] text-sm line-clamp-2 leading-tight">{item.name}</p>
                      <p className="text-red-500 font-black text-sm mt-1.5">{(item.price * item.quantity).toLocaleString()}đ</p>
                    </div>
                    
                    <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-xl p-1 shrink-0 shadow-sm">
                      <button onClick={() => updateQuantity(item._id, -1)} className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-100 rounded-lg font-black text-lg transition-colors">-</button>
                      <span className="text-sm font-black w-8 text-center">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item._id, 1)} className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-100 rounded-lg font-black text-lg transition-colors">+</button>
                    </div>
                    
                    <button onClick={() => removeFromCart(item._id)} className="ml-3 w-10 h-10 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 flex items-center justify-center shrink-0 transition-colors border border-transparent hover:border-red-100">
                       <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-6 border-t border-gray-100 bg-gray-50 rounded-b-3xl shadow-[0_-10px_20px_-10px_rgba(0,0,0,0.05)]">
            <div className="mb-5">
              <label className="block text-[11px] font-black text-gray-500 uppercase tracking-widest mb-3">Thanh toán bằng</label>
              <div className="grid grid-cols-2 gap-3">
                {['Tiền mặt', 'Chuyển khoản'].map(method => (
                  <button 
                    key={method} 
                    onClick={() => setPaymentMethod(method)}
                    className={`py-3 px-4 rounded-xl text-sm font-bold border transition-all shadow-sm ${paymentMethod === method ? 'bg-[#0b2a4a] text-white border-[#0b2a4a]' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300 hover:bg-gray-50'}`}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-between items-end mb-6">
              <span className="text-sm font-black text-gray-500 uppercase tracking-widest">Cần thanh toán</span>
              <span className="text-4xl font-black text-red-600 leading-none">{totalAmount.toLocaleString()}đ</span>
            </div>

            <button 
              onClick={handleCheckout}
              disabled={cart.length === 0 || isCreating}
              className="w-full py-4 bg-[#0b2a4a] hover:bg-[#081e36] disabled:grayscale disabled:opacity-50 text-white font-black rounded-xl text-sm sm:text-base uppercase tracking-widest shadow-lg shadow-[#0b2a4a]/20 transition-all flex items-center justify-center gap-2"
            >
              {isCreating ? '⏳ ĐANG LƯU ĐƠN...' : '💳 THANH TOÁN (IN BILL)'}
            </button>
          </div>
        </div>

      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 8px; }
      `}</style>
    </div>
  );
}