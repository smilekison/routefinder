import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, Compass, ShieldCheck, Sparkles, Wallet } from "lucide-react";
import { Shell } from "@/features/shared/components/app-shell";
import { PageHeading } from "@/features/shared/components/page-heading";
import { FeatureGrid } from "@/features/shared/components/feature-grid";
import { SectionCard } from "@/features/shared/components/section-card";
import { StatusPill } from "@/features/shared/components/status-pill";
import { DemoSearchLauncher } from "@/features/search/components/demo-search-launcher";
const capabilities = [
 { icon: Compass, title: "Multi-airport discovery", text: "Search nearby departure airports together to uncover combinations you might miss." },
 { icon: ShieldCheck, title: "Connection-risk intelligence", text: "Separate-ticket journeys are labelled with transfer windows and practical warnings." },
 { icon: Sparkles, title: "True journey comparison", text: "Compare price, travel time, baggage information and booking handoff in one view." },
 { icon: Wallet, title: "Whole-trip budget planning", text: "Estimate flights, accommodation, food and group expenses before committing." }
];
export default function Home() {
 return <Shell>
  <PageHeading eyebrow="YOUR TRAVEL WORKSPACE" title="Find a smarter way there." description="A clearer way to explore flight options, compare complete journeys and make confident travel decisions." action={<StatusPill tone="success">Workspace ready</StatusPill>}/>
  <section className="hero-panel"><div className="hero-copy"><div className="hero-kicker"><Sparkles size={13}/> ROUTE INTELLIGENCE</div><h2>The best journey is more than the lowest fare.</h2><p>Explore direct flights and creative connections, understand the trade-offs, then choose where to book.</p><div className="hero-actions"><Link className="btn" href="/search">Build a flight search <ArrowRight size={16}/></Link><Link className="hero-link" href="/calendar">Explore flexible dates <ArrowUpRight size={15}/></Link><DemoSearchLauncher/></div><div className="hero-assurances"><span><CheckCircle2 size={14}/> Transparent comparisons</span><span><CheckCircle2 size={14}/> Separate-ticket warnings</span></div></div><div className="hero-visual" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="route-line"><span className="route-node node-a"/><span className="route-node node-b"/><span className="route-node node-c"/></div><div className="plane-tile">✈</div><div className="visual-label label-top">KTM <span>→</span> PLQ</div><div className="visual-label label-bottom">SMARTER ROUTES, BETTER TRIPS</div></div></section>
  <div className="home-section-head"><div><div className="eyebrow">BUILT FOR BETTER DECISIONS</div><h2>One workspace. The whole journey.</h2></div><Link href="/search" className="text-link">Start exploring <ArrowRight size={14}/></Link></div>
  <FeatureGrid>{capabilities.map(({icon:Icon,title,text})=><article className="capability-card" key={title}><span className="capability-icon"><Icon size={19}/></span><h3>{title}</h3><p>{text}</p></article>)}</FeatureGrid>
  <SectionCard title="Your travel toolkit" description="Everything you need to go from a rough idea to a confident shortlist."><div className="toolkit-grid"><Link href="/search"><span>01</span><div><strong>Search flights</strong><small>Build flexible airport and fare searches</small></div><ArrowUpRight size={16}/></Link><Link href="/results"><span>02</span><div><strong>Compare routes</strong><small>Review prices, time and connection risk</small></div><ArrowUpRight size={16}/></Link><Link href="/saved"><span>03</span><div><strong>Save your shortlist</strong><small>Keep the journeys worth revisiting</small></div><ArrowUpRight size={16}/></Link><Link href="/alerts"><span>04</span><div><strong>Set fare targets</strong><small>Track the prices you want to pay</small></div><ArrowUpRight size={16}/></Link><Link href="/budget"><span>05</span><div><strong>Plan your trip budget</strong><small>Estimate total and per-person costs</small></div><ArrowUpRight size={16}/></Link><Link href="/connections"><span>06</span><div><strong>Assess connections</strong><small>Review transfer time and airport changes</small></div><ArrowUpRight size={16}/></Link><Link href="/checklist"><span>07</span><div><strong>Prepare your journey</strong><small>Track documents, bookings and airport tasks</small></div><ArrowUpRight size={16}/></Link></div></SectionCard>
  <div className="home-note"><ShieldCheck size={17}/><p>Fare data can change before checkout. Always verify baggage, seller terms, transit permissions and connection requirements before booking. Separate tickets are not protected connections.</p></div>
 </Shell>;
}
