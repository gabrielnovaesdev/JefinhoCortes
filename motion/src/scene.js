export const scene=`
in vec2 uv; out vec4 frag;
uniform sampler2D locks,fiber,photo;
const vec3 ice=vec3(.43,.71,1.);
const vec3 honey=vec3(1.,.54,.17);
float sq(float a){return a*a;}
float bell(float a){return exp(-a*a);}
float gauss(vec2 p){return exp(-dot(p,p));}
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
vec3 streak(vec2 p,vec3 hue){
  return hue*(.24*gauss(p/vec2(.23,.002))+.26*gauss(p/vec2(.087,.012))+.51*gauss(p/.016)+.17*gauss(p/.095));
}
vec3 bundle(vec2 p){
  vec2 q=p/vec2(A,1.)+.5;
  vec4 c=texture(locks,q);
  float b=c.a;
  vec3 sum=c.rgb;float total=1.;
  if(b>.042){
    vec2 r=b*vec2(.008/A,.008);
    vec2 phi=vec2(.86,0.);
    for(int i=0;i<24;i++){
      phi=mat2(-.73737,.67549,-.67549,-.73737)*phi;
      vec4 v=textureLod(locks,q+r*phi*sqrt((float(i)+.5)/24.),max(0.,log2(1.+3.2*b)));
      float w=smoothstep(-.36,.01,v.a-b);
      sum+=v.rgb*w;total+=w;
    }
  }
  return sum/total;
}
vec3 fiberColor(vec2 p,vec3 bg){
  // Macro cuticle. The pleats lift from the cortex and separate at the tip.
  float s=t-3.;
  float rise=smoothstep(.0,1.58,s);
  float close=smoothstep(-.08,.43,t-5.63-abs(p.x)*.73);
  float open=rise*(1.-close);
  float size=(1.46-.07*s)*(1.-mobile*.35);
  vec2 v=rot(.26-.046*s)*(p-vec2(.37-.053*s,.015)*(1.-.42*mobile))/size;
  float x=v.x+.91;
  float y=v.y-.018*sin(5.*x+.41*s);
  float fray=smoothstep(.58,.96,x);
  float r=.66+.32*open+fray*(.64*open-.28);
  float yy=y/r;
  float lift=smoothstep(.02,.105,abs(yy))*(1.-fray);
  yy+=lift*(.014+.008*sin(x*80.+yy*33.))*(1.-open)*sign(y);
  yy+=fray*(.006*sin(131.*yy+x*11.+s*2.4)+.012*sin(11.*x-s*2.))*open;
  vec2 st=vec2(abs(x),yy*4.096+.521);
  if(st.y<=.0||st.y>=1.||st.x>=1.) return bg;
  vec3 tx=texture(fiber,st).rgb;
  float l=dot(tx,vec3(.38,.48,.14));
  float alpha=smoothstep(.05,.18,l)*(1.-smoothstep(.954,1.,st.y));
  float shift=.0017*open;
  float ca=texture(fiber,st+vec2(shift,0.)).g-texture(fiber,st-vec2(shift,0.)).g;
  float line=bell((y+.055*r)*30.);
  float band=bell((x-.49-.25*s+.27*y)*5.4);
  float edge=bell((x-.39-.31*s+.27*y)*20.);
  float glow=bell((t-5.63-abs(p.x)*.73)*5.);
  vec3 base=mix(vec3(.77,.89,1.04),vec3(1.12,.89,.58),close);
  vec3 strand=base*pow(l,1.48)*(.76+.22*line+.65*band+.27*edge);
  strand+=vec3(.45,-.08,-.52)*ca+glow*honey*(.1+.96*l);
  strand*=.54+.52*bell((x-.76-.06*s)*2.3);
  // reflective oil fills the elevated edges
  strand=mix(strand,vec3(.84,.70,.52)*(.54+line*.53+.18*l+.17*band),close*.60);
  return mix(bg,strand,alpha);
}
vec3 oil(vec3 src,vec2 p,vec2 center,float radius,float squash,vec3 refractCol,float weight){
  vec2 q=(p-center)/radius;
  q.y/=squash; q.x*=sqrt(squash)*(1.-.105*q.y);
  float r=length(q);
  if(r>1.65||weight<=.001)return src;
  float z=sqrt(max(0.,1.-r*r));
  vec3 n=vec3(q,z);
  vec3 e=reflect(vec3(0,0,-1),n);
  float rim=pow(1.-z,2.);
  float arc=bell((r-.87)*19.)*smoothstep(.03,.86,q.y-.48*q.x);
  float arc2=bell((r-.94)*34.)*smoothstep(.02,.7,-q.y+.73*q.x);
  float window=gauss((rot(-.53)*(q-vec2(-.32,-.53)))/vec2(.39,.082));
  float point=gauss((q-vec2(.47,-.48))/vec2(.064,.077));
  vec3 color=vec3(.11,.042,.008)+vec3(1.21,.65,.175)*(.36*sq(z)+.24*q.y+.19*e.x);
  color+=refractCol*vec3(.91,.69,.36);
  color+=vec3(1.,.62,.12)*(.89*bell((r-.71)*6.)*max(0.,q.y-.38*q.x)+.29*bell((e.y+.35)*12.));
  color+=vec3(1.2,1.,.68)*(arc+.78*arc2+rim*.78);
  color+=vec3(1.4,1.35,1.21)*(window*1.7+point*1.8+.35*bell((e.x+.91)*21.)*max(0.,-q.y));
  color+=vec3(.55,.7,1.)*gauss((q-vec2(-.79,-.17))/vec2(.047,.36));
  float a=1.-smoothstep(1.-.0012/radius,1.+.0012/radius,r);
  return mix(src+weight*honey*.22*bell((r-1.)*7.),color,weight*a);
}
vec3 portrait(vec2 p,vec3 bg){
  bool first=t<8.96;bool last=t>=9.94;
  float dt=t-(first?8.44:last?10.65:9.45);
  // anchor each cut by the crown and temples, keep the outline in the lit area
  vec2 pivot=first?vec2(.48,.45):last?vec2(.495,.49):vec2(.55,.442);
  float k=first?1.24:last?1.34:1.17;
  k*=1.-.25*mobile;
  vec2 offset=vec2((1.-mobile)*.067+(last?-.045:.056)*dt,.035-.024*dt);
  vec2 v=(p-offset)/vec2(.8*k,k)+pivot;
  vec4 img=texture(photo,v);
  float border=smoothstep(0.,.10,min(v.x,1.-v.x))*smoothstep(0.,.19,1.-v.y);
  float a=img.a*border;
  float line=v.x-.37*v.y-.39-dt*1.22;
  float sweep=bell(line*4.);
  float left=1.-smoothstep(.06,.43,v.x);
  float right=smoothstep(.63,.96,v.x);
  vec3 rgb=img.rgb;
  float l=dot(rgb,vec3(.28,.56,.16));
  vec3 grade=mix(vec3(l),rgb,.67)*vec3(1.,.96,.96);
  grade=pow(grade,vec3(1.19))*(.86+.135*sweep)*(1.-.16*smoothstep(.61,1.,l));
  grade+=ice*(.032+.05*left+.055*right)*(.4+l);
  grade*=1.-.65*smoothstep(.64,.82,v.y);
  grade*=smoothstep(.0,.16,min(v.x,1.-v.x));
  vec2 delta=vec2(.004,.005);
  float edge=max(0.,a-texture(photo,v-delta).a);
  grade+=ice*(edge*.13+(.09+.15*sweep)*left);
  vec2 halo=p-vec2(.01+.13*dt,-.13);
  bg+=ice*.21*gauss(halo/vec2(.448,.445))+vec3(.08,.058,.034)*gauss((p-vec2(.28,-.15))/.31);
  grade*=1.-.90*smoothstep(.21,.565,p.y+.048*sin(p.x*7.));
  float sheen=bell((line+.18)*11.);
  grade+=ice*.105*sheen*l;
  vec3 c=mix(bg,grade,a);
  c+=ice*.13*gauss((p-vec2(-.28+dt*.14,-.16+dt*.33))/vec2(.081,.19));
  c+=ice*.09*gauss((p-vec2(.3-dt*.24,.28))/vec2(.17,.13));
  return c;
}
void main(){
  vec2 p=(uv-.5)*vec2(A,1.);
  float warm=smoothstep(4.86,6.,t)*(1.-smoothstep(7.64,8.22,t));
  vec3 hue=mix(ice,honey,warm);
  vec2 d=p-vec2(.135*sin(t*1.04719755),-.23);
  vec3 bg=vec3(.021,.023,.029)+hue*.141*gauss(d/.53);
  bg+=hue*.066*gauss((p+vec2(.42,-.11))/.32);
  bg+=hue*.045*noise(p*4.+sin(t*.5235988))*gauss(p/.68);
  vec3 c=bg;
  float split=(p.x+.36*p.y+.024*noise(11.*p));
  float cut1=smoothstep(2.91,3.27,t-.25*split);
  float cut2=smoothstep(5.68,6.127,t-abs(p.x)*.24);
  float cut3=smoothstep(7.89,8.24,t+.31*split);
  float end=smoothstep(11.03,11.69,t+.23*split);
  if(cut1<1.||end>0.){
    vec3 curl=bg*.43+bundle(p)*1.16;
    curl+=streak(p-vec2(.159-.05*T,-.223+.014*T)*(1.-mobile*.17),ice)*bell((T-.627)*8.);
    c=mix(curl,bg,cut1*(1.-end));
  }
  if(cut1>0.&&cut2<1.){
    vec3 f=fiberColor(p,bg);
    float a=clamp((t-4.47)/1.18,0.,1.);
    vec2 cen=vec2(.045+.011*sin(4.*a),-.675+.535*(.28*a+.72*a*a));
    float radius=.066*(1.-.19*mobile)*(1.+.53*smoothstep(5.63,5.91,t));
    float crush=1.-smoothstep(5.6,5.99,t);
    cen.y+=.071*(1.-crush)+.038*mobile;
    vec3 refr=fiberColor(cen-(p-cen)*1.34,bg);
    f=oil(f,p,cen,radius,.20+crush*(.91+.18*a),refr,crush);
    f+=honey*.115*gauss((p-cen)/.17)*crush;
    f+=streak(p-vec2(.045,-.066),honey)*1.7*bell((t-5.71)*7.);
    c=mix(c,f,cut1);
  }
  if(cut2>0.&&cut3<1.){
    vec3 silk=bg*.64+bundle(p)*1.02;
    for(int i=0;i<4;i++){
      float j=float(i);
      float x=(i==0?-.19:i==1?.235:i==2?-.28:.31)+.035*(t-6.);
      float tm=t-6.;
      float g=(x+.067*tm)*4.35+tm*.84;
      float y=.145*sin(g)+.065-.055*tm+.039*sin(g*1.55+1.3)-.045*x;
      vec2 ctr=vec2(x,y-(i==0?.167:i==1?.135:i==2?.114:.085))*(1.-.24*mobile);
      float r=i==0?.044:i==1?.029:i==2?.016:.010;
      silk=oil(silk,p,ctr,r*(1.-.24*mobile),.87,bundle(ctr-(p-ctr)*1.22),.93);
    }
    c=mix(c,silk,cut2);
  }
  if(cut3>0.&&end<1.)c=mix(c,portrait(p,bg),cut3*(1.-end));
  float film=bell((t-3.078-.25*split)*10.)+.75*bell((t-8.065+.31*split)*11.);
  float wipe=bell((t-8.96-.095*split)*20.)+bell((t-9.94+.095*split)*20.);
  c+=hue*(film*.49+wipe*.50)*(.24+.76*gauss(p/.56));
  float snow=bell((t-11.35+.23*split)*5.5);
  c=mix(c,vec3(.75,.84,.97),snow*(.53+.34*noise(p*4.+t*1.64)));
  frag=vec4(c,1.);
}
`
