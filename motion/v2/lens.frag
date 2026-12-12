uniform sampler2D stage;
uniform float weight,now;
uniform int side;
out vec4 color;
vec3 studio(vec3 ray){
 float x=ray.x,y=ray.y,z=ray.z;
 float hi=S(.91,.988,dot(ray,normalize(vec3(-.56,.8,.36))));
 float edge=S(.68,.79,y);
 float strip=g((x+.71)/.076)*S(-.1,.46,y)*S(-.25,.15,z);
 float side=g((x-.88)/.044)*S(-.54,-.27,y)*S(.3,.5,z);
 float panel=S(.54,.61,y)*S(.76,.69,y)*S(-.9,-.65,x)*S(-.08,-.14,x)*S(.15,.4,z);
 return cold*(.082+.27*edge+.24*g((y+.73)/.26)+side*2.)+vec3(1.,.965,.91)*(2.6*hi+strip+.19*panel)+honey*(.36*g((y+.69)/.17)+1.5*g((x-.6)/.17)*S(.0,.58,y));
}
float surface(vec2 p,float w,float h,float cy,float stick){
 float f=length((p-vec2(0.,cy))/vec2(w,h))-1.;
 if(stick<=0.)return f;
 float neck=.31*stick;
 float film=p.y-stick*(.024+.15*g(p.x/(w*1.42)))*S(w*1.83,w*.86,abs(p.x));
 float k=max(.0001,neck);
 float d=min(f,film)-sq(max(k-abs(f-film),0.))/(4.*k);
 return max(-p.y-.10,max(d,abs(p.x)-(1.+.84*stick)*w));
}
vec3 water(vec3 col,vec2 p){
 float s=sat((hit-t)/1.25);
 float stick=wet();
 float size=1.37*(1.-.32*s);
 float w=1.+stick*.26+.125*sin(dt()*24.)*exp(-6.*dt())+.72*S(.42,1.72,dt());
 float h=1.-stick*.23-.103*sin(dt()*24.)*exp(-6.*dt())-.44*S(.42,1.72,dt());
 float cy=h+(2.45*s-1.11*s*s+1.79*s*s*s)-.38*S(0.,.21,dt())-.07*S(.23,1.05,dt());
 vec2 T=tangent0(),B=vec2(-T.y,T.x);
 vec2 rel=p-project(path(0.,0.)).xy;
 float leng=length(project(path(.0005,0.)).xy-project(path(-.0005,0.)).xy)*1000.;
 float u=dot(rel,T)/leng;
 vec3 cp=project(path(u,0.));
 u+=dot(p-cp.xy,T)/leng;
 cp=project(path(u,0.));
 float surfaceY=(dot(p-cp.xy,B)*(H-.32*clamp(cp.z,-3.*H,H))/R-1.);
 vec2 q=vec2(dot(rel,T)*H/R,mix(dot(rel,B)*H/R-1.,surfaceY,1.-S(.14,.76,s))+.10*stick)/size;
 q.x+=.4*s+.19*s*s-.12*stick;
 float alpha=S(5.77,6.18,t);
 if(alpha==0.||H>.255)return col;
 float eps=H/(R*size*res.y);
 float under=g(q.x/(w*.93))*g(q.y/.29)*g(s/.52);
 col+=honey*alpha*(.14*under+.085*g(length(q-vec2(.45*w,cy-.49*h))/1.54));
 if(abs(q.x)>2.*w+.3||q.y<-.35||q.y>cy+h+.34)return col;
 float d=surface(q,w,h,cy,stick);
 if(q.y<.001 && stick==0.)d=length((q-vec2(0.,cy))/vec2(w,h))-1.;
 float blur=.155*S(.13,.86,s)+eps;
 if(d>blur*2.3)return col;
 vec2 n=(q-vec2(0.,cy))/vec2(w,h);
 float dd=.004;
 vec2 grad=(vec2(surface(q+vec2(dd,0),w,h,cy,stick),surface(q+vec2(0,dd),w,h,cy,stick))-surface(q,w,h,cy,stick))/dd;
 vec2 slope=mix(n,vec2(n.x*.57,.46),stick*(1.-S(.03,.43,q.y)));
 slope=mix(slope,normalize(grad+1e-6)*.84,stick*(1.-S(.0,.23,q.y))*S(.77,1.4,abs(n.x)));
 float nz=sqrt(max(.0001,1.-dot(slope,slope)));
 vec3 normal=normalize(vec3(slope.x*T+slope.y*B,nz));
 vec3 eye=vec3(0.,0.,-1.);
 vec3 r=refract(eye,normal,1./1.41);
 vec3 refl=reflect(eye,normal);
 float fresnel=.033+.92*pow(1.-nz,3.);
 float depth=2.*max(.02,nz)*min(w,h);
 vec2 bent=p+r.xy*(R*size/H)*(depth+2.27);
 vec3 im=textureLod(stage,screen(bent),max(0.,log2(blur/eps*.87))).rgb;
 vec3 trans=im*exp(-vec3(.0,.32,.99)*depth)+honey*(.013+.036*nz);
 float gleam=g((length(n+vec2(.10,.17))-.896)/.064)*S(.08,.7,-n.y);
 vec3 liquid=mix(trans,studio(refl),fresnel)+studio(refl)*.43;
 liquid+=honey*(gleam*1.4+.55*g((d+.073)/.047)+.19*g((d+.19)/.19));
 liquid+=vec3(1.,.94,.81)*g((d+.014)/.016)*.95;
 liquid+=vec3(1.,.88,.65)*g(length((n-vec2(.38,-.67))*vec2(.7,1.4))/.145)*1.24;
 liquid=mix(liquid,honey*.62+vec3(.19),S(.09,.17,blur)*.62);
 liquid=mix(liquid,honey*.68+col*.51,stick*(1.-S(.1,.51,q.y))*.85);
 liquid=mix(liquid,col*.7+honey*.38,stick*(1.-S(-.02,.08,q.y))*.73);
 return mix(col,liquid,alpha*(1.-S(-blur,blur,d))*S(-.07*stick-eps,.015,q.y));
}
void main(){
 vec2 p=pos(),uv=gl_FragCoord.xy/res;
 float sweep=(now-11.25)*(2.34-.85*mobile)+p.x+.24*p.y+.17*sin(p.y*3.+now*1.45);
 if((side==1)!=(sweep>0.))discard;
 vec3 col=textureLod(stage,uv,0.).rgb;
 if(t>5.76&&t<9.5)col=water(col,p);
 float fore=p.x+.25*p.y+.20*sin(p.y*3.-t*.87)+.58+.37*t;
 float stripe=.076*g((sweep+.166)/.041)+.038*g((sweep+.119)/.029);
 float fibers=.026*noise(vec2(78.*sweep,p.y*1.5))+.016*noise(vec2(157.*sweep,p.y*2.));
 vec3 nearHair=vec3(.017,.021,.032)+cold*(fibers+stripe)*(.53+.46*sin(p.y*4.+now));
 col=mix(col,nearHair,1.-S(.111,.31,abs(sweep)));
 col=mix(col,cold*(.039+.087*g((fore+.02)/.029)),(1.-S(.02,.17,abs(fore)))*.86);
 float edge=length((uv-.5)*vec2(1.22,1.45));
 col*=1.-.58*S(.35,.93,edge);
 vec3 bloom=textureLod(stage,uv,4.).rgb;
 col+=.072*max(bloom-.21,vec3(0.));
 col=col/(1.+max(col-.76,vec3(0.))*.85);
 color=vec4(col*weight,weight);
}




