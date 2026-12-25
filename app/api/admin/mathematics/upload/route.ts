import { randomUUID } from "crypto";
import { mkdir,writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
export const runtime="nodejs";
const MAX=100*1024*1024;
export async function POST(request:Request){if(!(await isAdminAuthenticated()))return NextResponse.json({error:"Unauthorized"},{status:401});try{const form=await request.formData();const file=form.get("file");if(!(file instanceof File))return NextResponse.json({error:"Choose a PDF file."},{status:400});if(file.size<1||file.size>MAX)return NextResponse.json({error:"PDF size must be between 1 byte and 100 MB."},{status:400});const bytes=Buffer.from(await file.arrayBuffer());if(bytes.subarray(0,5).toString("ascii")!=="%PDF-")return NextResponse.json({error:"The uploaded file is not a valid PDF."},{status:415});const storageName=randomUUID()+".pdf";const dir=path.resolve(process.cwd(),process.env.MATH_UPLOAD_DIR||"storage/mathematics");await mkdir(dir,{recursive:true});await writeFile(path.join(dir,storageName),bytes,{flag:"wx"});return NextResponse.json({storageName,url:"/api/mathematics/pdf/"+storageName},{status:201});}catch(error){console.error("Math PDF upload failed",error);return NextResponse.json({error:"PDF upload failed. Check persistent storage permissions."},{status:500});}}
