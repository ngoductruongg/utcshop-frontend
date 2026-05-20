import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';
import { useGetBannersQuery } from '../Api/bannerApi';

// Import CSS của Swiper
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

export default function HomeBanner() {
  // Chỉ lấy những banner đang được Admin cho phép hiển thị
  const { data, isLoading } = useGetBannersQuery('?active=true');
  const banners = data?.data || [];
  const BACKEND_URL = 'http://localhost:5000';

  if (isLoading) return <div className="h-[300px] sm:h-[500px] bg-gray-200 animate-pulse rounded-2xl mx-4 sm:mx-8"></div>;
  if (banners.length === 0) return null; // Nếu không có banner nào thì ẩn luôn vùng này

  return (
    <div className="px-4 sm:px-8 py-6">
      <Swiper
        spaceBetween={30}
        centeredSlides={true}
        autoplay={{
          delay: 4000,
          disableOnInteraction: false,
        }}
        pagination={{
          clickable: true,
        }}
        navigation={true}
        modules={[Autoplay, Pagination, Navigation]}
        className="mySwiper rounded-2xl shadow-xl overflow-hidden h-[250px] sm:h-[450px] border border-gray-100"
      >
        {banners.map((item: any) => (
          <SwiperSlide key={item._id}>
            <div className="relative w-full h-full">
              <img
                src={`${BACKEND_URL}${item.imageUrl}`}
                alt={item.title}
                className="w-full h-full object-cover"
              />
              {/* Lớp phủ gradient để text nổi bật nếu bạn muốn thêm text */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end p-8 sm:p-12">
                <h2 className="text-white text-2xl sm:text-4xl font-black drop-shadow-lg">
                  {item.title !== 'Banner mới' ? item.title : ''}
                </h2>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}