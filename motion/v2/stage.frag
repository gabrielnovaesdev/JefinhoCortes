uniform sampler2D back,bundle,tips;
out vec4 color;
vec3 composite(vec3 a,sampler2D tex,vec2 uv,float px){
 vec4 b=textureLod(tex,uv,max(0.,log2(max(px,1.))));
 return a*(1.-b.a)+b.rgb;
}
void main(){
 vec2 p=pos(),uv=gl_FragCoord.xy/res;
 float mc=closeup();
 float air=.045+.15*g(length((p-vec2(.35,.26))*vec2(1.17,2.)));
 vec3 col=vec3(.019,.023,.036)+cold*air*(.64+.36*mc);
 col=composite(col,back,uv,res.y*.012);
 col*=.86;
 col=composite(col,bundle,uv,res.y*(.00065+mc*.046));
 col=mix(col,vec3(.021,.034,.058)+cold*.053*air,mc*.69);
 col=mix(col,composite(col,tips,uv,1.),S(.0,.72,mc));
 color=vec4(col,1.);
}




