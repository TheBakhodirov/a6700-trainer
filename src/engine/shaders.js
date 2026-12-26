/* The programs that run on the graphics chip. */

export const VERTEX_SHADER = `#version 300 es
in vec2 p;out vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}`;
const SHADER_HEAD = `#version 300 es
precision highp float;precision highp sampler2D;in vec2 v;out vec4 o;
const float LK=${Math.log2(1 + 60 * 32).toFixed(6)};vec3 dec(vec3 e){return (exp2(e*LK)-1.)/60.;}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}`;
export const LAYER_SHADER =
  SHADER_HEAD +
  `
uniform sampler2D C,C2,C3,C4,C5,TR;uniform vec3 W,W4,W5,KT;uniform vec4 K;uniform vec2 V;uniform int n,wn;uniform float A,TG,O;
/* Two wheels that turn: wc their middles, wm the way from there to the tyre, forward and up, in the whole picture. wt: how far they have turned, and how far they turn during the photo. */
uniform vec2 wc0,wc1,wt;uniform vec4 wm0,wm1;
vec2 roll(vec2 p,vec2 c,vec4 m,float a){mat2 M=mat2(m.xy,m.zw);vec2 d=inverse(M)*(p-c);return dot(d,d)<1.08?c+M*(mat2(cos(a),sin(a),-sin(a),cos(a))*d):p;}
vec4 wheels(vec2 u,float t){vec2 q=K.xy+(u-.5)/K.z,p=KT.xy+(q-.5)/KT.z;float a=wt.x+wt.y*t;q=.5+(roll(roll(p,wc0,wm0,a),wc1,wm1,a)-KT.xy)*KT.z;
  if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return vec4(0);vec4 r=textureGrad(C,q,dFdx(v)/K.z,dFdy(v)/K.z);return vec4(dec(r.rgb)*r.a,r.a);}
/* The sky turns around the pole: sk is its direction (right, up, ahead) and the angle during the photo, fr how wide and how high the whole picture is at a distance of 1. */
uniform vec4 sk;uniform vec2 fr;
vec2 sky(vec2 q,float t){vec2 p=KT.xy+(q-.5)/KT.z;vec3 d=vec3((p-.5)*fr,1.);float a=sk.w*t;d=d*cos(a)+cross(sk.xyz,d)*sin(a)+sk.xyz*dot(sk.xyz,d)*(1.-cos(a));
  return .5+(.5+d.xy/d.z/fr-KT.xy)*KT.z;}
vec4 s(vec2 u,float m){vec2 q=K.xy+(u-.5)/K.z;if(sk.w>0.)q=sky(q,m);vec4 t=texture(C,A>.5?q:vec2(1.)-abs(vec2(1.)-abs(q)));   // sampled before the edge test: next to a branch the chip would guess a much too coarse mip level
  if(A>.5&&(q.x<0.||q.x>1.||q.y<0.||q.y>1.))return vec4(0);
  q=A>.5?q:vec2(1.)-abs(vec2(1.)-abs(q));vec3 c=dec(t.rgb);
  if(W.x<.999||W.y>0.||W.z>0.)c=c*W.x+dec(texture(C2,q).rgb)*W.y+dec(texture(C3,q).rgb)*W.z;
  if(W4.g>0.)c+=dec(texture(C4,q).rgb)*W4;if(W5.g>0.)c+=dec(texture(C5,q).rgb)*W5;   // the second lamp and the backdrop of a product studio, each in its own colour
  if(TG>0.)c+=pow(texture(TR,KT.xy+(q-.5)/KT.z).rgb,vec3(2.2))*TG;float a=A>.5?t.a:1.;return vec4(c*a,a)*O;}
void main(){if(n<2){o=wn>0?wheels(v,0.):s(v,0.);return;}vec4 r=vec4(0);float j=h21(gl_FragCoord.xy);for(int i=0;i<n;i++){float t=(float(i)+j)/float(n)-.5;r+=wn>0?wheels(v-V*t,t):s(v-V*t,t);}o=r/float(n);}`;
export const DEPTH_SHADER =
  SHADER_HEAD +
  `
uniform sampler2D C,D;uniform vec4 K;uniform vec2 R;uniform float qf,ck,rm;uniform vec4 B;uniform int n;
float coc(vec2 u){vec2 q=K.xy+(u-.5)/K.z;return min(abs(texture(D,clamp(q,0.,1.)).r-qf)*ck,rm);}
/* How far a point of the aperture is from its middle, 1 at the edge. Wide open the hole is round, and near the corners of the photo the barrel cuts it to a lens shape (B.w).
   Closed down, the blades make it a polygon with rounded sides (B.y). */
float hole(vec2 d,float c,vec2 u){float r=length(d);if(c<2.)return r;float R=1.;if(B.y>0.){float s=6.28318/B.x,a=mod(atan(d.y,d.x)+.35,s)-s*.5;R=mix(1.,cos(s*.5)/cos(a),B.y);}
  if(B.w>0.){vec2 e=(u-.5)*vec2(1.,.667)*B.w;return max(r/R,length(d-e*c)/B.z);}return r/R;}
void main(){if(rm<.6){o=textureLod(C,vec2(v.x,1.-v.y),0.);return;}
  float N=float(n),sp=rm*sqrt(3.1416/N),lod=max(0.,log2(sp*.9)),rot=h21(gl_FragCoord.xy)*6.283;vec4 a=vec4(0);float w=0.;
  for(int i=0;i<n;i++){float f=float(i),r=rm*sqrt(f/N),t=f*2.39996+rot*.35;vec2 d=vec2(cos(t),sin(t))*r,u=v+d/R;
    float c=max(coc(u),.55),k=smoothstep(c+1.,c-.2,hole(d,c,u))/(c*c);float l=min(lod,log2(max(c*.7,1.)));vec4 s=textureLod(C,vec2(u.x,1.-u.y),l);a+=s*k;w+=k;}
  o=a/w;}`;
