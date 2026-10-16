import "server-only";
import {objectStore,storageConfig} from "./store";
export function storageConfigured(){return Boolean(process.env.SUPABASE_SECRET_KEY&&storageConfig());}
export function storage(){
 const config=storageConfig();
 if(!config)throw new Error("storage_not_configured");
 return objectStore(config);
}
