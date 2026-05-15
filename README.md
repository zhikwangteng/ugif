# UGift - Custom Gift Box Ordering Platform
# UGift - 定制礼盒订购平台

## English

### Overview
UGift is a modern, production-ready web application for custom gift box ordering. Users can select a gift box, browse and add items, with automatic volume validation to ensure items fit inside the box. The system features role-based access control with separate admin and user experiences.

**Live Demo:** Coming soon to Vercel

### Features ✨

#### User Features
- 🎁 Browse gift boxes and items
- 📦 Add/remove items from selected gift box
- 🔍 Real-time volume validation and capacity tracking
- 🛒 Persistent shopping cart (LocalStorage)
- 💰 Checkout with recipient details and custom message
- 📜 Order history and tracking
- 🌐 Bilingual support (English/Mandarin)

#### Admin Features
- 📊 Dashboard with all management options
- 🎁 Gift box CRUD (Create, Read, Update, Delete)
- 📦 Item management with stock tracking
- 📋 Order status management (PENDING → PAID → PACKING → SHIPPED → COMPLETED)
- 👥 User role-based access control

### Tech Stack
- **Frontend:** Next.js 14, React 18, TypeScript, TailwindCSS, shadcn/ui
- **Backend:** Next.js API Routes
- **Database:** PostgreSQL with Prisma ORM
- **Authentication:** NextAuth with JWT sessions
- **Deployment:** Vercel

### Project Structure
```
ugift/
├── app/
│   ├── (auth)/              # Auth pages (login, register)
│   ├── admin/               # Admin dashboard and management
│   ├── giftboxes/           # Public gift box catalog
│   ├── items/               # Public item catalog
│   ├── checkout/            # Checkout page
│   ├── orders/              # User order history
│   ├── api/                 # REST API endpoints
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Home page
├── components/              # Reusable React components
├── hooks/                   # Custom React hooks
├── lib/                     # Utility functions (auth, volume calc)
├── types/                   # TypeScript type definitions
├── services/                # Business logic services
├── styles/                  # Global styles
├── prisma/                  # Database schema and migrations
├── public/                  # Static assets
├── middleware.ts            # NextAuth middleware
├── .env.example             # Environment variables template
├── next.config.mjs          # Next.js configuration
├── tailwind.config.ts       # TailwindCSS configuration
└── tsconfig.json            # TypeScript configuration
```

### Prerequisites
- Node.js 18+ (LTS recommended)
- npm or yarn package manager
- PostgreSQL 14+ database
- Git

### Installation & Local Development

#### 1. Clone Repository
```bash
git clone https://github.com/zhikwangteng/ugif.git
cd ugif
```

#### 2. Install Dependencies
```bash
npm install
```

#### 3. Environment Setup
```bash
# Copy environment template
cp .env.example .env.local

# Edit .env.local with your database and NextAuth settings.
# Do not commit .env.local to version control.
```

