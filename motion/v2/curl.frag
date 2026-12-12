in vec4 strand;
in vec3 dir;
flat in float id;
out vec4 color;
void main(){
 float u=strand.x, v=strand.y, z=strand.w;
 
 float a=hash(id+42.),b=hash(id+76.),c=hash(id+931.);
 float area=sat(1./strand.z);
 float mask=1.-S(.82,1.,abs(v));
 float delta=u*3.3+a*32.;
 float rnd=noise(vec2(u*53.,id*4.));
 float rough=.13*(rnd-.5);
 float edge=.5+.5*sin(14.*u+c*3.+t*.65);
 float front=t-2.32-(clamp(u,-.99,2.8)+.38)*.81-.56*(b-.4)-.11*sin(5.*u+13.*a);
 float ice=S(-.32,.26,front);
 float evt=dt()*(1.26+.36*c);
 float gloss=S(.0,.22,evt-abs(u))*(1.-S(.0,1.2,dt())*.74);
 float depth=sat(.47+z*.9);
 vec3 N=normalize(dir);
 float L=N.x*(-.32+.11*sin(t*1.9))+.80*N.y+.48*N.z;
 float fill=g((L+.12+rough+(a-.5)*.16)/(.30+.08*b));
 float key=g((L+.09+rough*.4+.11*(a-.5))/(.082+.05*c));
 float halo=g((L-.55+rough)/.21)+.78*g((u-3.85-.48*sin(t*1.72))/.41);
 float ring=g((u-.28*sin(t*1.97)-.15)/.61);
 float bounce=g((u-1.66-.32*cos(t))/.50);
 float factor=.53+.47*a+.1*sin(delta)+.23*rnd;
 float volume=.5+.5*sqrt(max(0.,1.-v*v));
 float rim=g((v-.66+rough)/.24);
 float stripe=g((v-.46-.06*sin(u*24.+c*6.))/.08);
 float charge=g(front/.13)*(.15+.6*c);
 vec3 blue=vec3(.034,.042,.062)+cold*(.132*fill+.46*key+.177*halo+.084*ring+.08*bounce);
 vec3 white=platinum*(.205+.49*fill+.31*ring+.32*bounce)+cold*(.32*halo+.085);
 vec3 base=mix(blue,white,ice);
 float close=closeup();
 float lightBand=g((u-.042*sin(2.5*t))/.046);
 float spec=(key*.6+.1+ring*.22+halo*.42+ice*.14);
 base+=cold*charge;
 if(layer>0){base*=.62;spec*=.66;}
 float relief=0.,grain=0.;
 if(layer==0 && H<.27 && id<10.){
  float x=u*253.+id*30.,angle=asin(clamp(v,-.999,.999));
  vec2 uv=vec2(x,angle);
  float f=noise(uv*vec2(1.3,4.5))+.39*noise(uv*vec2(4.8,14.))+.17*noise(uv*vec2(11.,34.));
  float scale=x-.49*v*v+.23*f+.54*noise(vec2(angle*1.37,x*.52))+.22*sin(x*1.4+angle*3.1);
  float cut=fract(scale);
  float rid=g((cut-.21)/.069);
  grain=noise(uv*vec2(2.,85.))*.12+noise(uv*vec2(57.,104.))*.08-.10;
  relief=close*(-.114*(cut-.5)+.16*rid-.128*g((cut-.104)/.066)+.12*(f-.74)+grain)*(1.-.6*gloss);
  rim=g((v-.64+relief*.31)/.21);
  stripe=g((v-.81+relief*.26)/.051)+.32*g((v+.58+relief*.37)/.11);
  vec3 detail=platinum*(.242+.132*lightBand+.164*v+.15*sin(u*57.+t*1.61)+relief)+cold*.08;
  base=mix(base,detail,close);spec=mix(spec,.47+.18*lightBand,close);
  factor=mix(factor,id==0.?1.:.81-.063*id,close);
 }
 float hot=(.34+.66*float(id<6.))*g((abs(u)-evt)/(.007+.12*evt))*S(0.,.11,dt());
 float pool=g(u/(.004+.032*dt()))*S(6.6,7.15,t);
 float spill=(pool+.5*hot)*exp(-.25*id);
 vec3 shine=mix(cold,platinum,ice*.74);
 shine=mix(shine,honey,sat(gloss*.85+spill));
 base=mix(base,base*vec3(1.16,.81,.52)+honey*.13,sat(spill+.32*gloss));
 base*=1.-.46*pool*g((v-.68)/.46);
 vec3 col=(base*volume+shine*(rim*.48+stripe*.66)*spec*mix(.18,1.,close)+honey*(.29*hot+.31*spill)*rim)*factor;
 col*=.78+.22*g((z+.08)/.24);
 col+=cold*(1.-ice)*g((u+.19-.15*sin(t*2.5))/.32)*(.17+key*.34)*(.35+.65*a);
 col+=cold*(.13+.33*ice)*g((u-4.41-.79*sin(t*1.54))/.57)*(.48+.52*a);
 col+=cold*(.20+.22*ice)*g((u-2.06-.58*sin(t*1.65))/.44)*(.54+.46*c);
 col+=platinum*.18*ice*g((u-3.18)/1.66);
 col*=mix(.74+.36*depth,1.,close);
 col*=.70+.30*area; col*=mix(.87,1.,mask);
 color=vec4(col,1.);
}




