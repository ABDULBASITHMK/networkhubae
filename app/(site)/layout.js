import { getSettings, getCategories } from "@/lib/db";
import { groupCategories } from "@/lib/categoryGroups";
import { withResolvedSettingsImages } from "@/lib/images";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import WhatsAppFloat from "@/components/site/WhatsAppFloat";

export default async function SiteLayout({ children }) {
  const [rawSettings, categories] = await Promise.all([getSettings(), getCategories()]);
  const settings = await withResolvedSettingsImages(rawSettings);

  return (
    <>
      <Header settings={settings} categoryGroups={groupCategories(categories)} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} />
      <WhatsAppFloat settings={settings} />
    </>
  );
}
