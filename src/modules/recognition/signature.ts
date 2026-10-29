import sharp from 'sharp';

export const MAX_SIGNATURE_LENGTH=262144;
// Reuse the same pixel validation for witnessed and remote signatures.
export async function normalizeConsentSignature(signature:string){
 if(signature.length>MAX_SIGNATURE_LENGTH)throw new Error('signature_too_large');
 if(!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(signature))throw new Error('invalid_signature');
 try{
 const image=sharp(Buffer.from(signature.slice(22),'base64'),{limitInputPixels:180000});
 const meta=await image.metadata();
 if(meta.format!=='png'||!meta.width||!meta.height||meta.width>600||meta.height>300||(meta.pages??1)!==1)throw new Error('invalid_signature');
 const stats=await image.clone().flatten({background:'white'}).stats();
 if(stats.channels.every(c=>c.min===c.max))throw new Error('invalid_signature');
 // Browser PNGs are often much larger than the same pixels encoded by libvips.
 // Compress without resizing or quantising the strokes used in the evidence.
 const normalized=`data:image/png;base64,${(await image.png({compressionLevel:9}).toBuffer()).toString('base64')}`;
 if(normalized.length>MAX_SIGNATURE_LENGTH)throw new Error('signature_too_large');
 return normalized;
 }catch(error){throw new Error(error instanceof Error&&error.message==='signature_too_large'?'signature_too_large':'invalid_signature');}
}
