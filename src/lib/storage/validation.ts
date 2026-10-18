import sharp from "sharp";
export const MAX_FILE_BYTES=5*1024*1024;
export const PROFILE_IMAGE_BYTES=64*1024;
export async function validateImage(bytes:Uint8Array,profile=false,fit:'contain'|'cover'='contain') {
 if(!bytes.length||bytes.length>MAX_FILE_BYTES)throw new Error("invalid_size");
 const image=sharp(bytes,{limitInputPixels:24_000_000,failOn:"warning",animated:false});
 const meta=await image.metadata();
 if(!meta.width||!meta.height||meta.width>8000||meta.height>8000||!meta.format||!["jpeg","png","webp"].includes(meta.format)||(meta.pages??1)>1)throw new Error("invalid_image");
 // Decode every pixel to reject truncated images. Re-encode to strip embedded metadata.
 const oriented=image.rotate();
 if(profile)oriented.resize(256,256,{fit,background:{r:255,g:255,b:255,alpha:0}});
 const clean=await oriented.webp({quality:profile?80:90}).toBuffer({resolveWithObject:true});
 if(profile&&clean.data.length>PROFILE_IMAGE_BYTES)throw new Error("invalid_size");
 if(clean.data.length>MAX_FILE_BYTES)throw new Error("invalid_size");
 return{bytes:clean.data,mime:"image/webp",width:clean.info.width,height:clean.info.height};
}
export async function boundedBody(stream:ReadableStream<Uint8Array>|null,limit=MAX_FILE_BYTES){
 if(!stream)throw new Error("empty_body");const reader=stream.getReader();const chunks:Uint8Array[]=[];let length=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;length+=value.length;if(length>limit){await reader.cancel();throw new Error("invalid_size");}chunks.push(value);}}
 finally{reader.releaseLock();}
 return Buffer.concat(chunks,length);
}
