import "server-only";
import {objectStore} from "./store";
export function storage(){
 if(process.env.OBJECT_STORAGE_PROVIDER==="r2")return objectStore({provider:"r2",endpoint:process.env.R2_ENDPOINT||"",bucket:process.env.R2_BUCKET_NAME||"",accessKeyId:process.env.R2_ACCESS_KEY_ID||"",secretAccessKey:process.env.R2_SECRET_ACCESS_KEY||""});
 if(process.env.OBJECT_STORAGE_PROVIDER!=="local")throw new Error("storage_not_configured");
 if(process.env.NODE_ENV==="production"&&process.env.APP_ENV!=="development")throw new Error("local_storage_development_only");
 return objectStore({provider:"local",root:process.env.LOCAL_UPLOAD_DIR||".local-data/uploads"});
}