export const FINISH_SHADER =
  SHADER_HEAD +
  `
uniform sampler2D C;uniform vec2 R,SH;uniform float G,NS,soft,seed,vig;uniform vec3 wb;uniform int zb,pk,n,wt;
vec3 g(vec2 u){return texture(C,vec2(u.x,1.-u.y)).rgb;}
vec3 tone(vec3 x){x=max(x,0.)*1.25;return clamp(x*(1.+x/7.)/(1.+x),0.,1.);}
float gs(vec2 p){float a=h21(p+seed),b=h21(p*1.31+seed+17.);return sqrt(-2.*log(max(a,1e-5)))*cos(6.2831*b);}
vec3 pic(vec2 u){vec3 c=vec3(0);if(n>1){for(int i=0;i<n;i++){float t=float(i)/float(n-1)-.5;vec2 q=SH*vec2(t+.22*sin(t*9.+seed),t*.62+.3*cos(t*6.3+seed*2.)-.3*cos(seed*2.));c+=g(u+q);}c/=float(n);}else c=g(u);
  if(soft>.05){vec2 e=soft/R;c=c*.36+(g(u+vec2(e.x,0))+g(u-vec2(e.x,0))+g(u+vec2(0,e.y))+g(u-vec2(0,e.y)))*.16;}return c;}
void main(){vec3 c=pic(v);vec2 d=v-.5;c*=1.-vig*dot(d,d)*1.6;c*=G*wb;
  if(NS>0.){vec2 p=floor(v*R);vec3 e=vec3(gs(p),gs(p+91.),gs(p+203.));float m=gs(p+31.);vec2 q=floor(v*R/3.);vec3 b=vec3(gs(q+7.),gs(q+57.),gs(q+77.));
    c+=(e*.55+m*.75+b*.35)*sqrt(max(c,0.)*NS+NS*NS*9.);}
  vec3 t=pow(tone(c),vec3(1./2.2));float lu=dot(t,vec3(.2126,.7152,.0722));
  if(pk==1){vec2 e=1.2/R;vec3 L=vec3(.21,.72,.07);float a=dot(pow(tone(g(v)*G),vec3(.45)),L),bx=dot(pow(tone(g(v+vec2(e.x,0))*G),vec3(.45)),L),by=dot(pow(tone(g(v+vec2(0,e.y))*G),vec3(.45)),L);
    if(abs(a-bx)+abs(a-by)>.085)t=mix(t,vec3(1.,.1,.08),.9);}
  if(zb==1&&max(t.r,max(t.g,t.b))>.985&&lu>.93){float k=mod(gl_FragCoord.x+gl_FragCoord.y,12.);if(k<5.)t=vec3(.12);}
  /* A photo that will be joined with others carries in its alpha how well each place is exposed: most in the middle of the scale, almost nothing at black and white. */
  float a=1.;if(wt==1){vec3 e=(t-.5)/.22;a=.004+.996*exp(-.5*dot(e,e));}
  o=vec4(t,a);}`;
/* Joins the photos of a bracket by exposure fusion (Mertens, Kautz and Van Reeth, 2007): every place comes from the photos that show it best.
   It is done separately for fine and coarse structure, so that no edge shows where one photo gives way to another. The mip levels of the photos are these sizes. */
export const JOIN_SHADER =
  SHADER_HEAD +
  `
uniform sampler2D P0,P1,P2,P3,P4;uniform vec2 R;uniform int n,levels;
vec4 at(sampler2D P,vec2 u,float l){if(l<.5)return textureLod(P,u,0.);vec2 e=.5*exp2(l)/R;
  return .25*(textureLod(P,u+e,l)+textureLod(P,u-e,l)+textureLod(P,u+vec2(e.x,-e.y),l)+textureLod(P,u+vec2(-e.x,e.y),l));}
vec4 photo(int i,vec2 u,float l){return i==0?at(P0,u,l):i==1?at(P1,u,l):i==2?at(P2,u,l):i==3?at(P3,u,l):at(P4,u,l);}
void main(){vec2 u=vec2(v.x,1.-v.y);vec3 c=vec3(0);vec4 now[5];for(int i=0;i<n;i++)now[i]=photo(i,u,0.);
  for(int l=0;l<=levels;l++){vec3 s=vec3(0);float w=0.;
    for(int i=0;i<n;i++){vec4 a=now[i],b=vec4(0);if(l<levels){b=photo(i,u,float(l+1));now[i]=b;}s+=a.a*(a.rgb-b.rgb);w+=a.a;}
    c+=s/max(w,1e-4);}
  o=vec4(clamp(c,0.,1.),1);}`;
/* Star rays around a lamp: each edge of the closed-down aperture spreads light at a right angle to itself, falling with distance squared. */
export const RAYS_SHADER =
  SHADER_HEAD +
  `
uniform vec3 L;uniform float R,k,wd,r0,ry;
void main(){vec2 d=(v-.5)*2.*R;float r=length(d),st=6.28318/ry,e=(fract(atan(d.y,d.x)/st+.31)-.5)*st,p=r*abs(sin(e));
  o=vec4(L*k/(r*r+r0*r0)*exp(-p*p/(wd*wd))*smoothstep(R,R*.5,r),0.);}`;
