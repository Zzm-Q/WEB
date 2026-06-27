# Greenly 部署指南

## 前提条件

- 一台 Linux 云服务器（Ubuntu 22.04+）
- 本机已安装 git
- GitHub 仓库：https://github.com/Zzm-Q/WEB

## 一、服务器初始化

```bash
# SSH 登录
ssh root@你的服务器IP

# 安装 Node.js 22.x
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt-get install -y nodejs git

# 验证
node -v   # >= 22.0
npm -v    # >= 10.0
```

## 二、克隆项目

```bash
cd ~

# 如果 GitHub 直连不通，先绑定 hosts：
# echo "20.205.243.166 github.com" >> /etc/hosts

git -c http.postBuffer=524288000 clone --depth=1 https://github.com/Zzm-Q/WEB.git greenly
cd greenly
```

## 三、安装依赖

```bash
npm install
```

## 四、配置环境变量

```bash
cat > server/.env << 'EOF'
DATABASE_URL="file:./prisma/dev.db"
JWT_ACCESS_SECRET="greenly-production-secret"
JWT_REFRESH_SECRET="greenly-production-refresh"
PORT=3001
CLIENT_URL="http://你的服务器IP"
EOF
```

把 `你的服务器IP` 替换成实际公网 IP。

## 五、初始化数据库

```bash
cd server
npx prisma migrate dev --name init
npx tsx src/seed.ts
cd ..
```

## 六、构建前端

```bash
cd client
VITE_API_BASE_URL=http://你的服务器IP:3001/api npx vite build
cd ..
```

## 七、安装 PM2（保活 + 开机自启）

```bash
npm install -g pm2

cd server
pm2 start "npx tsx src/index.ts" --name greenly-api
cd ../client
pm2 start "npx serve dist -l 8080 --cors" --name greenly-web

pm2 save
pm2 startup
```

## 八、放行端口

阿里云控制台 → ECS → 安全组 → 入方向 → 添加规则：

| 端口 | 协议 | 来源 | 说明 |
|------|------|------|------|
| 8080 | TCP | 0.0.0.0/0 | 前端 |
| 3001 | TCP | 0.0.0.0/0 | 后端 API |

## 九、验证

浏览器打开 `http://你的服务器IP:8080`，能注册、登录、添加植物即成功。

## 常用命令

```bash
pm2 status         # 查看服务状态
pm2 logs           # 查看日志
pm2 restart all    # 重启全部服务
pm2 stop all       # 停止全部服务

# 更新代码后重新部署
cd ~/greenly
git pull
cd client && VITE_API_BASE_URL=http://你的服务器IP:3001/api npx vite build && cd ..
pm2 restart all
```

## 如果需要局域网访问

前端启动时加 `--host 0.0.0.0`：

```bash
cd client
npx vite --host 0.0.0.0
```
