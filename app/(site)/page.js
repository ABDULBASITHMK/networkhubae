import Link from "next/link";
import Image from "next/image";
import {
  getCategoryCounts,
  getBrandCounts,
  getFeaturedProducts,
  getUnbrandedProducts,
  getProductCount,
  getBrands,
  getSettings,
} from "@/lib/db";
import { withResolvedProductImages, withResolvedBrandLogos, withResolvedSettingsImages } from "@/lib/images";
import { waLink } from "@/lib/enquiry";
import ProductCard from "@/components/site/ProductCard";
import BrandsSection from "@/components/site/BrandsSection";
import { groupBrands } from "@/lib/brandGroups";
import { categoryLabel, homeCategoryGroups } from "@/lib/categoryGroups";


// Keyed by display label (categoryLabel()), not the raw category-count
// key - for a merged category (see lib/categoryGroups.js's MERGES) that
// raw key is the comma-joined member list, not something worth matching
// against here.
const CATEGORY_IMAGES = {
  "Networking & Wi-Fi": "/images/placeholders/access-points.jpg",
  "Copper Cabling": "/images/placeholders/copper-fiber-cabling.jpg",
  "Fibre Optics": "/images/placeholders/copper-fiber-cabling.jpg",
  "Racks & Power": "/images/placeholders/floor-server-racks.jpg",
  "Computers & Storage": "/images/placeholders/nas-enclosures.jpg",
  "Security Systems": "/images/placeholders/cctv.svg",
  "IP Phones & Video": "/images/placeholders/accessory.svg",
  "Tools & Accessories": "/images/placeholders/accessory.svg",
  "Network Switches & Routing": "/images/placeholders/networking.svg",
  "Wireless & Wi-Fi": "/images/placeholders/access-points.jpg",
  "Copper Structured Cabling": "/images/placeholders/copper-fiber-cabling.jpg",
  "Fibre Optic Cabling": "/images/placeholders/copper-fiber-cabling.jpg",
  "Server Racks & Accessories": "/images/placeholders/floor-server-racks.jpg",
  "NAS & Data Storage": "/images/placeholders/nas-enclosures.jpg",
  "Computers & Peripherals": "/images/placeholders/laptop.svg",
  "CCTV & Video Surveillance": "/images/placeholders/cctv.svg",

  Networking: "/images/placeholders/networking.svg",
  "Laptops & Computers": "/images/placeholders/laptop.svg",
  "Surveillance & Security": "/images/placeholders/cctv.svg",
  Accessories: "/images/placeholders/accessory.svg",
  "Access Points": "/images/placeholders/access-points.jpg",
  "NAS Enclosures": "/images/placeholders/nas-enclosures.jpg",
  "Wall Mount Racks": "/images/placeholders/wall-mount-racks.jpg",
  "Copper & Fiber Cabling": "/images/placeholders/copper-fiber-cabling.jpg",
  "Patch Cords": "/images/placeholders/patch-cords.jpg",
  "Routers & Gateways": "/images/placeholders/routers-gateways.jpg",
  "NAS Hard Drives": "/images/placeholders/nas-hard-drives.jpg",
  "Floor Server Racks": "/images/placeholders/floor-server-racks.jpg",
};

