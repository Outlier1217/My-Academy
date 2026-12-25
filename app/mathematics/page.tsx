import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getPublishedMathTopics } from "@/lib/mathematics";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Mathematics Resources | Outlier Academy",description:"Explore mathematics solved papers, PDFs and video lessons."};
export default async function MathematicsPage(){const topics=await getPublishedMathTopics();return <><Navbar/><main className="math-library-page"><section className="math-library-hero"><p className="eyebrow">OUTLIER ACADEMY / MATHEMATICS</p><h1>Mathematics.<br/><em>Learn beyond formulas.</em></h1><p>Explore solved papers, structured learning resources and video lessons in one place.</p></section><section className="math-topic-grid">{topics.length?topics.map((t,i)=><Link href={"/mathematics/"+t.slug} className="math-topic-card" key={t.id}><span className="math-topic-index">{String(i+1).padStart(2,"0")} / TOPIC</span><span className="math-topic-arrow">↗</span><h2>{t.name}</h2><p>{t.description}</p><div className="math-topic-meta"><span>{t.resources.filter(r=>r.type==="PDF").length} PDFs</span><span>{t.resources.filter(r=>r.type==="VIDEO").length} videos</span><strong>Explore resources →</strong></div></Link>):<div className="math-empty"><h2>Resources are coming soon.</h2><p>New mathematics learning material will appear here after publication.</p></div>}</section></main><Footer/></>;}
