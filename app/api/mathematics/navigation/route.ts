import { NextResponse } from "next/server";
import { db } from "@/lib/prisma";
export const dynamic="force-dynamic";
export async function GET(){const links=await db.mathNavLink.findMany({where:{isActive:true},orderBy:{sortOrder:"asc"},select:{id:true,title:true,url:true}});return NextResponse.json({links});}
