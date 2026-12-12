out vec2 uv;
flat out vec4 data;
void main(){
 float i=float(gl_InstanceID),a=hash(100.+i),b=hash(800.+i),c=hash(540.+i);
 float flurry=S(.96,1.87,t)*(1.-S(3.55,4.34,t));
 float d=t*(.12+c*.25);
 vec2 p=vec2((a-.5)*2.35+.09*sin(2.*d+b*20.)-d*.12,1.26+b*1.55-d*2.35);
 float r=.003+.015*pow(c,3.);
 float alpha=flurry*(.4+a*.55);
 float angle=12.*a+t*(b-.5)*4.;
 float mode=0.;
 if(i<5.){
  float u=-.36+.166*i+.092*(a-.5);
  float land=2.012+.222*i+.13*(b-.5);
  float left=max(0.,land-t);
  p=project(path(u,0.)).xy;
  r=(.0056+a*.009)/H;
  p+=vec2(.128*left*sin(i+t),.38*left+.15*left*left+r*.68);
  angle=4.3*b+left*(.45+1.4*a);
  alpha=S(1.06,1.51,t)*(1.-S(.12,.69,t-land));
  mode=1.+g((t-land)/.085);
 }else if(i>40.){
  float z=hash(i+690.);
  p=vec2((a-.5)*2.53+.15*cos(1.3*t+24.*b),b*1.8-.83+.11*sin(t*1.15+c*17.))*(1.+.13*(1.-H))+.26*shift;
  r=.002+pow(z,5.)*.036;
  alpha=(.24+.44*g(sin(t*2.+i)*3.))*(.13+.56*flurry+.32*(1.-closeup()))*(1.-z*.79);
  mode=-1.;
 }else if(c>.73){mode=-1.; r*=2.3;alpha*=.46;}
 if(i==160.){
  float u=-.28+.21*sin(2.*t);
  p=project(path(u,0.)).xy;
  alpha=(.27+.70*g((t-.45)/.44))*(1.-S(.82,1.62,t))+.72*g((t-9.97)/.45);
  r=.034;mode=3.;angle=.33;
 }
 uv=(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*2.8;
 data=vec4(mode,angle,alpha,r);
 gl_Position=vec4(2.*((p+uv*r)*res.y+jitter)/res,0.,1.);
}

