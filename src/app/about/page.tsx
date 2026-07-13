import Image from "next/image";
import { merchant } from "@/config/merchant";
export default function AboutPage(){return <div className="story-page"><section><p className="eyebrow">OUR STORY</p><h1>Less scrolling.<br/>More making.</h1><p>{merchant.brandName} is a concept for adults who want to rediscover the satisfaction of making something by hand. Each kit is designed to make the first step feel clear, inviting, and genuinely restorative.</p></section><Image src="/images/hero-studio.png" alt="Adult maker working in a calm home studio" width={1000} height={800}/></div>}
