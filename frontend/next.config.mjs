/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false, // Отключаем для чистоты логов при отладке
  webpack: (config, { dev, isServer }) => {
    if (dev && !isServer) {
        // Настройка для работы HMR через WSS на стандартном 443 порту
        config.devServer = {
            ...config.devServer,
            client: {
                webSocketURL: 'auto://0.0.0.0/ws', // Пытаемся использовать авто-определение
            },
        };
    }
    return config;
  },
  // Игнорируем ошибки при разработке
  typescript: { ignoreBuildErrors: true },
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
