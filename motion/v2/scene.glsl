#version 430
uniform vec2 res, shift, jitter;
uniform float t, H, yaw, roll, mobile;
uniform int layer;
const float R=.00225, hit=7.125, pi=3.14159265;
#define S smoothstep
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float g(float x){return exp(-x*x);}
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float hash(float v){uint x=floatBitsToUint(v);x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return float(x)*2.3283064e-10;}
float noise(vec2 x){
 vec2 a=floor(x),f=fract(x);f=f*f*(3.-2.*f);float j=a.x+a.y*311.;
 return mix(mix(hash(j),hash(j+1.),f.x),mix(hash(j+311.),hash(j+312.),f.x),f.y);
}
float dt(){return max(0.,t-hit);}
float kick(){return .34*sin(19.*dt())*exp(-6.*dt())+.125*S(0.,.13,dt());}
float wet(){return S(hit,hit+.49,t);}
float closeup(){return 1.-S(.03,.25,H);}
vec3 axis(float u){
 float a=u+.085*sin(2.*u+t*1.4);
 return vec3(.165*u+.437*sin(a),.315*cos(u)+.102*u+.042*sin(1.8*u-t*1.38),-.33*sin(u-.38));
}
vec3 path(float u,float id){
 float seed=id+55.;
 float d=hash(seed), k=hash(seed+880.),m=hash(seed+317.);
 float loose=S(.90,1.,m),b=sqrt(d),phi=k*6.283+u*(1.12+m*.18)+.29*sin(u*2.+t*.72);
 vec3 p=axis(u);
 float wiggle=sin(u*3.7+t+39.*m)+.43*sin(u*7.3-23.*k+t*.73)+.12*sin(17.*u+55.*d);
 vec2 of=vec2(.131,.129)*b*vec2(sin(phi),cos(phi));
 of.x+=wiggle*(.004+loose*.052)+.001*sin(u*41.+k*184.);
 of.y+=.015*wiggle+.04*loose;
 if(id<6.){
  of=vec2(.145+.016*sin(u*1.9+.51*t)-id*R*2.48+.00078*sin(u*6.+.7*t)*id, .039+.087*sin(u+.3*t)-.0013*id);
  of.x-=R*kick()*g(u/.055)*exp(-id*.34);
 }
 vec2 tangent=normalize(vec2(.165+.437*cos(u),.102-.315*sin(u)));
 p.xy+=of.x*vec2(-tangent.y,tangent.x);
 p.z+=of.y;
 if(layer==1){
  p.xy=rot(-.49)*p.xy+vec2(-.48,.12);
  p.z-=.7;
 }else if(layer==2){
  p.xy=rot(.48)*p.xy+vec2(.52,.185);
  p.z-=.86;
 }else if(layer==3){
  p.xy=rot(-.28)*p.xy+vec2(.16,-.46);
  p.z-=.95;
 }
 return p;
}
vec3 reference(){
 vec3 p=axis(0.);
 p.xy+=(.145+.016*sin(.51*t))*normalize(vec2(-.102,.602));
 p.z+=.039+.087*sin(.3*t);return p;
}
vec3 project(vec3 p){
 p-=reference();
 p.xz=rot(yaw)*p.xz;
 p.xy=rot(roll)*p.xy;
 float scale=H-.32*clamp(p.z,-H*3.,H);
 return vec3(p.xy/scale+shift,p.z);
}
vec2 screen(vec2 p){return .5+p*res.y/res;}
vec2 pos(){return (gl_FragCoord.xy-.5*res-jitter)/res.y;}
vec2 tangent0(){return normalize(project(path(.0005,0.)).xy-project(path(-.0005,0.)).xy);}
const vec3 cold=vec3(.48,.708,1.),platinum=vec3(.96,.936,.88),honey=vec3(1.,.545,.19);


