// Reproducible raster exports of the existing vector mark. No external artwork.
import sharp from 'sharp';
import {mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const destination=new URL('../public/icons/',import.meta.url);
await mkdir(destination,{recursive:true});
for(const [file,size] of [['icon-192.png',192],['icon-512.png',512],['maskable-512.png',512],['apple-touch-icon.png',180]]){
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#2946cf"/><g fill="#fff" transform="translate(20 20) scale(1.875)"><path d="M3 7h11v8H3zM18 7h11v8H18zM3 19h11v8H3zM18 19h11v8H18zM14 3h4v26h-4z"/></g></svg>';
 await sharp(Buffer.from(svg)).resize(size,size).removeAlpha().png().toFile(fileURLToPath(new URL(file,destination)));
}
