import 'server-only';
import {systemClient} from '@/lib/db/system';
import {appOrigin} from '@/lib/auth/server';
import {mailConfig,recipientAllowed} from './delivery';
import {drainMail} from './worker';

// Commit the invitation with the user's RLS client before starting privileged delivery.
export async function sendInvitation(org:string,recipient:string,invitation?:string,message?:string){
 const config=mailConfig(process.env);
 if(!config||config.provider!=='resend'||!recipientAllowed(recipient,config))return false;
 try{return(await drainMail(systemClient(),config,appOrigin(),org,1,invitation,message)).accepted>0;}
 catch{return false;} // The durable job remains available for the scheduled retry.
}
