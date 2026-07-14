import { MyChildGuideApp } from "@/components/app-shell";
import { AppStoreProvider } from "@/lib/store";

export default function Home() {
  return <AppStoreProvider><MyChildGuideApp /></AppStoreProvider>;
}
