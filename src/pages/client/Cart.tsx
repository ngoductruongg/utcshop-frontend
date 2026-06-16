import { Link } from 'react-router-dom';
import { useGetCartQuery, useAddToCartMutation, useDecreaseQuantityMutation, useRemoveFromCartMutation } from '../../Api/cartApi';
import Swal from 'sweetalert2';

export default function Cart() {
  const { data: cartData, isLoading } = useGetCartQuery();
  const [addToCart] = useAddToCartMutation();
  const [decreaseQuantity] = useDecreaseQuantityMutation();
  const [removeFromCart] = useRemoveFromCartMutation();

  if (isLoading) {
    return <div className="min-h-[60vh] flex items-center justify-center text-[#926533] font-bold animate-pulse uppercase tracking-widest">🛒 Đang tải giỏ hàng...</div>;
  }

  const items = cartData?.data?.items || [];
  const totalPrice = items.reduce((sum: number, item: any) => sum + (item.product?.price * item.quantity), 0);

  // ==========================================
  // 📍 HÀM XỬ LÝ TĂNG SỐ LƯỢNG (CÓ CHECK TỒN KHO)
  // ==========================================
  const handleIncreaseQuantity = async (item: any) => {
    // 1. Chặn ngay ở Frontend nếu khách bấm vượt quá kho
    if (item.quantity >= item.product.stock) {
      return Swal.fire({
        icon: 'warning',
        title: 'Đạt giới hạn!',
        text: `Rất tiếc, kho chỉ còn ${item.product.stock} sản phẩm.`,
        confirmButtonColor: '#0b2a4a',
        customClass: { popup: 'rounded-2xl' }
      });
    }

    // 2. Nếu hợp lệ, gọi API cộng thêm 1
    try {
      await addToCart({ productId: item.product._id, quantity: 1 }).unwrap();
    } catch (error: any) {
      // 3. Hứng lỗi từ Backend (nếu có)
      Swal.fire({
        icon: 'error',
        title: 'Lỗi thêm số lượng',
        text: error?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại!',
        confirmButtonColor: '#0b2a4a',
        customClass: { popup: 'rounded-2xl' }
      });
    }
  };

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
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.4s ease-out forwards;
        }
      `}</style>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* TIÊU ĐỀ TRANG */}
        <div className="mb-8 sm:mb-12 border-b-2 border-gray-200 pb-4 flex items-center gap-3">
          <span className="text-3xl sm:text-4xl">🛒</span>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-black uppercase tracking-widest text-gold-gradient mt-1">
            Giỏ Hàng Của Bạn
          </h1>
        </div>

        {items.length === 0 ? (
          // ==========================================
          // TRẠNG THÁI: GIỎ HÀNG TRỐNG
          // ==========================================
          <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-gray-100 animate-fade-in">
            <div className="w-32 h-32 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-6xl opacity-50">🛍️</span>
            </div>
            <p className="text-[#0b2a4a] font-black text-xl mb-2 uppercase tracking-wide">Giỏ hàng đang trống!</p>
            <p className="text-gray-500 font-medium text-sm mb-8">Có vẻ như bạn chưa thêm sản phẩm nào vào giỏ hàng.</p>
            <Link to="/products" className="btn-gold-gradient px-8 py-3.5 rounded-xl font-black uppercase tracking-widest text-xs inline-block shadow-md">
              Tiếp tục mua sắm
            </Link>
          </div>
        ) : (
          // ==========================================
          // TRẠNG THÁI: CÓ SẢN PHẨM TRONG GIỎ
          // ==========================================
          <div className="flex flex-col lg:flex-row gap-8 items-start animate-fade-in">
            
            {/* CỘT TRÁI: DANH SÁCH SẢN PHẨM */}
            <div className="w-full lg:w-[65%] space-y-4 sm:space-y-6">
              {items.map((item: any) => item.product && (
                <div key={item._id} className="bg-white p-4 sm:p-5 rounded-3xl shadow-sm border border-gray-100 flex flex-col sm:flex-row items-center gap-4 sm:gap-6 group hover:shadow-md hover:border-gray-200 transition-all relative">
                  
                  {/* Nút Xóa */}
                  <button 
                    onClick={() => {
                      Swal.fire({
                        title: 'Xóa sản phẩm?',
                        text: "Bạn có chắc muốn bỏ sản phẩm này khỏi giỏ?",
                        icon: 'warning',
                        showCancelButton: true,
                        confirmButtonColor: '#d33',
                        cancelButtonColor: '#0b2a4a',
                        confirmButtonText: 'Xóa ngay',
                        cancelButtonText: 'Giữ lại',
                        customClass: { popup: 'rounded-2xl' }
                      }).then((result) => {
                        if (result.isConfirmed) {
                          removeFromCart(item.product._id);
                        }
                      })
                    }} 
                    className="absolute sm:static top-4 right-4 sm:order-last w-8 h-8 sm:w-10 sm:h-10 bg-red-50 text-red-400 hover:bg-red-500 hover:text-white rounded-xl flex items-center justify-center transition-colors shrink-0"
                    title="Xóa sản phẩm"
                  >
                    ✕
                  </button>

                  {/* Ảnh sản phẩm */}
                  <Link to={`/products/${item.product._id}`} className="w-full sm:w-28 h-32 sm:h-28 bg-gradient-to-tr from-gray-100 to-white rounded-2xl p-2 flex-shrink-0 block relative">
                    {/* Badge Hết hàng nếu trong lúc để ở giỏ hàng mà bị người khác mua hết */}
                    {item.product.stock < 1 && (
                      <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[9px] font-black px-2 py-1 rounded-md uppercase tracking-wider z-10 shadow-md">Hết hàng</span>
                    )}
                    <img src={item.product.image || 'https://via.placeholder.com/150'} className={`w-full h-full object-contain drop-shadow-sm transition-transform duration-500 ${item.product.stock < 1 ? 'grayscale opacity-50' : 'group-hover:scale-110'}`} alt={item.product.name} />
                  </Link>

                  {/* Thông tin Text */}
                  <div className="flex-1 text-center sm:text-left w-full">
                    <Link to={`/products/${item.product._id}`}>
                      <h3 className={`font-black text-[15px] sm:text-[17px] leading-snug mb-1 transition-colors line-clamp-2 ${item.product.stock < 1 ? 'text-gray-400 line-through' : 'text-[#0b2a4a] hover:text-[#926533]'}`}>
                        {item.product.name}
                      </h3>
                    </Link>
                    <p className={`font-black text-lg sm:text-xl drop-shadow-sm ${item.product.stock < 1 ? 'text-gray-400' : 'text-red-600'}`}>
                      {item.product.price.toLocaleString()} đ
                    </p>
                  </div>

                  {/* Cụm điều chỉnh số lượng */}
                  <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end mt-2 sm:mt-0">
                    <div className="flex items-center border-2 border-gray-100 rounded-xl overflow-hidden bg-gray-50 shadow-inner">
                      <button 
                        onClick={() => decreaseQuantity({ productId: item.product._id })} 
                        className="w-10 sm:w-12 h-10 sm:h-12 hover:bg-gray-200 font-black text-[#0b2a4a] text-lg transition-colors active:bg-gray-300"
                      >-</button>
                      
                      <span className="w-10 sm:w-12 text-center font-black text-[#0b2a4a] text-sm sm:text-base border-x-2 border-gray-100 bg-white h-10 sm:h-12 flex items-center justify-center">
                        {item.quantity}
                      </span>
                      
                      <button 
                        // 📍 Thay thế hàm trực tiếp bằng hàm kiểm tra tồn kho
                        onClick={() => handleIncreaseQuantity(item)} 
                        disabled={item.product.stock < 1} // Khóa hẳn nếu hết hàng
                        className="w-10 sm:w-12 h-10 sm:h-12 hover:bg-gray-200 font-black text-[#0b2a4a] text-lg transition-colors active:bg-gray-300 disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed"
                      >+</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* CỘT PHẢI: TỔNG HÓA ĐƠN */}
            <div className="w-full lg:w-[35%] bg-[#0b2a4a] p-6 sm:p-8 rounded-3xl shadow-xl lg:sticky top-24">
              <h2 className="text-lg font-black text-white uppercase tracking-wider mb-6 pb-4 border-b border-white/20">
                Thông Tin Thanh Toán
              </h2>
              
              <div className="space-y-4 mb-6 text-gray-300 font-medium text-sm">
                <div className="flex justify-between">
                  <span>Tạm tính ({items.length} sp):</span> 
                  <span>{totalPrice.toLocaleString()}đ</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Vận chuyển:</span> 
                  <span className="text-green-400 font-bold uppercase text-[11px] tracking-widest bg-green-400/10 px-2 py-1 rounded">Miễn phí</span>
                </div>
              </div>

              <div className="flex justify-between items-center pt-4 border-t border-white/10 mb-8">
                <span className="text-base font-black text-white uppercase tracking-widest">Tổng cộng:</span>
                <span className="text-2xl sm:text-3xl font-black text-[#F5D580] drop-shadow-md">
                  {totalPrice.toLocaleString()}đ
                </span>
              </div>

              <Link 
                to="/checkout" 
                onClick={(e) => {
                  // Chặn không cho qua trang thanh toán nếu có sản phẩm hết hàng trong giỏ
                  const hasOutOfStock = items.some((item: any) => item.product.stock < 1);
                  if (hasOutOfStock) {
                    e.preventDefault();
                    Swal.fire({
                      icon: 'error',
                      title: 'Lỗi giỏ hàng',
                      text: 'Có sản phẩm đã hết hàng trong giỏ. Vui lòng xóa trước khi thanh toán!',
                      confirmButtonColor: '#0b2a4a',
                      customClass: { popup: 'rounded-2xl' }
                    });
                  }
                }}
                className="w-full btn-gold-gradient py-4.5 rounded-xl text-[13px] sm:text-[14px] uppercase font-black tracking-widest shadow-lg flex justify-center items-center gap-2 hover:-translate-y-1"
              >
                <span>💳</span> TIẾN HÀNH THANH TOÁN
              </Link>

              <div className="mt-6 flex flex-col gap-2 text-center">
                <Link to="/products" className="text-gray-400 hover:text-white text-xs font-medium transition-colors underline underline-offset-4">
                  Tiếp tục mua thêm sản phẩm khác
                </Link>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}