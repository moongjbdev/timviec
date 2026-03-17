# Jobify – Frontend

> Giao diện web cho nền tảng tuyển dụng trực tuyến, xây dựng với **Next.js 15** và **React 19**.

## ✨ Tính năng chính

### 🏠 Trang công khai
- **Trang chủ**: Giới thiệu nền tảng, tìm kiếm nhanh việc làm
- **Danh sách việc làm**: Tìm kiếm, lọc theo vị trí, mức lương, loại hình, kinh nghiệm
- **Chi tiết việc làm**: Xem đầy đủ thông tin & ứng tuyển trực tiếp
- **Danh sách công ty**: Duyệt các công ty đang tuyển dụng
- **Hồ sơ ứng viên**: Xem thông tin ứng viên công khai

### 🔐 Xác thực
- Đăng ký / Đăng nhập với form validation (Zod + React Hook Form)
- Phân quyền route theo role (Candidate / Recruiter / Admin)
- Protected routes với middleware

### 👤 Dashboard Ứng viên
- **Hồ sơ cá nhân**: Cập nhật thông tin, avatar, kỹ năng
- **Đơn ứng tuyển**: Theo dõi trạng thái đơn đã nộp
- **Việc làm đã lưu**: Quản lý danh sách yêu thích
- **Cài đặt tài khoản**: Đổi mật khẩu, quản lý tài khoản

### 🏢 Dashboard Nhà tuyển dụng
- **Quản lý việc làm**: Tạo, sửa, xóa bài đăng tuyển
- **Quản lý đơn ứng tuyển**: Duyệt, chấp nhận, từ chối ứng viên
- **Thông tin công ty**: Cập nhật hồ sơ công ty
- **Thành viên công ty**: Quản lý đội ngũ recruiter

### 🛡️ Admin Panel
- **Quản lý người dùng**: Xem, khóa/mở tài khoản
- **Quản lý công ty**: Phê duyệt đăng ký, xét duyệt yêu cầu cập nhật
- **Quản lý việc làm**: Giám sát bài đăng trên toàn hệ thống
- **Cài đặt hệ thống**: Cấu hình nền tảng

### 🤖 AI Chatbot
- Chat trực tiếp với AI để tư vấn việc làm
- Tìm kiếm & so sánh công việc thông qua chatbot

## 🛠️ Công nghệ sử dụng

| Thành phần | Công nghệ |
|---|---|
| Framework | Next.js 15 (App Router + Turbopack) |
| UI Library | React 19 |
| Ngôn ngữ | TypeScript |
| Styling | Tailwind CSS 4 |
| UI Components | Radix UI + Shadcn/ui |
| State Management | Zustand |
| Server State | TanStack React Query |
| Form Handling | React Hook Form + Zod validation |
| HTTP Client | Axios |
| Icons | Lucide React |
| Notifications | Sonner (Toast) |
| Date Utilities | date-fns |

## 📁 Cấu trúc dự án

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/             # Trang đăng nhập, đăng ký
│   ├── (main)/             # Trang công khai (jobs, companies, candidates)
│   ├── (dashboard)/        # Dashboard ứng viên & nhà tuyển dụng
│   └── (admin)/            # Admin panel
├── components/
│   ├── ui/                 # UI primitives (Shadcn/ui)
│   ├── common/             # Shared components
│   ├── layout/             # Header, Sidebar, Footer
│   ├── jobs/               # Job-related components
│   ├── candidate/          # Candidate components
│   ├── chat/               # AI Chatbot components
│   └── features/           # Feature-specific components
├── hooks/                  # Custom React hooks
├── lib/                    # Utilities & API client
├── stores/                 # Zustand stores
├── types/                  # TypeScript types/interfaces
├── constants/              # App constants & enums
└── middleware.ts           # Auth middleware & route protection
```

## 🚀 Cài đặt & Chạy

### Yêu cầu
- **Node.js 18+**
- **Backend API** đang chạy (xem [jobify-backend](https://github.com/khanhminhbui/jobify-backend))

### 1. Cài đặt dependencies

```bash
npm install
```

### 2. Chạy development server

```bash
npm run dev
```

Ứng dụng sẽ chạy tại `http://localhost:3000`

### 3. Build production

```bash
npm run build
npm start
```

## 📸 Các trang chính

| Trang | Đường dẫn | Mô tả |
|---|---|---|
| Trang chủ | `/` | Landing page & tìm kiếm nhanh |
| Việc làm | `/jobs` | Danh sách & bộ lọc việc làm |
| Chi tiết việc | `/jobs/:id` | Thông tin chi tiết & ứng tuyển |
| Công ty | `/companies` | Danh sách công ty |
| Đăng nhập | `/login` | Đăng nhập tài khoản |
| Đăng ký | `/register` | Tạo tài khoản mới |
| Dashboard | `/dashboard` | Tổng quan ứng viên |
| Employer | `/employer` | Quản lý tuyển dụng |
| Admin | `/admin` | Quản trị hệ thống |

## 📄 License

This project is for educational purposes.
