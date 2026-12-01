/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  basePath: '',
  // 沙箱环境下 webpack 文件缓存会触发 fs shim 错误，禁用后构建稳定
  webpack(config) {
    config.cache = false;
    return config;
  },
};

export default nextConfig;
