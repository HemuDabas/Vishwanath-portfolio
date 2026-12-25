'use client'
import {useEffect,useRef} from 'react'
export default function Wave(){
 const ref=useRef()
 useEffect(()=>{
 const el=ref.current,c=el.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let width,height,frame,mouse=0,tilt=0,active=true
 const fit=()=>{width=el.clientWidth;height=el.clientHeight;let d=Math.min(2,devicePixelRatio);el.width=width*d;el.height=height*d;c.setTransform(width*d/900,0,0,height*d/640,0,0)}
 const move=e=>{mouse=(e.clientY/innerHeight-.5)*35}
 function draw(ms){
 let t=reduce.matches?0:ms*.00065;tilt+=(mouse-tilt)*.04
 c.clearRect(0,0,900,640)
 let curve=(x,z)=>435-310*x+57*Math.sin(x*12+z*4+t*.55)+z*(180+38*Math.cos(x*11+t))+23*Math.cos(x*7-t+z*3)+tilt*x
 for(let j=0;j<76;j++){
 let z=j/75
 c.fillStyle='hsla('+(166+58*z)+',95%,'+(70-21*z)+'%,'+(.89-z*.58)+')'
 c.beginPath()
 for(let i=0;i<165;i++){
 let x=i/164,y=curve(x,z),a=900*x+z*55*Math.sin(x*10+t*.6)
 let r=1.35+.54*Math.sin(12*x+z*4-t*2)
 c.moveTo(a+r,y);c.arc(a,y,r,0,Math.PI*2)
 }c.fill()
 }
 let points=[[110,407],[260,325],[370,346],[516,216],[615,233],[777,77]]
 c.lineWidth=2.6;c.strokeStyle='#8affde';c.shadowBlur=14;c.shadowColor='#00ffe0';c.beginPath()
 for(const [x,y] of points)c.lineTo(x,y)
 c.stroke()
 for(let [x,y] of points){
 let r=x===777?7:4.2;c.fillStyle='#061a22';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.stroke()
 if(x===777){c.fillStyle='#aaffec';c.fill();c.globalAlpha=.36;c.beginPath();c.arc(x,y,17+5*Math.sin(t*3),0,7);c.stroke();c.globalAlpha=1}
 }c.shadowBlur=0
 }
 let last=-100
 function loop(time){if(active&&time-last>32){draw(time);last=time}frame=requestAnimationFrame(loop)}
 const size=new ResizeObserver(()=>{fit();draw(0)}),visible=new IntersectionObserver(([e])=>active=e.isIntersecting)
 size.observe(el);visible.observe(el);window.addEventListener('pointermove',move)
 if(!reduce.matches)frame=requestAnimationFrame(loop)
 return ()=>{cancelAnimationFrame(frame);size.disconnect();visible.disconnect();window.removeEventListener('pointermove',move)}
 },[])
 return <div className="art" aria-hidden="true"><canvas ref={ref}/></div>
}
