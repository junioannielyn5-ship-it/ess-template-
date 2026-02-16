import { wayfinder } from '@laravel/vite-plugin-wayfinder';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.tsx'],
            ssr: 'resources/js/ssr.tsx',
            refresh: true,
        }),
        react({
            babel: {
                plugins: ['babel-plugin-react-compiler'],
            },
        }),
        tailwindcss(),
        wayfinder({
            formVariants: true,
            global: true,
        }),
    ],
    esbuild: {
        jsx: 'automatic',
    },
    server: {
        proxy: {
            '/': {
                target: 'http://ess.test',
                changeOrigin: false,
                bypass: (req, res, options) => {
                    if (req.url.startsWith('/@') || req.url.startsWith('/resources') || req.url.startsWith('/node_modules') || req.url.includes('favicon.ico') || req.url.includes('robots.txt')) {
                        return req.url;
                    }
                },
            },
        },
    },
});
