import sharp from "sharp";
export const MAX_FILE_BYTES=5*1024*1024;
export async function validateImage(bytes:Uint8Array) {
 if(!bytes.length||bytes.length>MAX_FILE_BYTES)throw new Error("invalid_size");
 const image=sharp(bytes,{limitInputPixels:24_000_000,failOn:"warning",animated:false});
 const meta=await image.metadata();
 if(!meta.width||!meta.height||meta.width>8000||meta.height>8000||!meta.format||!["jpeg","png","webp"].includes(meta.format)||(meta.pages??1)>1)throw new Error("invalid_image");
 // Decode every pixel to reject truncated images. Re-encode to strip embedded metadata.
 const clean=await image.rotate().webp({quality:90}).toBuffer({resolveWithObject:true});
 if(clean.data.length>MAX_FILE_BYTES)throw new Error("invalid_size");
 return{bytes:clean.data,mime:"image/webp",width:clean.info.width,height:clean.info.height};
}
export async function boundedBody(stream:ReadableStream<Uint8Array>|null,limit=MAX_FILE_BYTES){
 if(!stream)throw new Error("empty_body");const reader=stream.getReader();const chunks:Uint8Array[]=[];let length=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;length+=value.length;if(length>limit){await reader.cancel();throw new Error("invalid_size");}chunks.push(value);}}
 finally{reader.releaseLock();}
 return Buffer.concat(chunks,length);
}
