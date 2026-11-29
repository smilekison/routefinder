import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
 return { name:"RouteFinder — Smarter flight routes", short_name:"RouteFinder", description:"Discover flight routes and compare complete journeys.", start_url:"/", display:"standalone", background_color:"#f6f8fc", theme_color:"#101c31", orientation:"portrait-primary" };
}