**Example .env.local:**
```
DATABASE_URL="postgresql://postgres:<password>@localhost:5432/ugift?schema=public"
NEXTAUTH_SECRET="your-generated-secret-key"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

> Keep your `DATABASE_URL` and `NEXTAUTH_SECRET` private. `.env*` is already ignored by Git.

##### Using pgAdmin
If you use pgAdmin:
1. Create or connect to a PostgreSQL server.
2. In pgAdmin, create a database named `ugift`.
3. Note the connection details: host, port, database, username, password.
4. Use that connection string in `DATABASE_URL`.

Example:
```
DATABASE_URL="postgresql://postgres:MyP%402003@localhost:5432/ugift?schema=public"
```

If your password includes special characters such as `@`, `:` or `/`, URL-encode them.
For example, `Teng@2003` becomes `Teng%402003`.

If you connect to a managed provider, include any SSL/query options your provider requires.

##### Prisma CLI environment
Prisma CLI reads `.env` by default, not `.env.local`.
After creating `.env.local`, also copy it to `.env` so Prisma commands can read the same database connection:

On macOS/Linux:
```bash
cp .env.local .env
```

On Windows PowerShell:
```powershell
copy .env.local .env
```

Then run:
```bash
npm run db:push
npx prisma generate
npm run seed
```

If you prefer, you can also set `DATABASE_URL` directly in your shell before running Prisma.

> Admin login after seeding:
> - Email: `admin@ugift.com`
> - Password: `admin123`

#### 4. Database Setup

After `.env.local` is configured, sync the database schema:
```bash
npm run db:push
```

If you changed the Prisma schema after first creating the database, also regenerate the Prisma client:
```bash
npx prisma generate
```

**Important:** Load sample data for development and testing:
```bash
npm run seed
```

If you get a runtime error like `PrismaClientKnownRequestError: column ... does not exist`, it means the database schema is out of sync with `prisma/schema.prisma`. In that case rerun:
```bash
npm run db:push
npx prisma generate
```

> `npm run seed` is for development only. It deletes existing records and should never run on a production database.

This seed script creates:
- 1 admin account (admin@ugift.com / admin123)
- 3 test user accounts (user1/2/3@ugift.com / user123)
- 3 gift boxes (Small, Medium, Large)
- 12 items (Chocolates, Tea, Candles, Wine, etc.)

Without seeding, the app will have empty catalogs and you won't see any gift boxes or items.

#### 5. Real startup data and production setup

To use real data instead of seeded sample data:
1. Provision a managed PostgreSQL database like Neon, Supabase, Azure Database for PostgreSQL, AWS RDS, or Railway.
2. Create a database user with a strong password.
3. Set `DATABASE_URL` in `.env.local` to the managed database connection string.
4. Set a secure `NEXTAUTH_SECRET`:
   ```bash
   NEXTAUTH_SECRET="$(openssl rand -base64 32)"
   ```
5. Run Prisma to create the schema:
   ```bash
   npm run db:push
   ```
   or for a migration workflow:
   ```bash
   npx prisma migrate dev --name init
   ```
6. Do not run `npm run seed` against your real startup database.
7. Load real catalog and inventory data using the admin dashboard, a CSV import script, or an external data migration process.

#### 6. Production deployment

In production, store secrets in your deployment platform and never commit them.
For example, in Vercel set:
```
DATABASE_URL=your-production-postgresql-url
NEXTAUTH_SECRET=your-production-secret
NEXTAUTH_URL=https://your-domain.vercel.app
NEXT_PUBLIC_SITE_URL=https://your-domain.vercel.app
```

Then deploy your schema:
```bash
npx prisma migrate deploy
```

Do not run the development seed script in production. Instead, import real data through admin tools or your own secure import pipeline.

#### 5. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

**Test Accounts:**
- Admin: `admin@ugift.com` / `admin123`
- User: `user1@ugift.com` / `user123`

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server (with hot reload) |
| `npm run build` | Build for production |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run prisma` | Access Prisma CLI |
| `npm run db:push` | Sync database schema (development only) |
| `npm run db:studio` | Open Prisma Studio visual editor |
| `npm run seed` | Seed database with sample data |

### Deployment to Vercel

#### 1. Prepare Repository
```bash
git add .
git commit -m "Ready for Vercel deployment"
git push
```

