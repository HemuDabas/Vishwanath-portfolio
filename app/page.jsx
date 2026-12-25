'use client'
import {useState,useEffect} from 'react'
import Wave from './Wave'
const jobs=[
['2026 — Present','Kesya International Pvt. Ltd.','Digital Marketing Head & SEO Specialist','I lead organic search and paid campaigns. I audit Core Web Vitals, improve local listings and prepare content for AI answers. I track search performance in GA4 and Search Console and run Google and Meta ads for lead generation.'],
['2023 — 2026','Voltriq India Private Limited','Digital Marketing Head & SEO Specialist','I managed SEO from keyword research to technical audits and reporting. I also managed local listings and developed B2B enquiries through IndiaMART and TradeIndia.'],
['2023','DeNovoIndia','SEO Executive','I worked on local search visibility, optimised Google Business listings and reported on rankings and search performance.'],
['2019 — 2022','Graphic4You','SEO Executive','I managed client websites across industries, researched competitors and combined on-page improvements with off-page SEO.'],
['2018 — 2019','Digital Web Experts','SEO Executive','I researched keywords, tracked rankings and used Google Analytics to understand how visitors reached multiple client websites.'],
['2014 — 2017','iTech Creators','Marketing Executive · SEO & SMO','I started in digital marketing with keyword research, page optimisation, directory listings, social bookmarking and blog publishing.']]
const areas=[
['Technical SEO','I check indexing, page structure and Core Web Vitals to find what keeps a site out of search results.','M10 3H3v7m18 0V3h-7m-4 18H3v-7m18 0v7h-7M8 12h8m-4-4v8'],
['Content & AI search','I turn customer questions into clear pages for organic search, answer engines (AEO) and generative search (GEO).','M12 2Q12 12 2 12Q12 12 12 22Q12 12 22 12Q12 12 12 2M20 2v5m-2.5-2.5h5'],
['Local search','I manage Google Business Profiles and track local rankings so nearby buyers can find the right business.','M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0a3 3 0 1 1 6 0'],
['Paid acquisition','I run Google Ads and Meta Ads campaigns and use conversion data to refine targeting and spend.','M3 18l7-7 4 4 7-10m-8 0h8v8'],
['B2B lead generation','I manage listings on IndiaMART, TradeIndia and Justdial to connect businesses with potential buyers.','M2 4h20l-8 10v6l-4 2v-8Z'],
['Analytics & reporting','I compare Google Search Console and GA4 data to see which queries bring visitors and which pages generate enquiries.','M4 18v-6m6 6V5m6 13V9m5 12H2']]
const nav=['Home','Expertise','Experience','About']
const email='Vishwnath0007@gmail.com'
function Logo(){return <a className="logo" href="#home"><img src="/v.svg" width="35" height="34" alt=""/>Vishavnath</a>}
export default function Home(){
 const [open,setOpen]=useState(false),[active,setActive]=useState('Home')
 useEffect(()=>{
 const scroll=()=>{setActive([...nav,'Contact'].reverse().find(s=>document.getElementById(s.toLowerCase()).getBoundingClientRect().top<innerHeight*.38)||'Home')}
 const key=e=>{if(e.key==='Escape')setOpen(false)}
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('seen')}))
 document.querySelectorAll('.reveal').forEach(x=>observer.observe(x))
 scroll();window.addEventListener('scroll',scroll);window.addEventListener('keydown',key)
 return ()=>{observer.disconnect();window.removeEventListener('scroll',scroll);window.removeEventListener('keydown',key)}
 },[])
 return <><header><div className="wrap bar" onClick={e=>{if(e.target.closest('a'))setOpen(false)}}><Logo/><nav id="nav" className={open?'show':''}>{nav.map(n=><a key={n} className={active===n?'active':''} href={'#'+n.toLowerCase()}>{n}</a>)}</nav><a href="#contact" className="talk">Let’s talk <span>↗</span></a><button aria-controls="nav" aria-expanded={open} aria-label="Toggle navigation" onClick={()=>setOpen(!open)}>{open?'×':'☰'}</button></div></header>
 <main><section id="home"><div className="wrap hero">
 <Wave/><div className="intro"><div className="location"><i/> New Delhi, India</div>
 <h1>Vishavnath<em>.</em></h1><h2>Digital Marketing Head<br/>& <em>SEO Specialist</em></h2>
 <p>I help businesses get found on Google and AI search, then turn that visibility into qualified leads.</p>
 <div className="actions"><a className="primary" href="#contact">Get in touch <span>↗</span></a><a className="secondary" href="#experience">View experience <span>↓</span></a></div></div>
 </div>
 <div className="wrap stats">{[['8+','Years in SEO'],['6','Companies'],['2014','Started in marketing']].map(([n,l])=><div key={l}><strong>{n}</strong>{l}</div>)}<a href="#expertise" aria-label="Scroll to expertise">↓</a></div></section>
 <section className="wrap block" id="expertise"><small>01 / Expertise</small><h2>How I grow visibility<em>.</em></h2><div className="grid">{areas.map(([title,desc,path])=><article key={title} className="reveal"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={path}/></svg><h3>{title}</h3><p>{desc}</p></article>)}</div></section>
 <section className="wrap block" id="experience"><small>02 / Experience</small><h2>My career in search<em>.</em></h2>{jobs.map(([time,name,role,desc],i)=><details key={name} open={i===0}><summary><time>{time}</time><div><h3>{name}</h3>{role}</div><b>+</b></summary><p>{desc}</p></details>)}</section>
 <section className="wrap block" id="about"><small>03 / About me</small><h2>Behind the work<em>.</em></h2><div className="about"><p>I started in 2014 writing posts and researching keywords. Today I lead digital marketing at Kesya International in New Delhi. I still start with the same question. What would a customer type when they’re ready to buy?</p><div><h3>Education</h3><p>BA Programme · Delhi University<br/>Advanced Diploma in Computer Business Application · IICT, 2 years</p><h3>Languages</h3><p>English and Hindi</p></div></div></section>
 <section id="contact"><div className="wrap block"><small>04 / Contact</small><h2>Let’s talk search<em>.</em></h2><a className="mail" href={'mailto:'+email}>{email} ↗</a><p><a href="tel:+918800706930">+91 88007 06930</a> · <a href="https://www.vasboost.com">vasboost.com ↗</a></p></div></section></main>
 <footer className="wrap bar"><Logo/><a href="#home">Back to top ↑</a></footer></>
}
