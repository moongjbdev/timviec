# Jobify – Backend API

> RESTful API cho nền tảng tuyển dụng trực tuyến, xây dựng với **Spring Boot 3.5** và **Java 21**.

## ✨ Tính năng chính

### 🔐 Xác thực & Phân quyền
- Đăng ký / Đăng nhập với JWT (Access Token + Refresh Token)
- Phân quyền theo role: **Candidate**, **Recruiter**, **Admin**
- Token blacklist sử dụng **Redis** để xử lý logout & bảo mật

### 💼 Quản lý việc làm
- CRUD việc làm với đầy đủ thông tin (vị trí, mức lương, kỹ năng, loại hình, ...)
- Tìm kiếm & lọc nâng cao: theo tên, địa điểm, mức lương, loại hình công việc, kinh nghiệm
- Lưu việc làm yêu thích (Saved Jobs)

### 📝 Ứng tuyển
- Ứng viên nộp đơn ứng tuyển kèm CV (file upload)
- Nhà tuyển dụng quản lý, duyệt, từ chối đơn ứng tuyển
- Theo dõi trạng thái ứng tuyển (Pending → Accepted / Rejected)

### 🏢 Quản lý công ty
- Đăng ký & xác minh thông tin công ty
- Upload logo, tài liệu xác minh
- Yêu cầu cập nhật thông tin công ty (cần Admin phê duyệt)
- Quản lý thành viên công ty (mời Recruiter)

### 👤 Hồ sơ ứng viên
- Quản lý thông tin cá nhân, kỹ năng, kinh nghiệm
- Upload & quản lý avatar, CV

### 🤖 AI Chatbot
- Tích hợp **Google Gemini API** cho chatbot tư vấn việc làm
- Hỗ trợ tìm kiếm, so sánh, gợi ý công việc phù hợp

### 📊 Gợi ý việc làm
- Hệ thống recommendation dựa trên kỹ năng ứng viên

### 🛡️ Admin Dashboard API
- Quản lý người dùng (khóa/mở tài khoản)
- Phê duyệt công ty & yêu cầu cập nhật
- Thống kê tổng quan hệ thống

## 🛠️ Công nghệ sử dụng

| Thành phần | Công nghệ |
|---|---|
| Framework | Spring Boot 3.5.9 |
| Ngôn ngữ | Java 21 |
| Database | PostgreSQL 16 |
| Cache & Token Store | Redis (Redis Stack) |
| Object Storage | MinIO |
| Security | Spring Security + JWT |
| API Docs | Swagger / OpenAPI (SpringDoc) |
| ORM | Spring Data JPA / Hibernate |
| Validation | Jakarta Bean Validation |
| AI Integration | Google Gemini API |
| Build Tool | Maven |
| Containerization | Docker & Docker Compose |

## 📁 Kiến trúc dự án

```
src/main/java/com/khanhminhbui/jobify/
├── config/          # Cấu hình (Security, MinIO, JWT, Gemini, OpenAPI)
├── controller/      # REST Controllers (13 controllers)
├── service/         # Business Logic Layer
│   └── impl/        # Service Implementations
├── repository/      # Data Access Layer (Spring Data JPA)
│   └── specification/  # Dynamic query với JPA Specification
├── entity/          # JPA Entities
├── dto/             # Request/Response DTOs
├── mapper/          # Entity ↔ DTO Mappers
├── security/        # JWT Filter, UserDetailsService
├── exception/       # Global Exception Handling
└── common/          # Enums, Utilities, Validation
```

## 🚀 Cài đặt & Chạy

### Yêu cầu
- **Java 21+**
- **Docker & Docker Compose**

### 1. Khởi động các services phụ trợ

```bash
docker-compose up -d
```

Lệnh này sẽ khởi động:
- **PostgreSQL** (port 5432)
- **Redis Stack** (port 6379, dashboard port 8001)
- **MinIO** (API port 9000, console port 9001)

### 2. Chạy ứng dụng

```bash
./mvnw spring-boot:run
```

Ứng dụng sẽ chạy tại `http://localhost:8080`

### 3. API Documentation

Truy cập Swagger UI: `http://localhost:8080/swagger-ui.html`

## 📌 API Endpoints tổng quan

| Module | Endpoint | Mô tả |
|---|---|---|
| Auth | `/api/v1/auth/**` | Đăng ký, đăng nhập, refresh token, logout |
| Jobs | `/api/v1/jobs/**` | CRUD & tìm kiếm việc làm |
| Applications | `/api/v1/applications/**` | Nộp & quản lý đơn ứng tuyển |
| Companies | `/api/v1/companies/**` | Quản lý thông tin công ty |
| Candidates | `/api/v1/candidates/**` | Hồ sơ ứng viên |
| Recruiters | `/api/v1/recruiters/**` | Quản lý recruiter |
| Saved Jobs | `/api/v1/saved-jobs/**` | Lưu việc làm yêu thích |
| Files | `/api/v1/files/**` | Upload/download files |
| Chat | `/api/v1/chat/**` | AI Chatbot |
| Admin | `/api/v1/admin/**` | Quản trị hệ thống |

## 📄 License

This project is for educational purposes.
