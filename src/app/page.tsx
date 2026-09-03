import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Gift, Heart, Leaf, Package, PlayCircle, Sparkle } from "@phosphor-icons/react/dist/ssr";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/reveal";
import { categories, getFeaturedProducts } from "@/lib/catalog";

export default function Home() {
  const products = getFeaturedProducts();
  return <>
    <section className="hero">
      <Image src="/images/hero-studio.png" alt="Adult maker embroidering in a warm, botanical home studio" fill priority sizes="100vw"/>
      <div className="hero-content"><p className="eyebrow">CREATIVE KITS FOR<br/>SCREEN-FREE HOBBIES</p><h1>Make room<br/>for making</h1><p>Shop creative kits across crochet, embroidery, painting, clay craft, and bookbinding.</p><div><Link className="button" href="/shop">Choose a kit <ArrowRight/></Link><Link className="text-link" href="#moods">Shop by mood</Link></div></div>
    </section>
    <section className="moods section" id="moods"><div className="section-kicker"><span></span><p>SHOP BY MOOD</p><span></span></div><div className="mood-grid">
      <Reveal className="mood-card"><Leaf/><span>01</span><h2>Unwind</h2><p>Kits for calm minds and quiet evenings.</p><Link href="/shop">Shop kits <ArrowRight/></Link></Reveal>
      <Reveal className="mood-card"><Sparkle/><span>02</span><h2>Learn something new</h2><p>Build a new skill and grow your creative confidence.</p><Link href="/shop?level=beginner">Shop beginner kits <ArrowRight/></Link></Reveal>
      <Reveal className="mood-card"><Gift/><span>03</span><h2>Make a gift</h2><p>Beautiful projects for people who appreciate the handmade.</p><Link href="/shop">Shop kits <ArrowRight/></Link></Reveal>
    </div></section>
    <section className="section"><div className="section-heading"><div><p className="eyebrow">SHOP THE COLLECTION</p><h2>Find your next ritual</h2></div><Link href="/shop" className="text-link">View all kits <ArrowRight/></Link></div><div className="category-strip">{categories.map((category) => <Link href={`/shop/${category.slug}`} className="category-tile" key={category.slug}><Image src={category.image} alt={`${category.label} starter kits`} width={700} height={700}/><div><span>20 KITS</span><h3>{category.label}</h3><ArrowRight/></div></Link>)}</div></section>
    <section className="section bestsellers"><div className="section-heading"><div><p className="eyebrow">FEATURED PROJECTS</p><h2>A project for every kind of maker</h2></div><Link href="/shop" className="text-link">View all kits <ArrowRight/></Link></div><div className="product-grid">{products.map((product) => <ProductCard product={product} key={product.id}/>)}</div></section>
    <section className="evening"><Image src="/images/hero-studio.png" alt="A slow creative evening in the studio" fill sizes="100vw"/><div><p className="eyebrow">A GENTLER WAY TO SPEND AN EVENING</p><h2>A slower kind<br/>of evening</h2><p>No notifications. No rush.<br/>Just you, your hands, and something beautiful taking shape.</p><Link href="/shop" className="button button-light">Find your next project</Link></div></section>
    <section className="how section"><p className="eyebrow center">HOW IT WORKS</p><h2>Thoughtfully simple</h2><div className="how-grid"><div><Package/><h3>1. Choose your kit</h3><p>Pick a project that fits your mood and skill level.</p></div><div><PlayCircle/><h3>2. Review your selection</h3><p>Confirm the project details and add your kit to the cart.</p></div><div><Heart/><h3>3. Enjoy making</h3><p>Complete your project and enjoy something made by hand.</p></div></div></section>
  </>;
}
