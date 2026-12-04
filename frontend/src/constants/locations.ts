// Vietnamese cities/provinces for location selection
// This ensures consistency between job posting and job search

export const VIETNAM_LOCATIONS = [
    { value: 'ho-chi-minh', label: 'Hồ Chí Minh' },
    { value: 'ha-noi', label: 'Hà Nội' },
    { value: 'da-nang', label: 'Đà Nẵng' },
    { value: 'hai-phong', label: 'Hải Phòng' },
    { value: 'can-tho', label: 'Cần Thơ' },
    { value: 'bien-hoa', label: 'Biên Hòa' },
    { value: 'nha-trang', label: 'Nha Trang' },
    { value: 'hue', label: 'Huế' },
    { value: 'vung-tau', label: 'Vũng Tàu' },
    { value: 'quy-nhon', label: 'Quy Nhơn' },
    { value: 'buon-ma-thuot', label: 'Buôn Ma Thuột' },
    { value: 'thai-nguyen', label: 'Thái Nguyên' },
    { value: 'nam-dinh', label: 'Nam Định' },
    { value: 'vinh', label: 'Vinh' },
    { value: 'ha-long', label: 'Hạ Long' },
    { value: 'thanh-hoa', label: 'Thanh Hóa' },
    { value: 'long-xuyen', label: 'Long Xuyên' },
    { value: 'phan-thiet', label: 'Phan Thiết' },
    { value: 'cam-ranh', label: 'Cam Ranh' },
    { value: 'bac-ninh', label: 'Bắc Ninh' },
    { value: 'bac-giang', label: 'Bắc Giang' },
    { value: 'hai-duong', label: 'Hải Dương' },
    { value: 'hung-yen', label: 'Hưng Yên' },
    { value: 'vinh-phuc', label: 'Vĩnh Phúc' },
    { value: 'quang-ninh', label: 'Quảng Ninh' },
    { value: 'binh-duong', label: 'Bình Dương' },
    { value: 'dong-nai', label: 'Đồng Nai' },
    { value: 'ba-ria-vung-tau', label: 'Bà Rịa - Vũng Tàu' },
    { value: 'binh-phuoc', label: 'Bình Phước' },
    { value: 'tay-ninh', label: 'Tây Ninh' },
    { value: 'long-an', label: 'Long An' },
    { value: 'tien-giang', label: 'Tiền Giang' },
    { value: 'ben-tre', label: 'Bến Tre' },
    { value: 'vinh-long', label: 'Vĩnh Long' },
    { value: 'tra-vinh', label: 'Trà Vinh' },
    { value: 'dong-thap', label: 'Đồng Tháp' },
    { value: 'an-giang', label: 'An Giang' },
    { value: 'kien-giang', label: 'Kiên Giang' },
    { value: 'hau-giang', label: 'Hậu Giang' },
    { value: 'soc-trang', label: 'Sóc Trăng' },
    { value: 'bac-lieu', label: 'Bạc Liêu' },
    { value: 'ca-mau', label: 'Cà Mau' },
    { value: 'remote', label: 'Remote / Làm từ xa' },
] as const;

export type VietnamLocation = typeof VIETNAM_LOCATIONS[number]['value'];

// Helper to get label from value
export const getLocationLabel = (value: string): string => {
    const found = VIETNAM_LOCATIONS.find(loc => loc.value === value);
    return found ? found.label : value;
};
