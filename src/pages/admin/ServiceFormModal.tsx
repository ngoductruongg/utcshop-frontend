import { useState, useRef, useEffect } from 'react';
import Swal from 'sweetalert2';
import { useAddServiceMutation, useUpdateServiceMutation } from '../../Api/serviceApi';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any; 
};

export default function ServiceFormModal({ isOpen, onClose, initialData }: Props) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [duration, setDuration] = useState('');
  const [description, setDescription] = useState('');
  
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [addService, { isLoading: isAdding }] = useAddServiceMutation();
  const [updateService, { isLoading: isUpdating }] = useUpdateServiceMutation();

  useEffect(() => {
    if (isOpen && initialData) {
      setName(initialData.name);
      setPrice(initialData.price.toString());
      setDuration(initialData.duration.toString());
      setDescription(initialData.description || '');
      setImagePreview(initialData.image || null);
    } else if (isOpen && !initialData) {
      setName(''); setPrice(''); setDuration(''); setDescription('');
      setImageFile(null); setImagePreview(null);
    }
  }, [isOpen, initialData]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file)); 
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const formData = new FormData();
    formData.append('name', name);
    formData.append('price', price);
    formData.append('duration', duration);
    formData.append('description', description);
    
    if (imageFile) {
      formData.append('image', imageFile);
    }

    try {
      if (initialData) {
        await updateService({ id: initialData._id, data: formData }).unwrap();
        Swal.fire({
          toast: true, position: 'top-end', icon: 'success',
          title: 'Đã cập nhật dịch vụ!', showConfirmButton: false, timer: 1500
        });
      } else {
        await addService(formData).unwrap();
        Swal.fire({
          toast: true, position: 'top-end', icon: 'success',
          title: 'Thêm dịch vụ thành công!', showConfirmButton: false, timer: 1500
        });
      }
      handleClose();
    } catch (error) {
      Swal.fire({
        icon: 'error', title: 'Lỗi!', text: 'Lưu thất bại. Vui lòng thử lại!',
        customClass: { popup: 'rounded-3xl' }, confirmButtonColor: '#0b2a4a'
      });
    }
  };

  const handleClose = () => {
    setName(''); setPrice(''); setDuration(''); setDescription('');
    setImageFile(null); setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    onClose();
  };

  const isLoading = isAdding || isUpdating;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-[#0b2a4a]/60 z-[60] flex items-center justify-center p-4 sm:p-6 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl shadow-[#0b2a4a]/20 w-full max-w-2xl overflow-y-auto max-h-[90vh] border border-gray-100 flex flex-col relative">
        
        {/* HEADER */}
        <div className="p-6 sm:p-8 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white/95 backdrop-blur z-10 rounded-t-3xl">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-[#0b2a4a] uppercase tracking-widest flex items-center gap-2 border-l-4 border-[#0b2a4a] pl-3">
              {initialData ? 'Sửa Dịch Vụ' : 'Thêm Dịch Vụ Mới'}
            </h2>
            <p className="text-xs text-gray-500 font-medium mt-1 pl-4">
              {initialData ? 'Cập nhật thông tin dịch vụ đang có' : 'Điền đầy đủ thông tin để tạo dịch vụ mới'}
            </p>
          </div>
          <button 
            onClick={handleClose} 
            className="w-10 h-10 rounded-full bg-gray-50 text-gray-400 hover:text-red-500 hover:bg-red-50 flex items-center justify-center text-2xl font-bold transition-colors"
          >
            &times;
          </button>
        </div>

        {/* BODY FORM */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6 flex-1">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Tên dịch vụ <span className="text-red-500">*</span></label>
              <input 
                type="text" required value={name} onChange={(e) => setName(e.target.value)} 
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#0b2a4a]/20 focus:border-[#0b2a4a] transition-all text-sm font-bold text-[#0b2a4a] outline-none" 
                placeholder="VD: Cắt tóc nam chuẩn Barber" 
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Giá (VNĐ) <span className="text-red-500">*</span></label>
                <input 
                  type="number" required value={price} onChange={(e) => setPrice(e.target.value)} 
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#0b2a4a]/20 focus:border-[#0b2a4a] transition-all text-sm font-bold text-red-600 outline-none" 
                  placeholder="100000" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Thời gian <span className="text-red-500">*</span></label>
                <div className="relative">
                  <input 
                    type="number" required value={duration} onChange={(e) => setDuration(e.target.value)} 
                    className="w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#0b2a4a]/20 focus:border-[#0b2a4a] transition-all text-sm font-bold text-[#0b2a4a] outline-none" 
                    placeholder="30" 
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400">Phút</span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Mô tả chi tiết</label>
            <textarea 
              value={description} onChange={(e) => setDescription(e.target.value)} rows={3} 
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#0b2a4a]/20 focus:border-[#0b2a4a] transition-all text-sm font-medium text-gray-700 outline-none resize-none custom-scrollbar" 
              placeholder="Mô tả ngắn gọn về dịch vụ để khách hàng hiểu rõ hơn..."
            ></textarea>
          </div>

          <div className="border-2 border-dashed border-gray-200 rounded-2xl p-6 bg-gray-50 text-center hover:border-[#0b2a4a] transition-colors relative group">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">Hình ảnh minh họa</label>
            
            {imagePreview ? (
              <div className="relative inline-block">
                <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-xl overflow-hidden shadow-md border-4 border-white">
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                </div>
                <button 
                  type="button" 
                  onClick={() => { setImageFile(null); setImagePreview(null); if(fileInputRef.current) fileInputRef.current.value=''; }} 
                  className="absolute -top-3 -right-3 bg-red-500 hover:bg-red-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold shadow-lg transition-transform hover:scale-110 border-2 border-white"
                  title="Xóa ảnh"
                >
                  &times;
                </button>
              </div>
            ) : (
              <div className="py-2">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-3 shadow-sm border border-gray-100 group-hover:scale-110 transition-transform">
                  <span className="text-2xl">📷</span>
                </div>
                <button 
                  type="button" 
                  onClick={() => fileInputRef.current?.click()} 
                  className="bg-white border border-gray-200 text-[#0b2a4a] px-6 py-2.5 rounded-xl font-bold hover:bg-gray-50 transition shadow-sm text-sm"
                >
                  Chọn ảnh từ máy
                </button>
                <p className="text-[10px] uppercase tracking-widest font-bold text-gray-400 mt-3">Hỗ trợ JPG, PNG. Tối đa 5MB.</p>
              </div>
            )}
            
            <input type="file" ref={fileInputRef} onChange={handleImageChange} accept="image/png, image/jpeg, image/webp" className="hidden" />
          </div>

          {/* FOOTER (Sticky) */}
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-6 border-t border-gray-100 sticky bottom-0 bg-white/95 backdrop-blur pb-2 z-10 mt-auto">
            <button 
              type="button" 
              onClick={handleClose} 
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-bold text-gray-500 bg-gray-50 hover:bg-gray-100 border border-gray-200 transition-colors uppercase tracking-wider text-sm"
            >
              Hủy bỏ
            </button>
            {/* 📍 NÚT SUBMIT ĐÃ CHUYỂN SANG MÀU XANH NAVY */}
            <button 
              type="submit" 
              disabled={isLoading} 
              className="w-full sm:w-auto px-10 py-3.5 rounded-xl font-black text-white bg-[#0b2a4a] hover:bg-[#081e36] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-[#0b2a4a]/20 flex items-center justify-center gap-2 uppercase tracking-widest text-sm"
            >
              {isLoading ? (
                <span className="animate-pulse">⏳ Đang lưu...</span>
              ) : (
                initialData ? '💾 Cập nhật Dịch Vụ' : '✨ Tạo Dịch Vụ Mới'
              )}
            </button>
          </div>
        </form>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.95) translateY(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 8px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
      `}</style>
    </div>
  );
}