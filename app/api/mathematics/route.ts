import { NextResponse } from "next/server";
import { db } from "@/lib/prisma";
export const dynamic="force-dynamic";
export async function GET(){const topics=await db.mathTopic.findMany({where:{status:"PUBLISHED"},orderBy:{sortOrder:"asc"},select:{id:true,name:true,slug:true,title:true,description:true}});return NextResponse.json({topics});}
