# Greenly 项目启动指南

## 环境要求

- Node.js >= 18（去 nodejs.org 下载安装）
- 没有任何其他依赖（不需要装数据库、不需要 Python）

## 三步启动

```bash
# 1. 安装所有依赖（只需一次）
npm install

# 2. 初始化数据库（只需一次）
cd server
npx prisma migrate dev --name init
npx tsx src/seed.ts
cd ..

# 3. 启动（前端 + 后端同时）
npm run dev
```

打开 http://localhost:5173

## 如果要局域网其他设备访问

前端启动时加 --host：

```bash
cd client
npx vite --host 0.0.0.0
```

启动后终端会显示 `http://192.168.x.x:5173/`，同一 WiFi 下的手机电脑都能访问。

## 验证一切正常

后端健康检查：

```bash
curl http://localhost:3001/health
# 返回 {"status":"ok"}
```

Swagger 文档：http://localhost:3001/api-docs
