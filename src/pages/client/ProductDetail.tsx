import { useState, useEffect } from 'react'; 
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useGetProductByIdQuery, useGetProductsQuery } from '../../Api/productApi';
import { useAddToCartMutation } from '../../Api/cartApi'; 
import ProductComments from '../../components/ProductComments'; 

import Swal from 'sweetalert2';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate(); 
  
  const { data: product, isLoading, isError } = useGetProductByIdQuery(id!);
  const { data: allProductsData } = useGetProductsQuery(undefined, { skip: !product });
  
  const [addToCart, { isLoading: isAdding }] = useAddToCartMutation(); 

  const [quantity, setQuantity] = useState(1);
  const [mainImage, setMainImage] = useState<string>('');

  // ==========================================
  // 📍 XỬ LÝ LƯỢNG TỒN KHO AN TOÀN
  // ==========================================
  // Đảm bảo ép về kiểu số, nếu không có dữ liệu trả về thì mặc định không khóa nhầm
  const stockCount = product?.stock !== undefined ? Number(product.stock) : 1; 
  const isOutOfStock = product?.stock !== undefined && stockCount < 1;

  useEffect(() => {
    if (product) {
      if (product.image) {
        setMainImage(product.image);
      }
      setQuantity(isOutOfStock ? 0 : 1);
    }
  }, [product, isOutOfStock]);

  const handleIncrease = () => {
    if (product && quantity < product.stock) {
      setQuantity(prev => prev + 1);
    }
  };
  const handleDecrease = () => setQuantity(prev => (prev > 1 ? prev - 1 : 1));

  // ==========================================
  // XỬ LÝ THÊM VÀO GIỎ HÀNG 
  // ==========================================
  const handleAddToCart = async () => {
    try {
      await addToCart({ productId: product._id, quantity }).unwrap();
      Swal.fire({
        toast: true, position: 'top-end', icon: 'success',
        title: 'Đã thêm vào giỏ hàng!', showConfirmButton: false, timer: 2000,
      });
    } catch (error: any) {
      if (error.status === 401) {
        Swal.fire({
          icon: 'warning', title: 'Chưa đăng nhập', text: 'Vui lòng đăng nhập để thêm vào giỏ hàng!',
          confirmButtonColor: '#0b2a4a', customClass: { popup: 'rounded-2xl' }
        });
      } else {
         Swal.fire({
           icon: 'error',
           title: 'Không thể thêm!',
           text: error?.data?.message || 'Có lỗi xảy ra khi thêm vào giỏ hàng!',
           confirmButtonColor: '#0b2a4a',
           customClass: { popup: 'rounded-2xl' }
         });
      }
    }
  };

  // ==========================================
  // XỬ LÝ NÚT MUA NGAY 
  // ==========================================
  const handleBuyNow = () => {
    if (isOutOfStock) return; // Chốt chặn an toàn lần 2

    Swal.fire({
      title: 'Mua Ngay',
      html: `
        <p class="text-sm text-gray-500 mb-6 font-medium">Vui lòng chọn số lượng bạn muốn mua (Kho còn: ${product.stock}):</p>
        <div class="flex items-center justify-center gap-3">
          <button id="swal-btn-minus" class="w-12 h-12 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-xl text-2xl font-black text-[#0b2a4a] transition-colors active:scale-95">-</button>
          
          <input 
            id="swal-input-qty" 
            type="number" 
            min="1" 
            max="${product.stock}"
            value="${quantity > product.stock ? product.stock : quantity}" 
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
            if (currentVal < product.stock) {
              inputQty.value = (currentVal + 1).toString();
            } else {
              Swal.showValidationMessage(`Rất tiếc, kho chỉ còn ${product.stock} sản phẩm!`);
            }
          });
        }
      },
      preConfirm: () => {
        const inputVal = (document.getElementById('swal-input-qty') as HTMLInputElement).value;
        const finalQty = parseInt(inputVal) || 1; 
        
        if (finalQty > product.stock) {
          Swal.showValidationMessage(`Số lượng vượt quá tồn kho (${product.stock})`);
          return false;
        }
        return finalQty;
      }
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        navigate('/checkout', { 
          state: { 
            buyNowItem: {
              product: product,
              quantity: result.value,
              price: product.price
            } 
          } 
        });
      }
    });
  };

  if (isLoading) return <div className="min-h-[70vh] flex items-center justify-center"><p className="text-xl font-black text-[#0b2a4a] uppercase tracking-widest animate-pulse">Đang tải sản phẩm...</p></div>;
  if (isError || !product) return <div className="min-h-[70vh] flex items-center justify-center"><p className="text-xl font-black text-red-500 uppercase tracking-widest">❌ Không tìm thấy sản phẩm!</p></div>;

  const galleryImages = product.images && product.images.length > 0 ? [product.image, ...product.images] : [product.image]; 

  const allProducts = allProductsData?.data || allProductsData || [];
  const relatedProducts = allProducts.filter((p: any) => {
    if (!product || p._id === product._id) return false; 
    const pCatId = p.category?._id || p.category || p.MaLoai?._id || p.MaLoai;
    const currentCatId = product.category?._id || product.category || product.MaLoai?._id || product.MaLoai;
    return pCatId === currentCatId;
  }).slice(0, 4); 

  return (
    <div className="bg-gray-50 min-h-screen pb-12 pt-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <Link to="/products" className="text-[#557193] hover:text-[#0b2a4a] text-xs font-black uppercase tracking-widest mb-6 inline-flex items-center gap-2 transition-colors">
          <span>←</span> Quay lại danh sách
        </Link>

        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden flex flex-col lg:flex-row mb-8">
          
          <div className="lg:w-1/2 p-6 sm:p-10 border-b lg:border-b-0 lg:border-r border-gray-100 flex flex-col gap-4">
            <div className="w-full bg-gradient-to-tr from-gray-100 to-white rounded-2xl min-h-[400px] flex items-center justify-center relative p-6">
              <div className="absolute top-6 left-6 bg-yellow-400 text-gray-900 text-[11px] font-black px-3 py-1.5 rounded-md uppercase tracking-wider shadow-sm z-10">
                Chính hãng
              </div>
              <img 
                src={mainImage || 'https://via.placeholder.com/600x600?text=Sản+Phẩm'} 
                alt={product.name}
                className="w-full h-full max-h-[400px] object-contain drop-shadow-2xl transition-all duration-300"
              />
            </div>

            {galleryImages.length > 1 && (
              <div className="flex gap-3 overflow-x-auto py-2 scrollbar-hide">
                {galleryImages.map((img: string, index: number) => (
                  <button
                    key={index}
                    onClick={() => setMainImage(img)}
                    className={`flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-all duration-200 bg-white ${
                      mainImage === img ? 'border-[#0b2a4a] shadow-md opacity-100 p-1' : 'border-transparent hover:border-gray-300 opacity-60 hover:opacity-100 p-1' 
                    }`}
                  >
                    <img src={img} alt={`thumb-${index}`} className="w-full h-full object-contain drop-shadow-sm" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:w-1/2 p-8 sm:p-12 flex flex-col justify-center bg-white">
            <div className="mb-3">
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest bg-gray-100 px-3 py-1.5 rounded-md">
                {product.category?.name || product.MaLoai?.name || product.MaLoai || 'SẢN PHẨM CHĂM SÓC'}
              </span>
            </div>
            
            <h1 className="text-3xl lg:text-4xl font-black text-[#0b2a4a] mb-4 leading-tight uppercase tracking-tight">
              {product.name}
            </h1>
            <p className="text-3xl font-black text-red-600 mb-6 drop-shadow-sm">
              {product.price.toLocaleString()}đ
            </p>

            <div className="text-[#557193] text-sm leading-relaxed mb-8 border-y border-gray-100 py-6 font-medium">
              <p>{product.description || "Sản phẩm chính hãng giúp bảo vệ và chăm sóc toàn diện. Mang lại sự tự tin và phong cách đẳng cấp cho phái mạnh mỗi ngày."}</p>
            </div>

            <div className="flex items-center gap-6 mb-8">
              <span className="font-black text-sm text-gray-400 uppercase tracking-wider">Số lượng</span>
              
              {/* 📍 CHỌN SỐ LƯỢNG (Khóa khi hết hàng) */}
              <div className={`flex items-center border-2 ${isOutOfStock ? 'border-gray-100 bg-gray-50' : 'border-gray-200 bg-white'} rounded-xl overflow-hidden shadow-sm`}>
                <button 
                  onClick={handleDecrease} 
                  disabled={isOutOfStock}
                  className={`px-5 py-2.5 font-black text-xl transition-colors ${
                    isOutOfStock ? 'text-gray-300 pointer-events-none cursor-not-allowed' : 'text-[#0b2a4a] hover:bg-gray-100 active:bg-gray-200'
                  }`}
                >-</button>
                <span className={`px-6 py-2.5 font-black text-lg border-x-2 border-gray-200 w-16 text-center ${
                  isOutOfStock ? 'text-gray-400 bg-gray-50' : 'text-[#0b2a4a] bg-gray-50'
                }`}>{quantity}</span>
                <button 
                  onClick={handleIncrease} 
                  disabled={isOutOfStock}
                  className={`px-5 py-2.5 font-black text-xl transition-colors ${
                    isOutOfStock ? 'text-gray-300 pointer-events-none cursor-not-allowed' : 'text-[#0b2a4a] hover:bg-gray-100 active:bg-gray-200'
                  }`}
                >+</button>
              </div>
            </div>

            {/* 📍 2 NÚT ACTION (Bọc lại bằng toán tử 3 ngôi cực kỳ chặt chẽ) */}
            <div className="flex flex-col sm:flex-row gap-4 mt-auto">
              
              <button 
                onClick={handleAddToCart}
                disabled={isAdding || isOutOfStock}
                className={`flex-1 border-2 font-black py-4 px-6 rounded-xl transition-all duration-300 text-sm uppercase tracking-wider flex items-center justify-center gap-2 group ${
                  isAdding || isOutOfStock 
                    ? 'border-gray-200 text-gray-400 bg-gray-100 cursor-not-allowed pointer-events-none' 
                    : 'border-[#0b2a4a] text-[#0b2a4a] hover:bg-[#0b2a4a] hover:text-white'
                }`}
              >
                {isOutOfStock ? '❌ Đã hết hàng' : <><span className="text-xl group-hover:scale-110 transition-transform">🛒</span> Thêm Giỏ Hàng</>}
              </button>
              
              <button 
                onClick={handleBuyNow}
                disabled={isAdding || isOutOfStock}
                className={`flex-1 font-black py-4 px-6 rounded-xl transition-all duration-300 text-sm uppercase tracking-wider flex items-center justify-center gap-2 ${
                  isAdding || isOutOfStock
                    ? 'bg-gray-300 text-white cursor-not-allowed pointer-events-none shadow-none'
                    : 'bg-[#0b2a4a] text-white hover:bg-black shadow-lg shadow-[#0b2a4a]/30 transform hover:-translate-y-1'
                }`}
              >
                {isOutOfStock ? '❌ Đã hết hàng' : <><span className="text-xl">💳</span> Mua Ngay</>}
              </button>

            </div>

            <div className="mt-8 flex gap-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
              <span className="flex items-center gap-1"><span className="text-green-500 text-sm">✔</span> Giao hàng toàn quốc</span>
              <span className="flex items-center gap-1"><span className="text-green-500 text-sm">✔</span> Cam kết chính hãng</span>
            </div>

          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 sm:p-10 mb-8">
          <ProductComments productId={product._id} />
        </div>

        {relatedProducts.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-black text-[#0b2a4a] uppercase tracking-widest mb-6 flex items-center gap-3">
              <span className="w-8 h-1 bg-[#0b2a4a] inline-block rounded-full"></span>
              Sản Phẩm Tương Tự
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {relatedProducts.map((p: any) => (
                <Link 
                  to={`/products/${p._id}`} 
                  key={p._id}
                  className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300 group flex flex-col"
                  onClick={() => window.scrollTo(0, 0)} 
                >
                  <div className="bg-gray-50 rounded-xl p-4 mb-4 h-48 flex items-center justify-center overflow-hidden">
                    <img src={p.image || 'https://via.placeholder.com/200'} alt={p.name} className="max-h-full object-contain group-hover:scale-110 transition-transform duration-300 drop-shadow-sm" />
                  </div>
                  <h3 className="font-bold text-[#0b2a4a] text-sm mb-2 line-clamp-2 leading-snug group-hover:text-[#557193] transition-colors">{p.name}</h3>
                  <p className="font-black text-red-600 mt-auto">{p.price?.toLocaleString()}đ</p>
                </Link>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}