export default async function HomePage() {
  // Previously this page called getProducts() - the entire catalog, every
  // column, paginated - just to derive counts and pick a handful of
  // products to show. At ~2800 rows that was a ~1.2MB payload and a
  // multi-second fetch on every homepage view. Each section below now
  // fetches only what it actually needs.
  const [categoryCounts, brandCounts, rawFeatured, rawOther, rawBrands, rawSettings, totalProducts] =
    await Promise.all([
      getCategoryCounts(),
      getBrandCounts(),
      getFeaturedProducts(8),
      getUnbrandedProducts(4),
      getBrands(),
      getSettings(),
      getProductCount(),
    ]);
  const [featured, otherProducts, brands, settings] = await Promise.all([
    withResolvedProductImages(rawFeatured),
    withResolvedProductImages(rawOther),
    withResolvedBrandLogos(rawBrands),
    withResolvedSettingsImages(rawSettings),
  ]);

  // Show the largest categories as homepage tiles; the header catalogue
  // menu provides access to the full category list.
  const topCategories = homeCategoryGroups(categoryCounts);

  const brandGroups = groupBrands(brands);
  const spotlight = featured.find(p => p.imageUrls?.[0]);
  const quickBrands = ["Cisco", "D-Link", "TP-Link", "Ruckus", "Ubiquiti", "Belden", "UGREEN", "APC"].filter(name => brands.some(b => b.name.toLowerCase() === name.toLowerCase()));
  return (
    <div className="com-home">
      <section className="nh-hero">
        <div className="container-page nh-hero-grid">
          <div className="nh-hero-copy">
            <p className="nh-kicker">NETWORX HUB TECHNOLOGIES LLC</p>
            <h1>Build your next<br />connection<span> with confidence.</span></h1>
            <p className="nh-intro">Networking, structured cabling, storage and IT essentials. Find the right products for your next project, all in one place.</p>
            <form action="/products" method="get" role="search" aria-label="Find a product" className="nh-search">
              <label htmlFor="home-product-query" className="sr-only">Product name, model or SKU</label>
              <input id="home-product-query" name="q" type="search" placeholder="Search a product, model or SKU" />
              <button type="submit">Search</button>
            </form>
            <div className="nh-hero-actions"><a className="btn-primary" href="#featured">Explore products</a><a className="nh-text-link" href={waLink(settings)} target="_blank" rel="noopener noreferrer">Ask us on WhatsApp</a></div>
            <div className="nh-hero-foot"><span><strong>{totalProducts.toLocaleString("en")}</strong> catalogue products</span><span><strong>{brands.length}</strong> brands to explore</span><span>Dubai · GCC · Africa</span></div>
          </div>
          <div className="nh-spotlight">
            <div className="nh-spotlight-heading"><span>PRODUCT SPOTLIGHT</span><span>Selected for your next project</span></div>
            {spotlight ? <a className="nh-spotlight-product" href={"/products/"+spotlight.id}>
              <div className="nh-product-stage"><Image src={spotlight.imageUrls[0]} alt={spotlight.name} width={720} height={540} priority sizes="(max-width: 900px) 90vw, 45vw" className="nh-spotlight-image" /></div>
              <div className="nh-spotlight-description"><span>{spotlight.brand || spotlight.category}</span><h2>{spotlight.name}</h2><p>View product details</p></div>
            </a> : <a className="nh-spotlight-product" href="/products"><div className="nh-product-stage"><Image src={settings.heroImageUrl || "/images/hero-networking.jpg"} alt="Network infrastructure equipment" width={720} height={540} priority className="nh-spotlight-image" /></div><div className="nh-spotlight-description"><h2>Explore the full catalogue</h2><p>Find your next connection</p></div></a>}
          </div>
        </div>
      </section>
      <section className="nh-brand-strip" aria-label="Explore brands"><div className="container-page"><span>FIND YOUR BRAND</span><div>{quickBrands.map(name=><a key={name} href={"/products?brand="+encodeURIComponent(brands.find(b=>b.name.toLowerCase()===name.toLowerCase()).name)}>{name}</a>)}<a href="#brand-directory">All brands</a></div></div></section>

      <section id="categories" className="container-page nh-section">
        <div className="nh-section-heading"><div><p className="nh-kicker">START WITH YOUR REQUIREMENT</p><h2>One project. Every connection.</h2></div><a href="/products" className="nh-text-link">Browse the full catalogue</a></div>
        <div className="nh-category-grid">{topCategories.map(({name,label,count})=><a key={name} href={"/products?category="+encodeURIComponent(name)} className="nh-category-card"><div className="nh-category-image"><Image src={CATEGORY_IMAGES[label] || CATEGORY_IMAGES[categoryLabel(name)] || "/images/placeholders/accessory.svg"} alt={label} fill sizes="(max-width:600px) 45vw, 23vw" className="object-contain" /></div><div><h3>{label}</h3><p>{count} products</p></div></a>)}</div>
      </section>

      {featured.length > 0 && <section id="featured" className="nh-featured"><div className="container-page nh-section">
        <div className="nh-section-heading"><div><p className="nh-kicker">DISCOVER THE DETAILS</p><h2>Featured products</h2><p>Explore specifications. Compare options. Find what fits.</p></div><a href="/products" className="nh-text-link">All products</a></div>
        <div className="nh-product-grid">{featured.map(p=><ProductCard key={p.id} product={p} settings={settings} />)}</div>
      </div></section>}

      <section className="container-page nh-section">
        <div className="nh-help-panel"><div><p className="nh-kicker">YOUR TRUSTED IT PROCUREMENT PARTNER</p><h2>Have a model in mind?<br />Let’s find the right fit.</h2><p>Share a part number, product list or specification with our team. We’ll help you identify the equipment you need.</p></div><div className="nh-help-actions"><a className="btn-whatsapp" href={waLink(settings)} target="_blank" rel="noopener noreferrer">Talk to our team</a><a className="btn-secondary" href="/contact">Send a product enquiry</a></div></div>
      </section>

      <section id="brand-directory" className="nh-directory"><div className="container-page nh-section">
        <div className="nh-section-heading"><div><p className="nh-kicker">EXPLORE OUR RANGE</p><h2>Brands We Supply</h2><p>Explore networking, cabling, storage, power and security brands.</p></div></div>
        {brandGroups.map(group=><details key={group.id} className="nh-brand-group"><summary>{group.name}<span>{group.brands.length} brands</span></summary><BrandsSection title={group.name} subtitle={group.subtitle} brands={group.brands} counts={brandCounts} /></details>)}
      </div></section>
      {otherProducts.length > 0 && <section className="container-page nh-section"><div className="nh-section-heading"><div><p className="nh-kicker">MORE TO EXPLORE</p><h2>Everyday project essentials</h2></div><a className="nh-text-link" href="/products">Explore more</a></div><div className="nh-product-grid">{otherProducts.map(p=><ProductCard key={p.id} product={p} settings={settings} />)}</div></section>}
    </div>
  );
}
