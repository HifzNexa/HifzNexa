import { privatePageMetadata } from "@/lib/seo/private-metadata";

export const metadata = {
  ...privatePageMetadata,
  title: "Dashboard | HifzNexa",
};

export default function PrivateRouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
