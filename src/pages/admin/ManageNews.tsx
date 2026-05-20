import React, { useState } from 'react';
import ReactQuill from 'react-quill-new'; 
import 'react-quill-new/dist/quill.snow.css';
import { useGetNewsQuery, useCreateNewsMutation, useDeleteNewsMutation, useUpdateNewsMutation } from '../../Api/newsApi';

export default function ManageNews() {
  const { data, isLoading } = useGetNewsQuery();
  const [createNews, { isLoading: isCreating }] = useCreateNewsMutation();
  const [updateNews, { isLoading: isUpdating }] = useUpdateNewsMutation();
  const [deleteNews] = useDeleteNewsMutation();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [searchTerm, setSearchTerm] = useState(''); // 📍 TÌM KIẾM

  const newsList = data?.data || [];
  const BACKEND_URL = 'http://localhost:5000';

  // 📍 LOGIC TÌM KIẾM
  const filteredNews = newsList.filter((n: any) => 
    n.title?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    n.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const modules = { toolbar: [ [{ 'header': [1, 2, 3, false] }], ['bold', 'italic', 'underline', 'strike'], [{ 'color': [] }, { 'background': [] }], [{ 'list': 'ordered'}, { 'list': 'bullet' }], ['link', 'image'], ['clean'] ] };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => { if (e.target.files && e.target.files[0]) setSelectedFile(e.target.files[0]); };

  const resetForm = () => {
    setTitle(''); setContent(''); setSelectedFile(null); setEditingId(null);
    const fileInput = document.getElementById('fileInputNews') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return alert('Vui lòng nhập đầy đủ tiêu đề và nội dung!');
    if (!editingId && !selectedFile) return alert('Vui lòng chọn ảnh bìa cho bài viết mới!');

    const formData = new FormData();
    formData.append('title', title); formData.append('content', content);
    if (selectedFile) formData.append('thumbnail', selectedFile); 

    try {
      if (editingId) { await updateNews({ id: editingId, data: formData }).unwrap(); alert('Cập nhật bài viết thành công!'); } 
      else { await createNews(formData).unwrap(); alert('Đăng bài viết thành công!'); }
      resetForm();
    } catch (error) { alert('Lỗi xử lý bài viết!'); }
  };

  const handleEdit = (item: any) => {
    setEditingId(item._id); setTitle(item.title || item.name || ''); setContent(item.content || ''); setSelectedFile(null); 
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    try { await updateNews({ id: id, data: { isActive: !currentStatus } }).unwrap(); } 
    catch (error) { alert('Có lỗi xảy ra!'); }
  };

  const isBusy = isCreating || isUpdating;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <h1 className="text-2xl font-bold text-gray-800">📰 Quản lý Tin tức</h1>
        {/* 📍 THANH TÌM KIẾM */}
        <div className="flex items-center bg-white px-4 py-2.5 rounded-xl border border-gray-200 shadow-sm focus-within:ring-2 focus-within:ring-blue-100 w-full sm:w-64">
          <span className="text-gray-400 mr-2">🔍</span>
          <input type="text" placeholder="Tìm theo tiêu đề..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-transparent outline-none text-sm font-medium text-gray-800" />
        </div>
      </div>

      {/* FORM NHƯ CŨ */}
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-8 relative">
        {editingId && <div className="absolute top-0 left-0 w-full h-1 bg-yellow-400 rounded-t-xl"></div>}
        <h2 className="text-lg font-bold text-gray-800 mb-4">{editingId ? '✏️ Chỉnh sửa bài viết' : '✍️ Viết bài mới'}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div><label className="block text-sm font-bold text-gray-700 mb-2">Tiêu đề bài viết</label><input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border border-gray-300 p-2.5 rounded-lg outline-none focus:border-blue-500" /></div>
          <div><label className="block text-sm font-bold text-gray-700 mb-2">Ảnh bìa {editingId && <span className="font-normal text-gray-400">- Bỏ qua nếu giữ cũ</span>}</label><input id="fileInputNews" type="file" accept="image/*" onChange={handleFileChange} className="w-full border border-gray-300 p-2 rounded-lg bg-gray-50 cursor-pointer" /></div>
        </div>
        <div className="mb-6"><label className="block text-sm font-bold text-gray-700 mb-2">Nội dung</label><ReactQuill theme="snow" value={content} onChange={setContent} modules={modules} className="h-64 mb-12" /></div>
        <div className="flex gap-3">
          <button type="submit" disabled={isBusy} className={`font-bold py-2.5 px-8 rounded-lg text-white ${editingId ? 'bg-yellow-500' : 'bg-blue-600'} ${isBusy ? 'opacity-50' : ''}`}>{isBusy ? 'Đang xử lý...' : (editingId ? '💾 Lưu Thay Đổi' : '🚀 Đăng Bài')}</button>
          {editingId && <button type="button" onClick={resetForm} className="bg-gray-100 text-gray-700 font-bold py-2.5 px-6 rounded-lg">Hủy</button>}
        </div>
      </form>

      {/* DANH SÁCH BÀI VIẾT */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-bold mb-4 text-gray-800">Danh sách bài viết</h2>
        {isLoading ? <p>⏳ Đang tải...</p> : (
          <ul className="divide-y divide-gray-100">
            {filteredNews.length > 0 ? filteredNews.map((item: any) => (
              <li key={item._id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4 flex-1">
                  <img src={item.thumbnail?.startsWith('http') ? item.thumbnail : `${BACKEND_URL}${item.thumbnail}`} alt="thumb" className="w-16 h-16 object-cover rounded-lg border shadow-sm" />
                  <div>
                    <p className="font-bold text-gray-800 line-clamp-1">{item.title || item.name}</p>
                    <p className="text-xs text-gray-500 mt-1">🕒 {new Date(item.createdAt).toLocaleDateString('vi-VN')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => handleToggleActive(item._id, item.isActive)} className={`px-3 py-1.5 rounded-lg text-xs font-bold border w-[100px] ${item.isActive ? 'bg-green-50 text-green-700 border-green-200' : 'bg-gray-50 text-gray-600 border-gray-200'}`}>{item.isActive ? '✅ Đã Duyệt' : '⏳ Đang Ẩn'}</button>
                  <button onClick={() => handleEdit(item)} className="bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg text-xs font-bold border border-blue-200">✏️ Sửa</button>
                  <button onClick={() => { if(window.confirm('Xóa?')) deleteNews(item._id) }} className="bg-red-50 text-red-600 px-3 py-1.5 rounded-lg text-xs font-bold border border-red-200">🗑️ Xóa</button>
                </div>
              </li>
            )) : <p className="text-center text-gray-500 py-6">Không tìm thấy bài viết.</p>}
          </ul>
        )}
      </div>
    </div>
  );
}