#### 2. Connect to Vercel
- Visit [vercel.com/new](https://vercel.com/new)
- Import GitHub repository
- Vercel auto-detects Next.js project

#### 3. Environment Variables
In Vercel dashboard, go to Settings → Environment Variables and add:
```
DATABASE_URL=your-production-postgresql-url
NEXTAUTH_SECRET=your-production-secret
NEXTAUTH_URL=https://your-domain.vercel.app
NEXT_PUBLIC_SITE_URL=https://your-domain.vercel.app
```

For PostgreSQL, consider:
- **AWS RDS** - Fully managed PostgreSQL
- **Railway** - Simple PostgreSQL hosting (railway.app)
- **Neon** - Serverless PostgreSQL (neon.tech)

#### 4. Database Migration on Vercel
After deployment, run migrations:
```bash
# Using Vercel CLI
vercel env pull .env.production.local
npm run db:push
npm run seed
```

Or in Vercel dashboard, use Deployments → Logs to run commands.

#### 5. Deploy
```bash
git push  # Vercel auto-deploys on push to main
```

### Volume Calculation Logic

The gift box fitting system prevents orders with items that exceed box capacity:

```
Box Volume = width × height × length
Total Items Volume = sum(item_width × item_height × item_length × quantity)

Rule: Total Items Volume ≤ Box Volume
```

**Frontend:** ⚠️ Warning displayed, checkout disabled if exceeded
**Backend:** ✅ Order creation rejected if validation fails

### API Endpoints

#### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login (via NextAuth)
- `POST /api/auth/logout` - User logout (via NextAuth)

#### Gift Boxes (Admin only)
- `GET /api/giftboxes` - List all boxes
- `POST /api/giftboxes` - Create new box
- `PATCH /api/giftboxes/[id]` - Update box
- `DELETE /api/giftboxes/[id]` - Delete box

#### Items (Admin only)
- `GET /api/items` - List all items
- `POST /api/items` - Create new item
- `PATCH /api/items/[id]` - Update item
- `DELETE /api/items/[id]` - Delete item

#### Orders (Authenticated users)
- `POST /api/orders` - Create order
- `GET /api/orders` - List user's orders (or all orders if admin)
- `GET /api/orders/[id]` - Get order details
- `PATCH /api/orders/[id]` - Update order status (admin only)

### Database Schema

**Users**
```typescript
- id (UUID)
- name (String)
- email (String, unique)
- password (hashed)
- role (ADMIN | USER)
- createdAt (DateTime)
```

**GiftBoxes**
```typescript
- id (UUID)
- name (String, supports bilingual)
- width, height, length (Int, in cm)
- price (Decimal)
- imageUrl (String, optional)
- createdAt (DateTime)
```

**Items**
```typescript
- id (UUID)
- name (String, supports bilingual)
- width, height, length (Int, in cm)
- price (Decimal)
- stock (Int)
- imageUrl (String, optional)
- createdAt (DateTime)
```

**Orders**
```typescript
- id (UUID)
- userId (UUID)
- giftBoxId (UUID)
- recipientName (String)
- recipientPhone (String)
- recipientAddress (String)
- message (String, optional)
- totalPrice (Decimal)
- status (PENDING | PAID | PACKING | SHIPPED | COMPLETED)
- createdAt (DateTime)
```

**OrderItems**
```typescript
- id (UUID)
- orderId (UUID)
- itemId (UUID)
- quantity (Int)
```

### Security
- ✅ Passwords hashed with bcryptjs
- ✅ JWT-based session management
- ✅ Admin route protection via middleware
- ✅ Backend input validation on all APIs
- ✅ SQL injection prevention via Prisma ORM
- ✅ CSRF protection via NextAuth

### Troubleshooting

**Issue: "DATABASE_URL not found"**
- Ensure `.env.local` exists in project root
- Run: `cp .env.example .env.local`

**Issue: Database connection fails**
- Verify PostgreSQL is running
- Check DATABASE_URL format: `postgresql://user:password@host:5432/database`
- Test connection: `psql <DATABASE_URL>`

**Issue: Seed script fails**
- Run: `npm run db:push` first to create tables
- Check Node.js version: `node -v` (should be 18+)

**Issue: Login not working**
- Clear browser cookies/localStorage
- Check NEXTAUTH_SECRET is set in .env.local
- Verify user exists: open Prisma Studio with `npm run db:studio`

### Performance Tips
- Images: Use CDN URLs or Vercel Image Optimization
- Database: Add indexes on frequently queried fields
- Caching: Consider Redis for session/cart data in production

### Future Enhancements
- Payment integration (Stripe/PayPal)
- Email notifications
- Photo upload for items/boxes
- Wishlist feature
- Order tracking with real-time updates
- Inventory analytics dashboard

### License
MIT

### Contact & Support
For issues, questions, or suggestions, please open an issue on GitHub.

---

## 中文

### 项目简介
UGift 是一个现代化的生产就绪型定制礼盒订购平台。用户可以选择礼盒、浏览和添加商品，系统自动验证商品是否适配盒子容积。系统具有基于角色的访问控制，提供管理员和普通用户的分离体验。

**在线演示：** 即将在 Vercel 上线

### 功能特性 ✨

#### 用户功能
- 🎁 浏览礼盒和商品
- 📦 添加/删除商品到选定的礼盒
- 🔍 实时容积验证和容量追踪
- 🛒 持久化购物车（LocalStorage）
- 💰 结账时填写收货信息和自定义留言
- 📜 订单历史和追踪
- 🌐 双语支持（英文/中文）

#### 管理员功能
- 📊 集中管理仪表板
- 🎁 礼盒管理（创建、读取、更新、删除）
- 📦 商品管理及库存跟踪
- 📋 订单状态管理（待支付 → 已支付 → 打包中 → 已发货 → 已完成）
- 👥 基于角色的用户访问控制

### 技术栈
- **前端：** Next.js 14、React 18、TypeScript、TailwindCSS、shadcn/ui
- **后端：** Next.js API Routes
- **数据库：** PostgreSQL + Prisma ORM
- **身份验证：** NextAuth JWT 会话
- **部署：** Vercel

### 项目结构
```
ugift/
├── app/
│   ├── (auth)/              # 身份验证页面（登录、注册）
│   ├── admin/               # 管理员仪表板
│   ├── giftboxes/           # 公开礼盒目录
│   ├── items/               # 公开商品目录
│   ├── checkout/            # 结账页面
│   ├── orders/              # 用户订单历史
│   ├── api/                 # REST API 端点
│   ├── layout.tsx           # 根布局
│   └── page.tsx             # 首页
├── components/              # 可复用 React 组件
├── hooks/                   # 自定义 React 钩子
├── lib/                     # 工具函数（认证、体积计算）
├── types/                   # TypeScript 类型定义
├── services/                # 业务逻辑服务
├── styles/                  # 全局样式
├── prisma/                  # 数据库架构和迁移
├── public/                  # 静态资源
├── middleware.ts            # NextAuth 中间件
├── .env.example             # 环境变量模板
├── next.config.mjs          # Next.js 配置
├── tailwind.config.ts       # TailwindCSS 配置
└── tsconfig.json            # TypeScript 配置
```

### 前置要求
- Node.js 18+ (推荐 LTS 版本)
- npm 或 yarn 包管理器
- PostgreSQL 14+ 数据库
- Git

### 安装与本地开发

#### 1. 克隆仓库
```bash
git clone https://github.com/zhikwangteng/ugif.git
cd ugif
```

#### 2. 安装依赖
```bash
npm install
```

#### 3. 环境配置
```bash
# 复制环境变量模板
cp .env.example .env.local

# 编辑 .env.local，填入数据库和 NextAuth 配置
# 必需变量：
# - DATABASE_URL: PostgreSQL 连接字符串
# - NEXTAUTH_SECRET: 生成方式: openssl rand -base64 32
# - NEXTAUTH_URL: http://localhost:3000 (本地开发)
```

**示例 .env.local：**
```
DATABASE_URL="postgresql://postgres:password@localhost:5432/ugift"
NEXTAUTH_SECRET="your-generated-secret-key"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

#### 4. 数据库设置

**创建并迁移数据库：**
```bash
npm run db:push
```

**填充示例数据：**
```bash
npm run seed
```

这会创建：
- 1 个管理员账户 (admin@ugift.com / admin123)
- 3 个测试用户账户 (user1/2/3@ugift.com / user123)
- 3 个礼盒（小、中、大）
- 12 个商品（巧克力、茶叶、蜡烛、红酒等）

#### 5. 运行开发服务器
```bash
npm run dev
```

在浏览器中打开 [http://localhost:3000](http://localhost:3000)。

**测试账户：**
- 管理员：`admin@ugift.com` / `admin123`
- 普通用户：`user1@ugift.com` / `user123`

### 可用命令

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器（热重载） |
| `npm run build` | 为生产环境构建 |
| `npm start` | 启动生产服务器 |
| `npm run lint` | 运行 ESLint |
| `npm run prisma` | 访问 Prisma CLI |
| `npm run db:push` | 同步数据库架构（仅开发） |
| `npm run db:studio` | 打开 Prisma Studio 可视化编辑器 |
| `npm run seed` | 用示例数据填充数据库 |

### 部署到 Vercel

#### 1. 准备仓库
```bash
git add .
git commit -m "Ready for Vercel deployment"
git push
```

#### 2. 连接 Vercel
- 访问 [vercel.com/new](https://vercel.com/new)
- 导入 GitHub 仓库
- Vercel 自动识别 Next.js 项目

#### 3. 设置环境变量
在 Vercel 仪表板中，进入 Settings → Environment Variables，添加：
```
DATABASE_URL=your-production-postgresql-url
NEXTAUTH_SECRET=your-production-secret
NEXTAUTH_URL=https://your-domain.vercel.app
NEXT_PUBLIC_SITE_URL=https://your-domain.vercel.app
```

PostgreSQL 数据库选项：
- **AWS RDS** - 完全托管的 PostgreSQL
- **Railway** - 简单的 PostgreSQL 托管 (railway.app)
- **Neon** - 无服务器 PostgreSQL (neon.tech)

#### 4. 在 Vercel 上迁移数据库
部署后，运行迁移：
```bash
# 使用 Vercel CLI
vercel env pull .env.production.local
npm run db:push
npm run seed
```

或在 Vercel 仪表板中，使用 Deployments → Logs 运行命令。

#### 5. 部署
```bash
git push  # Vercel 在推送到 main 后自动部署
```

### 容积计算逻辑

礼盒适配系统防止超出容积的订单：

```
盒子容积 = 宽度 × 高度 × 长度
商品总容积 = 总和(商品宽 × 商品高 × 商品长 × 数量)

规则：商品总容积 ≤ 盒子容积
```

**前端：** ⚠️ 超出容积时显示警告，禁用结账
**后端：** ✅ 验证失败时拒绝订单创建

### API 端点

#### 身份验证
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录 (NextAuth)
- `POST /api/auth/logout` - 用户登出 (NextAuth)

#### 礼盒（仅管理员）
- `GET /api/giftboxes` - 列出所有礼盒
- `POST /api/giftboxes` - 创建新礼盒
- `PATCH /api/giftboxes/[id]` - 更新礼盒
- `DELETE /api/giftboxes/[id]` - 删除礼盒

#### 商品（仅管理员）
- `GET /api/items` - 列出所有商品
- `POST /api/items` - 创建新商品
- `PATCH /api/items/[id]` - 更新商品
- `DELETE /api/items/[id]` - 删除商品

#### 订单（仅认证用户）
- `POST /api/orders` - 创建订单
- `GET /api/orders` - 列出用户订单（管理员查看所有）
- `GET /api/orders/[id]` - 获取订单详情
- `PATCH /api/orders/[id]` - 更新订单状态（仅管理员）

### 数据库架构

**用户表**
```typescript
- id (UUID)
- name (String)
- email (String, 唯一)
- password (哈希)
- role (ADMIN | USER)
- createdAt (DateTime)
```

**礼盒表**
```typescript
- id (UUID)
- name (String, 双语支持)
- width, height, length (Int, 厘米)
- price (Decimal)
- imageUrl (String, 可选)
- createdAt (DateTime)
```

**商品表**
```typescript
- id (UUID)
- name (String, 双语支持)
- width, height, length (Int, 厘米)
- price (Decimal)
- stock (Int)
- imageUrl (String, 可选)
- createdAt (DateTime)
```

**订单表**
```typescript
- id (UUID)
- userId (UUID)
- giftBoxId (UUID)
- recipientName (String)
- recipientPhone (String)
- recipientAddress (String)
- message (String, 可选)
- totalPrice (Decimal)
- status (待支付 | 已支付 | 打包中 | 已发货 | 已完成)
- createdAt (DateTime)
```

**订单商品表**
```typescript
- id (UUID)
- orderId (UUID)
- itemId (UUID)
- quantity (Int)
```

### 安全性
- ✅ 使用 bcryptjs 进行密码哈希
- ✅ 基于 JWT 的会话管理
- ✅ 通过中间件进行管理员路由保护
- ✅ 所有 API 端点的后端输入验证
- ✅ 通过 Prisma ORM 防止 SQL 注入
- ✅ NextAuth 提供的 CSRF 保护

### 故障排除

**问题：DATABASE_URL 未找到**
- 确保项目根目录有 `.env.local` 文件
- 运行：`cp .env.example .env.local`

**问题：数据库连接失败**
- 验证 PostgreSQL 是否运行
- 检查 DATABASE_URL 格式：`postgresql://user:password@host:5432/database`
- 测试连接：`psql <DATABASE_URL>`

**问题：种子脚本失败**
- 先运行：`npm run db:push` 创建表
- 检查 Node.js 版本：`node -v` (应为 18+)

**问题：登录不工作**
- 清除浏览器 Cookie/LocalStorage
- 检查 .env.local 中是否设置了 NEXTAUTH_SECRET
- 验证用户是否存在：使用 `npm run db:studio` 打开 Prisma Studio

### 性能建议
- 图片：使用 CDN URL 或 Vercel Image Optimization
- 数据库：在常查询字段上添加索引
- 缓存：生产环境考虑使用 Redis 缓存会话/购物车数据

### 未来增强
- 支付集成（Stripe/PayPal）
- 电子邮件通知
- 商品/礼盒图片上传
- 愿望清单功能
- 实时订单追踪更新
- 库存分析仪表板

### 许可证
MIT

### 联系与支持
如有问题、建议或反馈，请在 GitHub 上提交 Issue。