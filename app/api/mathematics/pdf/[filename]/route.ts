import { readFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { db } from "@/lib/prisma";
export const runtime="nodejs";
export async function GET(request:Request,{params}:{params:{filename:string}}){const filename=params.filename;if(!/^[0-9a-f-]{36}\.pdf$/i.test(filename))return new NextResponse("Not found",{status:404});const resource=await db.mathResource.findFirst({where:{storageName:filename,topic:{status:"PUBLISHED"}},select:{id:true}});if(!resource)return new NextResponse("Not found",{status:404});try{const dir=path.resolve(process.cwd(),process.env.MATH_UPLOAD_DIR||"storage/mathematics");const bytes=await readFile(path.join(dir,filename));const download=new URL(request.url).searchParams.get("download")==="1";return new NextResponse(new Uint8Array(bytes),{headers:{"Content-Type":"application/pdf","Content-Length":String(bytes.length),"Content-Disposition":`${download?"attachment":"inline"}; filename="mathematics-resource.pdf"`,"X-Content-Type-Options":"nosniff","Cache-Control":"private, max-age=3600"}});}catch{return new NextResponse("Not found",{status:404});}}
