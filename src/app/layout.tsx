import type {Metadata,Viewport} from "next";
import "./globals.css";
import {PwaInstallPrompt} from "@/components/pwa-install-prompt";

export const metadata:Metadata={
 title:"HifzNexa — Your Quran Memorization Journey",
 description:"A free, private Quran memorization and revision companion.",
 applicationName:"HifzNexa",
 appleWebApp:{capable:true,title:"HifzNexa",statusBarStyle:"default"},
 manifest:"/manifest.json",
 icons:{icon:[{url:"/icon.svg",type:"image/svg+xml"}],shortcut:"/icon.svg",apple:"/icon.svg"}
};
export const viewport:Viewport={themeColor:"#064b37",width:"device-width",initialScale:1};
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="en"><body><PwaInstallPrompt/>{children}</body></html>;
}