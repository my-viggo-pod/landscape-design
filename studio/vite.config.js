import { copyFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
const pages = ['index','project','gallery','engineering','showroom','visualiser','consultation']
export default defineConfig({
  root: 'dist', base: './', publicDir: false,
  plugins: [{name:'gallery-local-textures',writeBundle(){
    mkdirSync('release/assets/walk',{recursive:true})
    copyFileSync('dist/assets/walk-runtime.js','release/assets/walk-runtime.js')
    for(const slug of ['red-hill','mosman','bondi']){
      for(const w of [864,1672]){
        const name='assets/hero/'+slug+'-'+w+'.avif'
        mkdirSync('release/assets/hero',{recursive:true})
        copyFileSync(resolve('dist',name),resolve('release',name))
      }
      for(let i=0;i<=4;i++)for(const suffix of ['','-left','-right','-rear']){
        const pack='assets/walk/'+slug+'-'+i+suffix+'.js'
        copyFileSync(resolve('dist',pack),resolve('release',pack))
      }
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
