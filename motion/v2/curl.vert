uniform int steps,first;
out vec4 strand;
out vec3 dir;
flat out float id;
void main(){
 id=float(gl_InstanceID+first);
 float x=float(gl_VertexID/2)/float(steps)*2.-1.;
 float u=layer==0?x*(.065+8.*x*x):x*9.;
 float side=float(gl_VertexID%2)*2.-1.;
 vec3 p=project(path(u,id)),dp=project(path(u+.0004,id))-project(path(u-.0004,id));
 vec2 normal=normalize(vec2(-dp.y,dp.x));
 float radius=id==0.?R:R*(.53+.52*hash(id+744.));
 float rp=radius/(H-.32*clamp(p.z,-3.*H,H))*res.y;
 float width=max( .57,rp+.26);
 strand=vec4(u,side,width/rp,p.z);
 dir=normalize(vec3(dp.xy,dp.z/H));
 gl_Position=vec4(2.*(p.xy*res.y+normal*side*width+jitter)/res, -p.z*.34,1.);
}
