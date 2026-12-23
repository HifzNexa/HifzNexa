import type {Metadata} from "next";
import "./globals.css";
export const metadata:Metadata={title:"HifzNexa — Your Quran Memorization Journey",description:"A free, private Quran memorization and revision companion.",applicationName:"HifzNexa"};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}