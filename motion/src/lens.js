export const snowVS=`
out vec2 q;out vec3 tint;out float sharp;out float spin;
void main(){
  int i=gl_VertexID;
  q=vec2(i%2,i/2)*2.-1.;
  float n=float(gl_InstanceID);
  vec3 h=hash3(n+2.),g=hash3(n+939.);
  float storm=smoothstep(10.65,11.39,t)*(1.-smoothstep(11.39,11.97,t));
  float cycle=t/12.;
  float depth=h.z;
  float y=fract(g.y+cycle*(1.+floor(2.7*depth))+.045*sin(cycle*6.283185+h.x*6.))-.5;
  float x=h.x-.50+.071*sin(6.283185*cycle+g.z*6.28)+.12*y;
  x+=storm*.107*sin(g.y*5.+t*4.3);
  vec2 p=vec2(x*(A+.52),y*1.59);
  float r=.00089+.0024*g.z*g.z;
  sharp=exp(-pow(abs(depth-.578)*6.,2.));
  r+=pow(depth,10.)*(.006+.044*h.y*h.y)+pow(1.-depth,6.)*.009;
  float warm=smoothstep(4.8,5.9,t)*(1.-smoothstep(7.8,8.1,t));
  float alpha=.20+.37*g.x+.43*sharp;
  if(n>810.){
    alpha*=storm;
    r*=1.7+2.2*storm;
  }
  if(n<67.){
    sharp=1.;
    r=.004+.007*h.y;
    alpha=.86;
  }
  if(n<18.){
    r=.02+.09*h.y; sharp=0.;alpha=.25;
    p.y*=.73;
  }
  alpha*=.70+.52*pow(.5+.5*cos(25.132741*cycle+g.y*34.),3.);
  alpha*=1.-.81*smoothstep(2.9,3.3,t)*(1.-smoothstep(7.54,8.37,t));
  alpha*=1.-.64*smoothstep(8.02,8.28,t)*(1.-smoothstep(10.78,11.25,t))*exp(-dot(p,p)*10.);
  if(n>=67.&&n<141.){
    // Powder follows the moving crest once the first crystal has touched it.
    float hero=step(n,67.1);
    vec2 aim=vec2(.159-.05*T,-.223+.014*T);
    float dx=(h.x-.5)*.34*(1.-hero);
    float dy=.59*dx+2.96*dx*dx+.013*(h.z-.5);
    float land=.615+abs(dx)*2.7+g.y*.44*(1.-hero);
    p=(aim+vec2(dx,dy))*(1.-mobile*.17);
    float delta=min(.0,T-land);
    p+=vec2(.071*delta+.024*sin(delta*7.),delta*(.385+.16*g.y));
    alpha=(.75+.75*hero)*(1.-smoothstep(.0,.43,T-land))*smoothstep(-.48,.12,T);
    r=mix(.0017+.0035*g.x,.021,hero);
    sharp=1.;
  }
  tint=mix(vec3(.72,.86,1.),vec3(1.,.74,.31),warm)*alpha;
  spin=g.z*6.28+6.283185*cycle*(1.+floor(h.x*3.));
  gl_Position=vec4((p+q*r)*2./vec2(A,1.),0.,1.);
}`
export const snowFS=`
in vec2 q;in vec3 tint;in float sharp;in float spin;
out vec4 frag;
void main(){
  float r=length(q);
  if(r>1.)discard;
  float v=atan(q.y,q.x)+spin;
  float a=abs(fract(v*.95492966+.5)-.5);
  float arms=exp(-a*13.)*(1.-smoothstep(.49,1.,r));
  arms+=.58*exp(-abs(r-.53-.39*a)*18.)*(1.-smoothstep(.05,.27,a));
  float core=exp(-r*r*5.)+.72*arms;
  float blur=.16*exp(-r*r*1.2)+.052*exp(-abs(r-.76)*13.);
  frag=vec4(tint*mix(blur,core,sharp)*(1.-smoothstep(.78,1.,r)),1.);
}`
export const grade=`
uniform sampler2D frame;
in vec2 uv;out vec4 frag;
void main(){
 vec2 p=(uv-.5)*vec2(A,1.);
 vec3 c=textureLod(frame,uv,0.).rgb;
 vec3 medium=textureLod(frame,uv,3.6).rgb;
 vec3 wide=textureLod(frame,uv,5.4).rgb;
 float lit=smoothstep(.18,.84,dot(wide,vec3(.28,.57,.15)));
 c+=medium*.063+wide*(.056+.085*lit)*vec3(1.16,.97,.91);
 c=mix(c,medium,.047);
 float vign=1.-.49*smoothstep(.23,.75,length((uv-.5)*vec2(1.,1.12)));
 float left=(1.-smoothstep(.20,.45,uv.x))*smoothstep(.56,.89,uv.y);
 float right=smoothstep(.62,.92,uv.x)*(1.-smoothstep(.14,.46,uv.y));
 float bottom=smoothstep(.595,.935,uv.y);
 float safe=mix(max(left,right),bottom,mobile);
 c*=vign*(1.-.84*safe);
 c=vec3(.022,.021,.022)+c*.99;
 c=mix(c,1.-.16*exp(-(c-.84)*6.25),step(.84,c));
 float grain=hash(gl_FragCoord.xy+mod(floor(t*24.+.5),288.)*19.)-.5;
 c+=grain*(.009+.009*c.g);
 frag=vec4(c,1.);
}`
