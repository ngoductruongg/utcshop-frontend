import { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useGetCartQuery } from '../../Api/cartApi';
import { useGetProfileQuery } from '../../Api/userApi';
import { useCreateOrderMutation } from '../../Api/orderApi';

// ==========================================
// COMPONENT BIÊN LAI (Nằm ngoài Checkout)
// ==========================================
interface ReceiptProps {
  order: any;
  onClose: () => void;
}

const ReceiptModal = ({ order, onClose }: ReceiptProps) => {
  if (!order) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-[#0b2a4a]/80 z-[60] flex items-center justify-center p-4 overflow-y-auto backdrop-blur-sm">
      <div id="printable-receipt" className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 sm:p-8 border-t-[8px] border-[#926533] my-8 relative overflow-hidden">
        
        {/* Hình chìm trang trí */}
        <div className="absolute top-0 right-0 opacity-5 pointer-events-none transform translate-x-1/3 -translate-y-1/3">
          <svg width="200" height="200" viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"></path></svg>
        </div>

        <div className="text-center mb-6 relative z-10">
          <h2 className="text-xl sm:text-2xl font-black text-[#0b2a4a] uppercase tracking-widest">UTCSHOP Barber</h2>
          <p className="text-gray-500 text-[13px] mt-1">Đại học Giao thông Vận tải, Cầu Giấy, Hà Nội</p>
          <p className="text-gray-500 text-[13px]">Hotline: 0866.649.317</p>
          <div className="border-b-2 border-dashed border-gray-200 my-5"></div>
          <h3 className="text-lg font-black text-[#926533] tracking-widest uppercase">Biên Lai Thanh Toán</h3>
          <p className="text-[11px] font-bold text-gray-400 mt-1 uppercase tracking-widest">Mã HĐ: {order._id.substring(0, 10)}...</p>
        </div>

        <div className="space-y-3 text-[13px] sm:text-sm text-gray-700 mb-6 font-medium relative z-10">
          <p className="flex justify-between items-start">
            <span className="text-gray-500">Ngày đặt:</span> 
            <span className="text-right">{new Date(order.createdAt).toLocaleString('vi-VN')}</span>
          </p>
          <p className="flex justify-between items-start">
            <span className="text-gray-500">Phương thức:</span> 
            <span className="font-bold text-[#0b2a4a] text-right">{order.paymentMethod}</span>
          </p>
          <p className="flex justify-between items-start">
            <span className="text-gray-500">Người nhận:</span> 
            <span className="font-bold text-right">{order.phone}</span>
          </p>
          <p className="flex justify-between items-start">
            <span className="text-gray-500 shrink-0">Địa chỉ:</span> 
            <span className="text-right ml-4 line-clamp-2">{order.shippingAddress}</span>
          </p>
        </div>

        <div className="border-t border-b border-gray-200 py-4 mb-6 relative z-10">
          <table className="w-full text-[13px] sm:text-sm text-left">
            <thead>
              <tr className="text-gray-400 uppercase text-[11px] tracking-wider">
                <th className="pb-3 font-bold">Sản phẩm</th>
                <th className="pb-3 font-bold text-center w-12">SL</th>
                <th className="pb-3 font-bold text-right whitespace-nowrap">T.Tiền</th>
              </tr>
            </thead>
            <tbody className="text-gray-800 font-medium">
              {order.items.map((item: any, index: number) => (
                <tr key={index} className="border-t border-gray-50">
                  <td className="py-3 pr-2 leading-snug">{item.product?.name || "Sản phẩm"}</td>
                  <td className="py-3 text-center text-gray-500">x{item.quantity}</td>
                  <td className="py-3 text-right font-bold whitespace-nowrap">{(item.price * item.quantity).toLocaleString()}đ</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-2 mb-8 relative z-10">
          <div className="flex justify-between items-center text-lg sm:text-xl font-black text-red-600 drop-shadow-sm">
            <span>TỔNG CỘNG:</span>
            <span>{order.totalPrice.toLocaleString()} VNĐ</span>
          </div>
          <p className="text-center text-[11px] sm:text-xs text-gray-500 italic mt-6">Cảm ơn quý khách đã tin dùng dịch vụ của UTCSHOP!</p>
        </div>

        <div className="flex gap-3 no-print relative z-10">
          <button onClick={handlePrint} className="flex-1 bg-gray-100 hover:bg-gray-200 text-[#0b2a4a] font-black uppercase tracking-wider text-xs py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2">
            🖨️ In biên lai
          </button>
          <button onClick={onClose} className="flex-1 bg-[#0b2a4a] hover:bg-black text-white font-black uppercase tracking-wider text-xs py-3.5 rounded-xl transition-colors shadow-lg">
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// COMPONENT CHÍNH: CHECKOUT
// ==========================================
export default function Checkout() {
  const navigate = useNavigate();
  const location = useLocation(); // 📍 Để hứng data từ trang Chi Tiết gửi sang
  
  // Kiểm tra xem có phải "Mua Ngay" không
  const buyNowData = location.state?.buyNowItem;

  const { data: cartData, isLoading: isCartLoading, refetch: refetchCart } = useGetCartQuery();
  const { data: userData } = useGetProfileQuery();
  const [createOrder, { isLoading: isOrdering }] = useCreateOrderMutation();

  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD');
  
  const [showQR, setShowQR] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<any>(null);

  useEffect(() => { if (userData?.phone) setPhone(userData.phone); }, [userData]);

  // 📍 LOGIC CHỌN ITEM: Có "Mua ngay" thì hiện 1 món, Không thì hiện Giỏ hàng
  const items = buyNowData ? [buyNowData] : (cartData?.data?.items || []);
  const totalPrice = items.reduce((sum: number, item: any) => sum + ((item.product?.price || item.price) * item.quantity), 0);

  // Xử lý khi bấm nút Đặt Hàng
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    try {
      // Chuẩn bị Payload
      const orderPayload: any = { 
        shippingAddress: address, 
        phone, 
        paymentMethod 
      };

      // NẾU MUA NGAY: Ta gửi thẳng items lên BE (tận dụng code làm cho máy POS của bạn)
      if (buyNowData) {
        orderPayload.items = [{
          product: buyNowData.product._id,
          quantity: buyNowData.quantity,
          price: buyNowData.price
        }];
        orderPayload.totalPrice = totalPrice;
      }

      // Gọi API Tạo Đơn Hàng
      const res = await createOrder(orderPayload).unwrap();
      
      // Nếu không phải "Mua Ngay" thì làm sạch giỏ hàng
      if (!buyNowData) {
        refetchCart(); 
      }
      
      setCreatedOrder(res.data);

      if (paymentMethod === 'Chuyển khoản') {
        setShowQR(true); 
      } else {
        setShowReceipt(true); 
      }
    } catch (error) {
      alert('❌ Đặt hàng thất bại!');
    }
  };

  const handleConfirmTransfer = () => {
    setShowQR(false);     
    setShowReceipt(true); 
  };

  // Chỉ chờ Load Giỏ Hàng nếu không có buyNowData
  if (isCartLoading && !buyNowData) {
    return <div className="min-h-[60vh] flex items-center justify-center text-[#926533] font-bold animate-pulse">ĐANG TẢI GIỎ HÀNG...</div>;
  }

  return (
    <div className="bg-gray-50 min-h-screen py-8 sm:py-12">
      
      {/* 📍 CSS TOÀN CỤC CHO TRANG NÀY */}
      <style>{`
        @keyframes traky-gradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .text-gold-gradient {
          background: linear-gradient(90deg, #926533 0%, #F5D580 50%, #926533 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          display: inline-block;
        }
        .btn-gold-gradient {
          background: linear-gradient(90deg, #926533 0%, #F5D580 50%, #926533 100%);
          background-size: 400% 400%;
          animation: traky-gradient 8s ease infinite;
          color: #000 !important;
          transition: all 0.3s ease;
        }
        .btn-gold-gradient:hover { background: #000; color: #F5D580 !important; animation: none; }
        
        @media print {
          body * { visibility: hidden; }
          #printable-receipt, #printable-receipt * { visibility: visible; }
          #printable-receipt { position: absolute; left: 0; top: 0; width: 100%; border: none; box-shadow: none; margin: 0; }
          .no-print { display: none !important; }
        }
      `}</style>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-8 sm:mb-12">
          {buyNowData ? (
             <button onClick={() => navigate(-1)} className="text-[#557193] hover:text-[#0b2a4a] text-xs font-black uppercase tracking-widest inline-flex items-center gap-2 transition-colors mb-4">
               <span>←</span> Quay lại trang sản phẩm
             </button>
          ) : (
            <Link to="/cart" className="text-[#557193] hover:text-[#0b2a4a] text-xs font-black uppercase tracking-widest inline-flex items-center gap-2 transition-colors mb-4">
              <span>←</span> Quay lại Giỏ Hàng
            </Link>
          )}
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-black uppercase tracking-widest text-gold-gradient block">
            Tiến Hành Thanh Toán
          </h1>
        </div>

        {items.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-gray-100">
            <span className="text-5xl mb-4 block">🛒</span>
            <p className="text-gray-500 font-bold text-lg mb-6">Giỏ hàng của bạn đang trống!</p>
            <Link to="/products" className="btn-gold-gradient px-8 py-3 rounded-xl font-black uppercase text-sm inline-block shadow-md">
              Mua sắm ngay
            </Link>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder} className="flex flex-col lg:flex-row gap-8 items-start">
            
            {/* CỘT TRÁI: THÔNG TIN VÀ PHƯƠNG THỨC */}
            <div className="w-full lg:w-[60%] flex flex-col gap-8">
              
              <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100">
                <h2 className="text-lg font-black text-[#0b2a4a] uppercase tracking-wider mb-6 flex items-center gap-3">
                  <span className="bg-[#0b2a4a] text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">1</span> 
                  Thông Tin Nhận Hàng
                </h2>
                
                <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Số điện thoại liên hệ <span className="text-red-500">*</span></label>
                    <input 
                      required 
                      value={phone} 
                      onChange={e => setPhone(e.target.value)} 
                      placeholder="VD: 0866.649.xxx" 
                      className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#926533] focus:ring-2 focus:ring-[#926533]/20 outline-none transition-all font-medium text-[#0b2a4a]" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Địa chỉ nhận hàng <span className="text-red-500">*</span></label>
                    <textarea 
                      required 
                      value={address} 
                      onChange={e => setAddress(e.target.value)} 
                      placeholder="VD: Số nhà, Tên đường, Phường/Xã, Quận/Huyện, Tỉnh/TP..." 
                      rows={3}
                      className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#926533] focus:ring-2 focus:ring-[#926533]/20 outline-none transition-all font-medium text-[#0b2a4a] resize-none"
                    ></textarea>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100">
                <h2 className="text-lg font-black text-[#0b2a4a] uppercase tracking-wider mb-6 flex items-center gap-3">
                  <span className="bg-[#0b2a4a] text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">2</span> 
                  Phương Thức Thanh Toán
                </h2>
                
                <div className="space-y-4">
                  <label className={`flex items-start gap-4 p-5 border-2 rounded-2xl cursor-pointer transition-all ${paymentMethod === 'COD' ? 'border-[#926533] bg-[#F5D580]/10' : 'border-gray-100 bg-white hover:border-gray-200'}`}>
                    <input type="radio" className="mt-1 w-5 h-5 accent-[#926533] text-[#926533]" checked={paymentMethod === 'COD'} onChange={() => setPaymentMethod('COD')} />
                    <div className="flex-1">
                      <p className={`font-black uppercase tracking-wider text-sm ${paymentMethod === 'COD' ? 'text-[#926533]' : 'text-[#0b2a4a]'}`}>Thanh toán khi nhận hàng (COD)</p>
                      <p className="text-xs text-gray-500 mt-1 leading-relaxed font-medium">Nhận hàng, kiểm tra sản phẩm và thanh toán trực tiếp bằng tiền mặt cho shipper.</p>
                    </div>
                    <span className="text-2xl grayscale opacity-70">💵</span>
                  </label>

                  <label className={`flex items-start gap-4 p-5 border-2 rounded-2xl cursor-pointer transition-all ${paymentMethod === 'Chuyển khoản' ? 'border-[#926533] bg-[#F5D580]/10' : 'border-gray-100 bg-white hover:border-gray-200'}`}>
                    <input type="radio" className="mt-1 w-5 h-5 accent-[#926533] text-[#926533]" checked={paymentMethod === 'Chuyển khoản'} onChange={() => setPaymentMethod('Chuyển khoản')} />
                    <div className="flex-1">
                      <p className={`font-black uppercase tracking-wider text-sm ${paymentMethod === 'Chuyển khoản' ? 'text-[#926533]' : 'text-[#0b2a4a]'}`}>Chuyển khoản bằng mã QR</p>
                      <p className="text-xs text-gray-500 mt-1 leading-relaxed font-medium">Thanh toán nhanh chóng, an toàn qua ứng dụng Ngân hàng / Momo. Đơn hàng sẽ được duyệt ngay lập tức.</p>
                    </div>
                    <span className="text-2xl grayscale opacity-70">📱</span>
                  </label>
                </div>
              </div>
            </div>

            {/* CỘT PHẢI: TÓM TẮT ĐƠN HÀNG */}
            <div className="w-full lg:w-[40%] bg-[#0b2a4a] p-6 sm:p-8 rounded-3xl shadow-xl lg:sticky top-24">
              <h2 className="text-lg font-black text-white uppercase tracking-wider mb-6 pb-4 border-b border-white/20 flex justify-between">
                <span>Tóm Tắt Đơn Hàng</span>
                {buyNowData && <span className="text-[10px] bg-red-500 text-white px-2 py-1 rounded-md tracking-widest">MUA NGAY</span>}
              </h2>
              
              <div className="max-h-60 overflow-y-auto pr-2 custom-scrollbar mb-6 space-y-4">
                {items.map((item: any, idx: number) => (
                  <div key={idx} className="flex items-center gap-4 text-white">
                    <div className="w-12 h-12 bg-white rounded-lg p-1 flex-shrink-0">
                      <img src={item.product?.image || 'https://via.placeholder.com/100'} alt="product" className="w-full h-full object-contain" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold truncate opacity-90">{item.product?.name || 'Sản phẩm'}</p>
                      <p className="text-xs opacity-60 mt-0.5">SL: {item.quantity}</p>
                    </div>
                    <p className="text-sm font-bold text-[#F5D580]">
                      {((item.product?.price || item.price) * item.quantity).toLocaleString()}đ
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t border-white/20 pt-6 space-y-3 mb-8">
                <div className="flex justify-between text-sm text-gray-300 font-medium">
                  <span>Tạm tính ({items.length} sp):</span>
                  <span>{totalPrice.toLocaleString()}đ</span>
                </div>
                <div className="flex justify-between text-sm text-gray-300 font-medium">
                  <span>Phí vận chuyển:</span>
                  <span className="text-green-400 font-bold uppercase text-xs">Miễn phí</span>
                </div>
                <div className="flex justify-between items-center pt-4 mt-2 border-t border-white/10">
                  <span className="text-base font-black text-white uppercase tracking-widest">Tổng Thanh Toán:</span>
                  <span className="text-2xl font-black text-[#F5D580]">{totalPrice.toLocaleString()}đ</span>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isOrdering} 
                className="w-full btn-gold-gradient py-4 rounded-xl text-[14px] uppercase font-black tracking-widest shadow-lg disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isOrdering ? (
                  <span className="animate-pulse">ĐANG XỬ LÝ...</span>
                ) : (
                  <>
                    <span>💳</span> XÁC NHẬN ĐẶT HÀNG
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* 1. POPUP MÃ QR */}
      {showQR && createdOrder && (
        <div className="fixed inset-0 bg-[#0b2a4a]/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 sm:p-10 rounded-3xl text-center max-w-sm w-full shadow-2xl relative">
            <h3 className="text-xl sm:text-2xl font-black text-[#0b2a4a] uppercase tracking-widest mb-2">Quét mã thanh toán</h3>
            <p className="text-gray-500 text-xs sm:text-sm mb-6">Sử dụng ứng dụng Ngân hàng để quét mã</p>
            
            <div className="bg-gray-50 p-4 rounded-2xl border-2 border-dashed border-gray-200 mb-6 inline-block">
              <img 
                src={`https://img.vietqr.io/image/techcombank-226559999999-compact2.png?amount=${createdOrder.totalPrice}&addInfo=${createdOrder._id}&accountName=NGO DUC TRUONG`} 
                className="w-56 h-56 mx-auto rounded-xl object-contain"
                alt="Mã QR Thanh Toán"
              />
            </div>
            
            <div className="bg-blue-50 text-[#0b2a4a] p-4 rounded-xl mb-8 text-left">
              <p className="flex justify-between text-sm mb-2"><span className="opacity-70 font-medium">Số tiền:</span> <span className="font-black text-red-600 text-base">{createdOrder.totalPrice.toLocaleString()}đ</span></p>
              <p className="flex justify-between text-sm"><span className="opacity-70 font-medium">Nội dung:</span> <span className="font-bold">{createdOrder._id}</span></p>
            </div>
            
            <button onClick={handleConfirmTransfer} className="w-full bg-[#0b2a4a] hover:bg-black text-white px-6 py-4 rounded-xl font-black uppercase tracking-wider text-xs sm:text-sm transition-colors shadow-lg shadow-[#0b2a4a]/30 flex justify-center items-center gap-2">
              <span className="text-lg">✅</span> Tôi đã chuyển khoản xong
            </button>
          </div>
        </div>
      )}

      {/* 2. POPUP BIÊN LAI (Hiện ra cuối cùng) */}
      {showReceipt && (
        <ReceiptModal 
          order={createdOrder} 
          onClose={() => navigate('/my-orders')} 
        />
      )}
    </div>
  );
}