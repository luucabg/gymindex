import {NextRequest} from 'next/server';
import {apiUser,apiError,uuid} from '@/lib/auth/api';

export async function GET(request:NextRequest){try{
 const {db}=await apiUser(request,false);
 const org=request.nextUrl.searchParams.get('org')||'',table=request.nextUrl.searchParams.get('table'),offset=Number(request.nextUrl.searchParams.get('offset')||'0');
 if(!uuid(org)||!Number.isSafeInteger(offset)||offset<0)throw new Error('invalid_export');
 const result=await db.rpc('export_organization_page',{p_org:org,p_table:table,p_offset:offset});
 if(result.error)throw new Error('export_failed');
 return Response.json(result.data,{headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
}catch(error){return apiError(error);}}
