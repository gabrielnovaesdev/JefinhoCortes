in vec2 uv;
flat in vec4 data;
out vec4 color;
void main(){
 float r=length(uv),m=data.x,a=data.y,alpha=data.z;
 if(alpha<.001||r>2.78)discard;
 vec3 col=vec3(.8,.91,1.);
 float b=0.,mask=0.;
 if(m<0.){
  b=g(r*1.24)+.34*g((r-.75)*6.);
 }else if(m>2.5){
  vec2 p=rot(a)*uv;
  b=2.3*g(r*6.)+.88*g(r*1.37)+.18*g(r*.7)+.66*g(p.y*33.)*g(p.x*.93)+.32*g(p.x*22.)*g(p.y*1.2);
  col=mix(cold,vec3(1.),g(r*3.));
 }else{
  vec2 p=rot(a)*vec2(uv.x,uv.y*(1.21+.21*sin(a)));
  float angle=atan(p.y,p.x);
  float k=mod(angle+pi/6.,pi/3.)-pi/6.;
  vec2 q=length(p)*vec2(cos(k),abs(sin(k)));
  float d=max(q.y-.068,q.x-1.);
  d=min(d,max(abs(q.y-.78*(q.x-.48))-.061,q.x-.795));
  d=min(d,max(abs(q.y-.78*(q.x-.27))-.041,q.x-.46));
  d=min(d,max(q.x-.29,q.y-.16));
  mask=1.-S(-.024,.026+.48/(data.w*res.y),d);
  b=(.69+.3*cos(3.*angle+a)+.27*g(d*32.))*mask+.24*g(r*1.4)+max(0.,m-1.)*1.33*g(r*.8);
 }
 color=vec4(col*b*alpha,mask*.72*alpha);
}
