import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
 root:'frontend',envDir:process.cwd(),base:'/store/',plugins:[react()],
 build:{outDir:'dist',emptyOutDir:true},
 server:{host:'127.0.0.1',port:5173,strictPort:true,proxy:{
  '/api':{target:'http://localhost:3000',changeOrigin:true},
  '/media':{target:'http://localhost:3000',changeOrigin:true},
  '/img':{target:'http://localhost:3000',changeOrigin:true},
  '/product.html':{target:'http://localhost:3000',changeOrigin:true},
  '/admin.html':{target:'http://localhost:3000',changeOrigin:true},
  '/index.html':{target:'http://localhost:3000',changeOrigin:true},
  '^/[^/]+\\.(jpeg|jpg|png|svg)$':{target:'http://localhost:3000',changeOrigin:true}
 }}
});
