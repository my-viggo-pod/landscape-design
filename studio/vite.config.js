import { cpSync, copyFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
const pages = ['index','project','gallery','engineering','showroom','visualiser','consultation']
export default defineConfig({
  root: 'dist', base: './', publicDir: false,
  plugins: [{name:'gallery-local-textures',writeBundle(){
    mkdirSync('release/assets/walk',{recursive:true})
    copyFileSync('dist/assets/walk-runtime.js','release/assets/walk-runtime.js')
    cpSync('dist/assets/gardens','release/assets/gardens',{recursive:true})
    cpSync('dist/assets/walk','release/assets/walk',{recursive:true})
  }},{name:'offline-css',transformIndexHtml:{order:'post',handler:html=>html.replaceAll('rel="stylesheet" crossorigin','rel="stylesheet"')}}],
  build: {
    outDir: '../release', emptyOutDir: true, assetsInlineLimit: 0,
    rollupOptions: {
      input: ['', 'zh/'].flatMap(dir=>pages.map(page=>resolve('dist',dir+page+'.html'))),
      output: {assetFileNames:({name})=>{
        const file=name.split('/').pop()
        const garden=file.match(/^(red-hill|rh|mosman|bondi)[.-]/)?.[1]
        return garden?'assets/gardens/'+(garden==='rh'?'red-hill':garden)+'/[name][extname]':'assets/[name][extname]'
      }}
    }
  }
})
