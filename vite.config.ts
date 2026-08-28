import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [
      react(), 
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: 'script',
        includeAssets: ['icon.svg', 'icon-192.png', 'icon-512.png'],
        workbox: {
          maximumFileSizeToCacheInBytes: 3000000,
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}']
        },
        manifest: {
          id: '/',
          start_url: '/',
          name: 'Elim TV Stream',
          short_name: 'Elim TV',
          description: 'Plataforma de Streaming en Vivo para Elim TV Stream',
          theme_color: '#0B0F19',
          background_color: '#0B0F19',
          display: 'standalone',
          display_override: ['standalone', 'fullscreen', 'minimal-ui', 'window-controls-overlay', 'tabbed'],
          orientation: 'portrait-primary',
          lang: 'es-ES',
          dir: 'ltr',
          scope: '/',
          categories: ['entertainment', 'video', 'music'],
          prefer_related_applications: false,
          shortcuts: [
            {
              name: 'Ver en vivo',
              short_name: 'En vivo',
              description: 'Ir a la transmisión en vivo',
              url: '/',
              icons: [
                {
                  src: 'icon.svg',
                  sizes: '192x192',
                  type: 'image/svg+xml'
                },
                {
                  src: 'icon.svg',
                  sizes: '512x512',
                  type: 'image/svg+xml'
                }
              ]
            }
          ],
          screenshots: [
            {
              src: 'icon.svg',
              sizes: '512x512',
              type: 'image/svg+xml',
              form_factor: 'wide',
              label: 'Pantalla de inicio'
            },
            {
              src: 'icon.svg',
              sizes: '512x512',
              type: 'image/svg+xml',
              form_factor: 'narrow',
              label: 'Vista móvil'
            }
          ],
          icons: [
            {
              src: 'icon-192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any'
            },
            {
              src: 'icon-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any'
            },
            {
              src: 'icon.svg',
              sizes: '192x192',
              type: 'image/svg+xml',
              purpose: 'any'
            },
            {
              src: 'icon.svg',
              sizes: '512x512',
              type: 'image/svg+xml',
              purpose: 'maskable'
            }
          ],
          file_handlers: [
            {
              action: '/',
              accept: {
                'video/*': ['.mp4', '.webm']
              }
            }
          ],
          launch_handler: {
            client_mode: 'navigate-existing'
          },
          protocol_handlers: [
            {
              protocol: 'web+elimtv',
              url: '/?link=%s'
            }
          ],
          share_target: {
            action: '/',
            method: 'GET',
            enctype: 'application/x-www-form-urlencoded',
            params: {
              title: 'title',
              text: 'text',
              url: 'url'
            }
          },
          iarc_rating_id: 'e84b072d-71b3-4d3e-86ae-31a8ce4e53b7',
          widgets: [
            {
              name: 'Elim TV Widget',
              description: 'Widget de acceso rápido',
              tag: 'elimtv-widget',
              ms_ac_template: '/',
              data: '/',
              type: 'application/json',
              screenshots: [
                {
                  src: 'icon.svg',
                  sizes: '512x512',
                  label: 'Widget'
                }
              ],
              icons: [
                {
                  src: 'icon.svg',
                  sizes: '192x192',
                  type: 'image/svg+xml'
                }
              ],
              auth_base_url: '/',
              login_url: '/'
            }
          ],
          edge_side_panel: {
            preferred_width: 400
          },
          note_taking: {
            new_note_url: '/'
          },
          scope_extensions: [
            { origin: 'https://*.firebaseapp.com' },
            { origin: 'https://*.web.app' }
          ]
        }
      })
    ],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
