// ---------- prayer times (calculated on device, no internet) + qibla
const PT={
 rad:Math.PI/180,
 fix(a,b){a=a-b*Math.floor(a/b);return a<0?a+b:a},
 sin(d){return Math.sin(d*this.rad)},cos(d){return Math.cos(d*this.rad)},tan(d){return Math.tan(d*this.rad)},
 asin(x){return Math.asin(x)/this.rad},acos(x){return Math.acos(x)/this.rad},atan2(y,x){return Math.atan2(y,x)/this.rad},acot(x){return Math.atan(1/x)/this.rad},
 jd(y,m,d){if(m<=2){y-=1;m+=12}const A=Math.floor(y/100),B=2-A+Math.floor(A/4);return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5},
 sun(jd){const D=jd-2451545,g=this.fix(357.529+0.98560028*D,360),q=this.fix(280.459+0.98564736*D,360),L=this.fix(q+1.915*this.sin(g)+0.020*this.sin(2*g),360),e=23.439-0.00000036*D;
  const RA=this.fix(this.atan2(this.cos(e)*this.sin(L),this.cos(L))/15,24);return{decl:this.asin(this.sin(e)*this.sin(L)),eq:q/15-RA}},
 METHODS:{eg:{n:'الهيئة المصرية العامة للمساحة',f:19.5,i:17.5},mwl:{n:'رابطة العالم الإسلامي',f:18,i:17},uq:{n:'أم القرى (مكة)',f:18.5,i:'90'},kar:{n:'جامعة العلوم الإسلامية بكراتشي',f:18,i:18},isna:{n:'أمريكا الشمالية (ISNA)',f:15,i:15}},
 // returns local-solar hours for each prayer (UT hour = t - lng/15)
 calc(y,m,d,lat,lng,method,asrF){
  const M=this.METHODS[method]||this.METHODS.eg,jd=this.jd(y,m,d)-lng/360,self=this;
  const noon=t=>{const s=self.sun(jd+t/24);return self.fix(12-s.eq,24)};
  const at=(ang,t,ccw)=>{const s=self.sun(jd+t/24),n=self.fix(12-s.eq,24),v=self.acos((-self.sin(ang)-self.sin(s.decl)*self.sin(lat))/(self.cos(s.decl)*self.cos(lat)))/15;return n+(ccw?-v:v)};
  const asr=(f,t)=>{const s=self.sun(jd+t/24);return at(-self.acot(f+self.tan(Math.abs(lat-s.decl))),t,false)};
  let fajr=at(M.f,5,true),sunrise=at(0.833,6,true),dhuhr=noon(12),as=asr(asrF,13),sunset=at(0.833,18,false),isha=M.i==='90'?sunset+1.5:at(M.i,18,false);
  const night=self.fix(sunrise+24-sunset,24)||12;
  if(isNaN(fajr))fajr=sunrise-night*(M.f/60);
  if(isNaN(isha))isha=sunset+night*((M.i==='90'?18:M.i)/60);
  return{fajr,sunrise,dhuhr,asr:as,maghrib:sunset,isha};
 },
 qibla(lat,lng){const k=21.422487,l=39.826206,dl=(l-lng)*this.rad,p1=lat*this.rad,p2=k*this.rad;
  return this.fix(Math.atan2(Math.sin(dl),Math.cos(p1)*Math.tan(p2)-Math.sin(p1)*Math.cos(dl))/this.rad,360)},
 dist(lat,lng){const k=[21.422487,39.826206],R=6371,a=this.sin((k[0]-lat)/2)**2+this.cos(lat)*this.cos(k[0])*this.sin((k[1]-lng)/2)**2;return 2*R*Math.asin(Math.sqrt(a))}
};
// date parts in a timezone
function tzParts(ms,tz){const f=new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(ms)),o={};f.forEach(p=>o[p.type]=+p.value);return o}
// absolute instants (ms) of the prayers for a local calendar date
function prayerDay(y,m,d,loc,method,asrF){const h=PT.calc(y,m,d,loc.lat,loc.lon,method,asrF),base=Date.UTC(y,m-1,d),o={};
 for(const k in h)o[k]=Math.round((base+(h[k]-loc.lon/15)*36e5)/6e4)*6e4;return o}
if(typeof module!=='undefined')module.exports={PT,prayerDay,tzParts};
