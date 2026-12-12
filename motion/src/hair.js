// Each instance is a swept strand. Coordinates are measured in frame heights.
export const hairVS = `
out vec3 tint; out float side; out float coc;
vec3 seed;
float lock, phase, radius, silk;
vec3 strand(float u,out vec3 n) {
  float x=u; float a=u*6.9+phase+.26*sin(u*5.+lock*7.)+.19*T;
  float c=cos(a),s=sin(a);
  float b=seed.x*6.283+u*(3.7+seed.z)+.38*sin(9.*u+seed.z*6.);
  float frizz=pow(seed.y,18.);
  float r=radius*(sqrt(seed.y)*.95+frizz*.50)*(.86+.13*sin(7.*u+lock)+.08*sin(17.*u+seed.x*6.));
  b+=(.055+.64*frizz)*sin(u*12.+seed.z*33.)+.04*sin(u*29.+seed.y*24.);
  n=vec3(sin(b)*.5,cos(b),sin(b));
  float mainLock=step(lock,.5);
  float R=.205+.04*sin(3.*u+lock*9.);
  vec3 P=vec3(x+.096*c+.018*sin(10.*u+lock), R*s-.19*u, R*c);
  P+=r*vec3(-.47*c*n.y+.37*n.z,n.y,n.z);
  P+=vec3(.11-.055*T,.04-.025*T,-.08);
  if(lock>.5) {
    P.y+=lock<1.5?.34:(lock<2.5?-.34:.04);
    P.z-=lock<2.5?.23:.5;
    P.x+=.11*cos(lock*3.);
  }
  if(silk>.5){
    float tm=t-6.;
    float g=u*4.35+tm*.84+.45*lock;
    float j=seed.x*6.283+u*1.95+lock*.92+tm*.21+.04*sin(u*8.+seed.z*6.);
    n=vec3(0.,cos(j),sin(j));
    float rr=(.143+.026*cos(g*2.))*sqrt(seed.y)*(.95+.22*frizz);
    P=vec3(u-.067*tm,.145*sin(g)+.065-.055*tm+.039*sin(g*1.55+1.3)-.045*u,.115*cos(g)-.075);
    P+=n*rr+vec3(0.,.14*lock,-.175*lock);
    P.y+=.009*sin(g*2.2+seed.z*5.)+frizz*.055*sin(g*2.8+seed.y*263.);
  }
  return P;
}
void main(){
  float id=float(gl_InstanceID);
  seed=hash3(id+89.2);
  lock=floor(id/490.);
  silk=step(4.0,T);
  phase=-.33+2.45*lock;
  radius=.094+.011*lock;
  float u=(floor(float(gl_VertexID)/2.)/320.-.5)*3.15;
  vec3 n,h;
  vec3 P=strand(u,n);
  vec3 V=normalize(strand(u+.001,h)-P);
  float z=P.z;
  float f=1.89/(1.89-z);
  vec2 pos=P.xy*f;
  float scale=(1.+.027*T)*(1.-mobile*.17);
  if(silk>.5)scale=1.-.24*mobile;
  pos*=scale;
  side=float(gl_VertexID%2)*2.-1.;
  vec2 tangent=normalize(V.xy+P.xy*V.z*f/1.89);
  float w=(.00087+.00137*seed.z)*f*scale;
  pos+=vec2(-tangent.y,tangent.x)*side*w;
  gl_Position=vec4(pos*2./vec2(A,1.),-z,1.);
  // longitudinal and secondary specular lobes
  vec3 L=normalize(vec3(-.32+sin(T*.9)*.38,-.81,.58));
  vec3 L2=normalize(vec3(.92,.16,.37));
  vec3 eye=normalize(vec3(-P.xy,1.89-z));
  float g=dot(V,normalize(L+eye))+.065*(seed.x-.5);
  float k=dot(V,normalize(L2+eye))+.09*(seed.y-.5);
  float spec=exp(-g*g*78.)*.8+exp(-g*g*10.)*.32;
  float glint=exp(-k*k*105.)*.84;
  float diffuse=clamp(.46+.45*n.z-.27*n.y,.12,1.);
  float strandValue=(.62+.49*seed.x+.14*seed.y)*diffuse;
  float fall=exp(-max(0.,.113-z)*4.7);
  float arrive=abs(u-.01)*2.15+.585+.25*lock+.29*seed.y+.11*sin(9.*u+lock*3.+n.y);
  float wave=smoothstep(-.28,.27,T-arrive);
  float flash=.80*exp(-23.*pow(abs(T-arrive),2.));
  vec3 blue=vec3(.37,.65,1.);
  vec3 cold=vec3(.026,.025,.024)+blue*(.068+.75*spec+.39*glint)+vec3(.2,.16,.14)*glint;
  vec3 white=vec3(.76,.735,.70)+spec*vec3(.84,.94,1.14)+glint*vec3(.97,.86,.76);
  vec3 pigment=mix(cold,white,wave)+flash*vec3(.49,.75,1.15);
  if(silk>.5){
    float lit=sin(5.1*u+1.42*(t-6.)+.36*lock+.5*n.y);
    float caustic=exp(-23.*lit*lit);
    pigment=vec3(.70,.645,.565)+vec3(1.,.91,.73)*(spec*.85+glint*.64)+vec3(1.15,.68,.20)*(.18+caustic);
    pigment+=vec3(.42,.55,.72)*smoothstep(.1,.95,lit);
    fall=exp(-max(0.,.08-z)*3.65);
  }
  tint=pigment*strandValue*(.23+.84*fall)*(.73+.27*smoothstep(-.7,.14,z));
  coc=clamp(abs(z-(silk>.5?.09:.135-.036*T))*2.8-.09,0.,1.);
}
`
export const hairFS=`
in float side; in vec3 tint; in float coc;
out vec4 frag;
void main(){
  float edge=sqrt(max(.0,1.-side*side));
  vec3 value=tint*(.38+.64*edge+.20*exp(-25.*(side+.45)*(side+.45)));
  frag=vec4(value/(1.+.30*value),coc);
}`
