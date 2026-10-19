import {NextRequest} from 'next/server';
import {apiUser,apiError,uuid} from '@/lib/auth/api';
export async function GET(request:NextRequest){try{
 const {db}=await apiUser(request,false),location=request.nextUrl.searchParams.get('location')||'';
 if(!uuid(location))throw Error('invalid_location');
 const result=await db.rpc('stock_buyer_options',{p_location:location,p_search:(request.nextUrl.searchParams.get('q')||'').slice(0,80)});
 if(result.error)throw Error('buyers_unavailable');
 return Response.json({items:result.data.slice(0,25),more:result.data.length>25},{headers:{'Cache-Control':'private, no-store'}});
}catch(error){return apiError(error);}}
