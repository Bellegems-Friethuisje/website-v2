import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";
import vike from "vike/plugin";
import { defineConfig, type Plugin } from "vite";

function devApiPlugin(): Plugin {
  return {
    name: 'dev-api',
    apply: 'serve',
    configureServer(server) {
      function parseBody(req: any): Promise<void> {
        return new Promise((resolve) => {
          let data = ''
          req.on('data', (chunk: any) => (data += chunk))
          req.on('end', () => {
            try { req.body = data ? JSON.parse(data) : {} } catch { req.body = {} }
            resolve()
          })
        })
      }

      function wrapRes(res: any) {
        res.status = function (code: number) { this.statusCode = code; return this }
        res.json = function (data: any) {
          this.setHeader('Content-Type', 'application/json')
          this.end(JSON.stringify(data))
        }
        return res
      }

      server.middlewares.use('/api/admin-auth', async (req: any, res: any) => {
        await parseBody(req)
        const { default: handler } = await server.ssrLoadModule('/api/admin-auth.js')
        await handler(req, wrapRes(res))
      })

      server.middlewares.use('/api/menu-prices', async (req: any, res: any) => {
        await parseBody(req)
        const { default: handler } = await server.ssrLoadModule('/api/menu-prices.js')
        await handler(req, wrapRes(res))
      })

      server.middlewares.use('/api/upload-image', async (req: any, res: any) => {
        await parseBody(req)
        const { default: handler } = await server.ssrLoadModule('/api/upload-image.js')
        await handler(req, wrapRes(res))
      })

      const actueelRoutes: Record<string, string> = {
        '/api/actueel-menu': '/api/actueel-menu.js',
        '/api/actueel-revalidate': '/api/actueel-revalidate.js',
        '/sitemap.xml': '/api/sitemap.js',
        '/actueel/feed.xml': '/api/feed.js',
        '/fr/actualites/feed.xml': '/api/feed.js',
      }
      for (const [route, file] of Object.entries(actueelRoutes)) {
        server.middlewares.use(route, async (req: any, res: any) => {
          const { default: handler } = await server.ssrLoadModule(file)
          await handler(req, wrapRes(res))
        })
      }

      server.middlewares.use('/api/preorder', async (req: any, res: any) => {
        await parseBody(req)
        const { default: handler } = await server.ssrLoadModule('/api/preorder.js')
        await handler(req, wrapRes(res))
      })
    },
  }
}

export default defineConfig({
  plugins: [vike(), tailwindcss(), vue(), devApiPlugin()],
  server: {
    host: "0.0.0.0",
    port: 3000,
  },
});
