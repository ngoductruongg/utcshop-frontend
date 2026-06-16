import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useGetProductsQuery } from '../../Api/productApi';
import { useGetCategoriesQuery } from '../../Api/categoryApi'; 
import Swal from 'sweetalert2'; 

export default function Product() {
  const navigate = useNavigate(); 
  
  // Lấy dữ liệu
  const { data: productData, isLoading: loadingProducts } = useGetProductsQuery();
  const { data: categoryData, isLoading: loadingCategories } = useGetCategoriesQuery();
  
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  if (loadingProducts || loadingCategories) {
    return <div className="py-20 text-center font-bold text-[#0b2a4a] animate-pulse">ĐANG TẢI DỮ LIỆU...</div>;
  }

  const products = productData?.data || productData || [];
  const categories = categoryData?.data || categoryData || []; 

  const getCategoryName = (categoryId: string) => {
    const found = categories.find((cat: any) => String(cat._id) === String(categoryId));
    return found ? found.name : 'SẢN PHẨM KHÁC';
  };

  const filteredProducts = selectedCategory === 'ALL' 
    ? products 
    : products.filter((item: any) => String(item.MaLoai || item.category) === selectedCategory);

  // ==========================================
  // 📍 HÀM XỬ LÝ MUA NGAY (POPUP CỘNG TRỪ SỐ LƯỢNG)
  // ==========================================
  const handleBuyNow = (product: any) => {
    let currentQuantity = 1; // Mặc định mua 1
    
    Swal.fire({
      title: 'Mua Ngay',
      html: `
        <p class="text-sm text-gray-500 mb-6 font-medium">Vui lòng chọn số lượng bạn muốn mua:</p>
        <div class="flex items-center justify-center gap-3">
          <button id="swal-btn-minus" class="w-12 h-12 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-xl text-2xl font-black text-[#0b2a4a] transition-colors active:scale-95">-</button>
          
          <input 
            id="swal-input-qty" 
            type="number" 
            min="1" 
            value="${currentQuantity}" 
            readonly
            class="w-20 h-12 border-2 border-[#0b2a4a] bg-gray-50 rounded-xl text-center text-xl font-black outline-none text-[#0b2a4a]" 
          />
          
          <button id="swal-btn-plus" class="w-12 h-12 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-xl text-2xl font-black text-[#0b2a4a] transition-colors active:scale-95">+</button>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Đồng ý & Thanh toán',
      cancelButtonText: 'Đóng',
      confirmButtonColor: '#0b2a4a',
      cancelButtonColor: '#f3f4f6',
      customClass: { 
        popup: 'rounded-3xl',
        cancelButton: '!text-gray-600 font-bold hover:!bg-gray-200 transition-colors',
      },
      didOpen: () => {
        const minusBtn = document.getElementById('swal-btn-minus');
        const plusBtn = document.getElementById('swal-btn-plus');
        const inputQty = document.getElementById('swal-input-qty') as HTMLInputElement;

        if (minusBtn && plusBtn && inputQty) {
          minusBtn.addEventListener('click', () => {
            let currentVal = parseInt(inputQty.value) || 1;
            if (currentVal > 1) {
              inputQty.value = (currentVal - 1).toString();
            }
          });

          plusBtn.addEventListener('click', () => {
            let currentVal = parseInt(inputQty.value) || 1;
            inputQty.value = (currentVal + 1).toString();
          });
        }
      },
      preConfirm: () => {
        const inputVal = (document.getElementById('swal-input-qty') as HTMLInputElement).value;
        return parseInt(inputVal) || 1; 
      }
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        // Gửi thẳng data sang trang Checkout (Bỏ qua API Giỏ hàng)
        navigate('/checkout', { 
          state: { 
            buyNowItem: {
              product: product, // Gửi toàn bộ object sản phẩm
              quantity: result.value,
              price: product.price
            } 
          } 
        });
      }
    });
  };

  return (
    <div className="bg-gray-50 min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <h1 className="text-3xl sm:text-4xl font-black text-center text-[#0b2a4a] mb-10 uppercase tracking-wider">
          Sản Phẩm Chăm Sóc
        </h1>

        <div className="flex flex-col md:flex-row gap-8 items-start">
          
          {/* PHẦN 1: MENU DANH MỤC TRÁI */}
          <div className="w-full md:w-1/4 bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sticky top-24 z-10">
            <h2 className="font-black text-lg text-gray-900 uppercase border-b-2 border-gray-100 pb-3 mb-4">
              Danh Mục
            </h2>
            <ul className="flex flex-col gap-2">
              <li>
                <button
                  onClick={() => setSelectedCategory('ALL')}
                  className={`w-full text-left px-4 py-3 rounded-xl font-bold transition-all ${
                    selectedCategory === 'ALL' 
                      ? 'bg-[#0b2a4a] text-white shadow-md' 
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Tất cả sản phẩm
                </button>
              </li>

              {categories.map((cat: any) => (
                <li key={cat._id}>
                  <button
                    onClick={() => setSelectedCategory(String(cat._id))}
                    className={`w-full text-left px-4 py-3 rounded-xl font-bold transition-all ${
                      selectedCategory === String(cat._id) 
                        ? 'bg-[#0b2a4a] text-white shadow-md' 
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* PHẦN 2: DANH SÁCH SẢN PHẨM PHẢI */}
          <div className="w-full md:w-3/4">
            
            <div className="mb-6 flex justify-between items-center">
              <p className="text-gray-500 font-bold">
                Đang hiển thị <span className="text-[#0b2a4a]">{filteredProducts.length}</span> sản phẩm
              </p>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center border-2 border-dashed border-gray-200">
                <p className="text-gray-500 font-bold">Không tìm thấy sản phẩm nào trong danh mục này.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((item: any) => (
                  <div 
                    key={item._id} 
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl hover:border-[#0b2a4a] transition-all duration-300 group flex flex-col"
                  >
                    <Link to={`/products/${item._id}`} className="h-56 w-full bg-gradient-to-tr from-gray-100 to-white relative overflow-hidden flex-shrink-0 p-4 block">
                      <img 
                        src={item.image || 'https://via.placeholder.com/400x400?text=Product'} 
                        alt={item.name} 
                        className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500 drop-shadow-md"
                      />
                    </Link>

                    <div className="p-5 flex flex-col flex-1 justify-between">
                      <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">
                          {getCategoryName(item.MaLoai || item.category)}
                        </p>
                        <Link to={`/products/${item._id}`}>
                          <h3 className="text-lg font-black text-gray-900 leading-tight line-clamp-2 mb-2 group-hover:text-[#0b2a4a] transition-colors">
                            {item.name}
                          </h3>
                        </Link>
                      </div>
                      
                      <div className="mt-4">
                        <p className="text-xl font-black text-red-600 mb-4 drop-shadow-sm">
                          {item.price?.toLocaleString()}đ
                        </p>
                        
                        <div className="flex gap-2.5">
                          <Link 
                            to={`/products/${item._id}`}
                            className="w-[40%] text-center px-2 py-3 rounded-xl bg-gray-100 text-[#0b2a4a] font-bold text-xs uppercase hover:bg-gray-200 transition-colors flex items-center justify-center"
                          >
                            Chi Tiết
                          </Link>
                          
                         {/* 📍 Nút Mua ngay (Truyền cả object item vào hàm) - ĐÃ THÊM VALIDATE */}
                          {/* Lưu ý: Bạn hãy đổi chữ 'quantity' thành đúng tên trường số lượng trong Database của bạn (ví dụ: soLuong, stock...) */}
                          {item.stock > 0 ? (
                            <button 
                              className="w-[60%] flex items-center justify-center gap-1.5 px-2 py-3 rounded-xl bg-[#0b2a4a] text-white font-black text-xs uppercase shadow-md shadow-[#0b2a4a]/20 hover:bg-black hover:-translate-y-0.5 transition-all duration-300"
                              onClick={() => handleBuyNow(item)}
                            >
                              <span className="text-sm">💳</span> MUA NGAY
                            </button>
                          ) : (
                            <button 
                              disabled
                              className="w-[60%] flex items-center justify-center gap-1.5 px-2 py-3 rounded-xl bg-gray-200 text-gray-400 font-black text-xs uppercase cursor-not-allowed shadow-none border border-gray-300 transition-none"
                            >
                              <span className="text-sm">🚫</span> HẾT HÀNG
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>

        </div>
      </div>
    </div>
  );
}