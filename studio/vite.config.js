import { copyFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
const pages = ['index','project','gallery','engineering','showroom','visualiser','consultation']
export default defineConfig({
  root: 'dist', base: './', publicDir: false,
  plugins: [{name:'gallery-local-textures',writeBundle(){
    for(const slug of ['red-hill','mosman','bondi']){
      const file='assets/'+slug+'.texture.js'
      copyFileSync(resolve('dist',file),resolve('release',file))
    }
  }},{name:'offline-css',transformIndexHtml:{order:'post',handler:html=>html.replaceAll('rel="stylesheet" crossorigin','rel="stylesheet"')}}],
  build: {
    outDir: '../release', emptyOutDir: true, assetsInlineLimit: 0,
    rollupOptions: {
      input: ['', 'zh/'].flatMap(dir=>pages.map(page=>resolve('dist',dir+page+'.html'))),
      output: {assetFileNames:'assets/[name][extname]'}
    }
  }
})
