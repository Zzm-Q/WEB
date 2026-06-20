// 解析图片 URL
// 服务器上传的图片（以 /uploads/ 开头）需要拼接后端地址
// 本地 public 图片（以 /images/ 开头）直接用
export function getImageUrl(url: string | undefined | null): string {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  if (url.startsWith('/uploads/')) {
    const base = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/api$/, '');
    return base + url;
  }
  return url;
}
