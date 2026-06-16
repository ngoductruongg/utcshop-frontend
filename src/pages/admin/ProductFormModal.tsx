import { useState, useRef, useEffect } from 'react';
import Swal from 'sweetalert2'; // 📍 IMPORT SWEETALERT2
import { useAddProductMutation, useUpdateProductMutation } from '../../Api/productApi';
import { useGetCategoriesQuery } from '../../Api/categoryApi'; 

type Props = {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any; 
};

export default function ProductFormModal({ isOpen, onClose, initialData }: Props) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState(''); 
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  
  // STATE CHO NÚT DUYỆT (Mặc định là false - Ẩn)
  const [isActive, setIsActive] = useState(false);
  
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  const [subImageFiles, setSubImageFiles] = useState<File[]>([]);
  const [subImagePreviews, setSubImagePreviews] = useState<string[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const subFileInputRef = useRef<HTMLInputElement>(null);

  const [addProduct, { isLoading: isAdding }] = useAddProductMutation();
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();
  
  const { data: categories, isLoading: isCategoriesLoading } = useGetCategoriesQuery();

  useEffect(() => {
    if (isOpen && initialData) {
      setName(initialData.name);
      setPrice(initialData.price.toString());
      setStock(initialData.stock ? initialData.stock.toString() : '0');
      setDescription(initialData.description || '');
      setImagePreview(initialData.image || null);
      setIsActive(initialData.isActive ?? false);
      
      if (initialData.images && initialData.images.length > 0) {
        setSubImagePreviews(initialData.images);
      } else {
        setSubImagePreviews([]);
      }
      
      const catId = initialData.category?._id || initialData.category || '';
      setCategoryId(catId);
      
    } else if (isOpen && !initialData) {
      setName(''); setPrice(''); setStock(''); setDescription(''); setCategoryId('');
      setImageFile(null); setImagePreview(null);
      setSubImageFiles([]); setSubImagePreviews([]);
      setIsActive(false); 
    }
  }, [isOpen, initialData]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file)); 
    }
  };

  const handleSubImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setSubImageFiles(filesArray);
      
      const previewsArray = filesArray.map(file => URL.createObjectURL(file));
      setSubImagePreviews(previewsArray);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 📍 BỔ SUNG LOGIC KIỂM TRA SỐ ÂM TRƯỚC KHI GỬI API
    if (Number(price) < 0 || Number(stock) < 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Dữ liệu không hợp lệ',
        text: 'Giá bán và Số lượng tồn kho không được phép nhỏ hơn 0!',
        confirmButtonColor: '#0b2a4a',
        customClass: { popup: 'rounded-3xl' }
      });
      return; // Chặn tiến trình submit
    }
    
    const formData = new FormData();
    formData.append('name', name);
    formData.append('price', price);
    formData.append('stock', stock);
    formData.append('category', categoryId); 
    formData.append('description', description);
    formData.append('isActive', isActive.toString());
    
    if (imageFile) formData.append('image', imageFile);

    if (subImageFiles && subImageFiles.length > 0) {
      subImageFiles.forEach((file) => {
        formData.append('images', file);
      });
    }

    try {
      if (initialData) {
        await updateProduct({ id: initialData._id, data: formData }).unwrap();
        // 📍 THÔNG BÁO CẬP NHẬT BẰNG SWAL
        Swal.fire({
          toast: true, position: 'top-end', icon: 'success',
          title: 'Đã cập nhật sản phẩm!', showConfirmButton: false, timer: 1500
        });
      } else {
        await addProduct(formData).unwrap();
        // 📍 THÔNG BÁO THÊM MỚI BẰNG SWAL
        Swal.fire({
          toast: true, position: 'top-end', icon: 'success',
          title: 'Thêm sản phẩm thành công!', showConfirmButton: false, timer: 1500
        });
      }
      handleClose();
    } catch (error) {
      Swal.fire({
        icon: 'error', title: 'Lỗi hệ thống', text: 'Xử lý thất bại. Vui lòng kiểm tra lại Backend!',
        confirmButtonColor: '#0b2a4a', customClass: { popup: 'rounded-3xl' }
      });
    }
  };

  const handleClose = () => {
    setName(''); setPrice(''); setStock(''); setDescription(''); setCategoryId('');
    setImageFile(null); setImagePreview(null);
    setSubImageFiles([]); setSubImagePreviews([]);
    setIsActive(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (subFileInputRef.current) subFileInputRef.current.value = '';
    onClose();
  };

  const isLoading = isAdding || isUpdating;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-[#0b2a4a]/80 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl flex flex-col max-h-[90vh] border border-gray-100 animate-slide-up relative overflow-hidden">
        
        {/* Đường viền gradient trên cùng */}
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-[#0b2a4a] to-[#926533] z-20"></div>

        {/* Header Modal */}
        <div className="p-5 sm:p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50 shrink-0 mt-1.5 z-10">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-[#0b2a4a] uppercase tracking-widest border-l-4 border-[#926533] pl-3">
              {initialData ? 'Sửa Sản Phẩm' : 'Thêm Sản Phẩm Mới'}
            </h2>
            <p className="text-gray-500 text-[11px] font-bold mt-1.5 pl-4 uppercase tracking-wider">Điền đầy đủ thông tin hàng hóa</p>
          </div>
          <button onClick={handleClose} className="w-10 h-10 flex items-center justify-center rounded-full bg-white text-gray-400 hover:text-red-500 hover:bg-red-50 border border-gray-200 text-2xl font-bold transition-colors">
            &times;
          </button>
        </div>

        {/* Body Modal */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-5 sm:p-8 bg-white">
          <form id="productForm" onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="md:col-span-4">
                <label className="block text-[11px] font-black text-gray-500 uppercase tracking-widest mb-2">Tên sản phẩm <span className="text-red-500">*</span></label>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0b2a4a]/20 focus:border-[#0b2a4a] text-sm font-bold text-[#0b2a4a] transition-all bg-gray-50 focus:bg-white" placeholder="Ví dụ: Sáp vuốt tóc Volcanic Clay" />
              </div>
              
              <div className="md:col-span-1">
                <label className="block text-[11px] font-black text-gray-500 uppercase tracking-widest mb-2">Giá bán (VNĐ) <span className="text-red-500">*</span></label>
                {/* 📍 THÊM THUỘC TÍNH min="0" VÀO ĐÂY */}
                <input type="number" min="0" required value={price} onChange={(e) => setPrice(e.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0b2a4a]/20 focus:border-[#0b2a4a] text-sm font-bold text-red-600 transition-all bg-gray-50 focus:bg-white" placeholder="250000" />
              </div>

              <div className="md:col-span-1">
                <label className="block text-[11px] font-black text-gray-500 uppercase tracking-widest mb-2">Kho (Hộp) <span className="text-red-500">*</span></label>
                {/* 📍 THÊM THUỘC TÍNH min="0" VÀO ĐÂY */}
                <input type="number" min="0" required value={stock} onChange={(e) => setStock(e.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0b2a4a]/20 focus:border-[#0b2a4a] text-sm font-bold text-[#0b2a4a] transition-all bg-gray-50 focus:bg-white" placeholder="100" />
              </div>

              <div className="md:col-span-1">
                <label className="block text-[11px] font-black text-gray-500 uppercase tracking-widest mb-2">Danh mục <span className="text-red-500">*</span></label>
                <select 
                  required 
                  value={categoryId} 
                  onChange={(e) => setCategoryId(e.target.value)} 
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0b2a4a]/20 focus:border-[#0b2a4a] text-sm font-bold text-[#0b2a4a] transition-all bg-gray-50 focus:bg-white cursor-pointer"
                  disabled={isCategoriesLoading}
                >
                  <option value="" disabled>-- Chọn --</option>
                  {categories?.map((cat: any) => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              {/* Ô CHECKBOX DUYỆT SẢN PHẨM */}
              <div className="md:col-span-1 flex items-end">
                <label className="flex items-center cursor-pointer gap-3 bg-gray-50 px-4 py-3 rounded-xl border border-gray-200 hover:border-[#0b2a4a] transition-all w-full h-[46px] group">
                  <div className="relative flex items-center">
                    <input 
                      type="checkbox" 
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="peer w-5 h-5 opacity-0 absolute cursor-pointer"
                    />
                    <div className="w-5 h-5 border-2 border-gray-300 rounded flex items-center justify-center peer-checked:bg-[#0b2a4a] peer-checked:border-[#0b2a4a] transition-colors">
                      <svg className="w-3 h-3 text-white opacity-0 peer-checked:opacity-100" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                    </div>
                  </div>
                  <span className="text-[11px] font-black text-gray-600 uppercase tracking-widest group-hover:text-[#0b2a4a]">Duyệt (Hiện)</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-black text-gray-500 uppercase tracking-widest mb-2">Mô tả sản phẩm</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0b2a4a]/20 focus:border-[#0b2a4a] text-sm font-medium text-gray-700 transition-all bg-gray-50 focus:bg-white resize-none" placeholder="Thành phần, công dụng, cách sử dụng..."></textarea>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* KHU VỰC TẢI ẢNH CHÍNH */}
              <div className="border-2 border-dashed border-gray-300 rounded-2xl p-6 bg-gray-50 text-center hover:border-[#0b2a4a] hover:bg-blue-50/30 transition-all group">
                <label className="block text-[11px] font-black text-[#0b2a4a] uppercase tracking-widest mb-4">Ảnh chính (1 ảnh) <span className="text-red-500">*</span></label>
                {imagePreview ? (
                  <div className="relative inline-block">
                    <img src={imagePreview} alt="Preview" className="h-32 w-32 object-cover rounded-xl shadow-md border bg-white p-1" />
                    <button type="button" onClick={() => { setImageFile(null); setImagePreview(null); if(fileInputRef.current) fileInputRef.current.value=''; }} className="absolute -top-3 -right-3 bg-white text-red-500 hover:text-white hover:bg-red-500 border border-gray-200 rounded-full w-8 h-8 flex items-center justify-center font-black shadow-md transition-colors">✕</button>
                  </div>
                ) : (
                  <div className="py-4 flex flex-col items-center">
                    <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center shadow-sm mb-3 text-2xl text-gray-400 group-hover:text-[#0b2a4a] group-hover:scale-110 transition-all">📸</div>
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="text-xs font-black uppercase tracking-widest bg-white border border-gray-200 text-[#0b2a4a] px-5 py-2.5 rounded-xl hover:border-[#0b2a4a] transition-all shadow-sm">
                      Chọn Ảnh
                    </button>
                  </div>
                )}
                <input type="file" ref={fileInputRef} onChange={handleImageChange} accept="image/png, image/jpeg, image/webp" className="hidden" />
              </div>

              {/* KHU VỰC TẢI ẢNH PHỤ */}
              <div className="border-2 border-dashed border-gray-300 rounded-2xl p-6 bg-gray-50 text-center hover:border-[#0b2a4a] hover:bg-blue-50/30 transition-all group">
                <label className="block text-[11px] font-black text-[#0b2a4a] uppercase tracking-widest mb-4">Album ảnh phụ (Tối đa 5 ảnh)</label>
                {subImagePreviews.length > 0 ? (
                  <div className="flex flex-col items-center">
                    <div className="flex flex-wrap gap-3 justify-center mb-4">
                      {subImagePreviews.map((preview, idx) => (
                        <div key={idx} className="w-14 h-14 bg-white rounded-lg p-1 shadow-sm border border-gray-200 shrink-0">
                          <img src={preview} alt={`Sub preview ${idx}`} className="w-full h-full object-cover rounded" />
                        </div>
                      ))}
                    </div>
                    <button type="button" onClick={() => { setSubImageFiles([]); setSubImagePreviews([]); if(subFileInputRef.current) subFileInputRef.current.value=''; }} className="text-[11px] font-black uppercase tracking-widest text-red-500 hover:text-white hover:bg-red-500 px-4 py-2 border border-red-200 rounded-lg transition-colors">
                      ✕ Xóa Tất Cả
                    </button>
                  </div>
                ) : (
                  <div className="py-4 flex flex-col items-center">
                    <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center shadow-sm mb-3 text-2xl text-gray-400 group-hover:text-[#0b2a4a] group-hover:scale-110 transition-all">🖼️</div>
                    <button type="button" onClick={() => subFileInputRef.current?.click()} className="text-xs font-black uppercase tracking-widest bg-white border border-gray-200 text-[#0b2a4a] px-5 py-2.5 rounded-xl hover:border-[#0b2a4a] transition-all shadow-sm">
                      Tải Lên Album
                    </button>
                    <p className="text-[10px] font-bold text-gray-400 mt-3">* Giữ phím <kbd className="px-1 py-0.5 bg-gray-200 rounded text-gray-600">Ctrl</kbd> để chọn nhiều ảnh</p>
                  </div>
                )}
                <input type="file" multiple ref={subFileInputRef} onChange={handleSubImagesChange} accept="image/png, image/jpeg, image/webp" className="hidden" />
              </div>

            </div>
          </form>
        </div>

        {/* Footer Modal */}
        <div className="p-5 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 shrink-0 rounded-b-3xl">
          <button type="button" onClick={handleClose} className="px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest bg-white text-gray-500 hover:text-gray-800 hover:bg-gray-200 border border-gray-200 transition-colors shadow-sm">
            Hủy Bỏ
          </button>
          
          {/* LƯU Ý: Nút Submit phải gắn form="productForm" để kích hoạt Submit ở Form bên trong Body */}
          <button type="submit" form="productForm" disabled={isLoading} className="px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest bg-[#0b2a4a] text-white hover:bg-[#081e36] disabled:bg-gray-400 disabled:shadow-none shadow-lg shadow-[#0b2a4a]/20 transition-all flex items-center gap-2">
            {isLoading ? '⏳ ĐANG LƯU...' : (initialData ? '💾 CẬP NHẬT' : '💾 LƯU SẢN PHẨM')}
          </button>
        </div>
      </div>

      <style>{`
        .animate-slide-up { animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
        
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 8px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
      `}</style>
    </div>
  );
}