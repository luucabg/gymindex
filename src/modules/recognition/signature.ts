import sharp from 'sharp';

// Reuse the same pixel validation for witnessed and remote signatures.
export async function normalizeConsentSignature(signature:string){
 if(signature.length>22000||!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(signature))throw new Error('invalid_signature');
 const image=sharp(Buffer.from(signature.slice(22),'base64'),{limitInputPixels:180000});
 const meta=await image.metadata();
 if(meta.format!=='png'||!meta.width||!meta.height||meta.width>600||meta.height>300)throw new Error('invalid_signature');
 const stats=await image.clone().flatten({background:'white'}).stats();
 if(stats.channels.every(c=>c.min===c.max))throw new Error('invalid_signature');
 return `data:image/png;base64,${(await image.png().toBuffer()).toString('base64')}`;
}
