import {writeFileSync} from 'node:fs'
import {initial} from './src/data.ts'
const urls=['/','/playground',...initial.projects.map(p=>'/projects/'+p.slug)]
writeFileSync('dist/sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(path=>'<url><loc>https://ulliboy-portfolio.azizbekulliboyer.workers.dev'+path+'</loc></url>').join('')+'</urlset>')
