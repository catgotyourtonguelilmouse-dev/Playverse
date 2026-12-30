/* Playverse WebGL micro-engine v12.9 — low-power WebGL 1 renderer. */
(function (global) {
  'use strict';
  const V = '12.9.0';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const vec3 = (x=0,y=0,z=0) => [x,y,z];
  function mat4() { return new Float32Array(16); }
  function identity(o) { o.fill(0); o[0]=o[5]=o[10]=o[15]=1; return o; }
  function multiply(a,b) {
    const o=mat4();
    for(let c=0;c<4;c++) for(let r=0;r<4;r++) o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];
    return o;
  }
  function perspective(fov, aspect, near, far) {
    const f=1/Math.tan(fov*Math.PI/360), nf=1/(near-far), o=mat4();
    o[0]=f/aspect; o[5]=f; o[10]=(far+near)*nf; o[11]=-1; o[14]=2*far*near*nf; return o;
  }
  function lookAt(eye, target, up=[0,1,0]) {
    let zx=eye[0]-target[0], zy=eye[1]-target[1], zz=eye[2]-target[2];
    let n=Math.hypot(zx,zy,zz)||1; zx/=n;zy/=n;zz/=n;
    let xx=up[1]*zz-up[2]*zy, xy=up[2]*zx-up[0]*zz, xz=up[0]*zy-up[1]*zx;
    n=Math.hypot(xx,xy,xz)||1;xx/=n;xy/=n;xz/=n;
    const yx=zy*xz-zz*xy, yy=zz*xx-zx*xz, yz=zx*xy-zy*xx;
    const o=identity(mat4());
    o[0]=xx;o[1]=yx;o[2]=zx;o[4]=xy;o[5]=yy;o[6]=zy;o[8]=xz;o[9]=yz;o[10]=zz;
    o[12]=-(xx*eye[0]+xy*eye[1]+xz*eye[2]);
    o[13]=-(yx*eye[0]+yy*eye[1]+yz*eye[2]);
    o[14]=-(zx*eye[0]+zy*eye[1]+zz*eye[2]); return o;
  }
  function compose(pos, scale, rot) {
    const [x,y,z]=pos,[sx,sy,sz]=scale,[rx,ry,rz]=rot;
    const cx=Math.cos(rx),sxr=Math.sin(rx),cy=Math.cos(ry),syr=Math.sin(ry),cz=Math.cos(rz),szr=Math.sin(rz);
    // T * Rz * Ry * Rx * S
    const m=mat4();
    m[0]=(cz*cy)*sx; m[1]=(szr*cy)*sx; m[2]=(-syr)*sx;
    m[4]=(cz*syr*sxr-szr*cx)*sy; m[5]=(szr*syr*sxr+cz*cx)*sy; m[6]=(cy*sxr)*sy;
    m[8]=(cz*syr*cx+szr*sxr)*sz; m[9]=(szr*syr*cx-cz*sxr)*sz; m[10]=(cy*cx)*sz;
    m[12]=x;m[13]=y;m[14]=z;m[15]=1; return m;
  }
  function hexColor(value) {
    if(Array.isArray(value)) return value;
    let s=String(value||'#ffffff').replace('#',''); if(s.length===3)s=s.split('').map(c=>c+c).join('');
    const n=parseInt(s,16)||0xffffff; return [((n>>16)&255)/255,((n>>8)&255)/255,(n&255)/255];
  }
  function pushFace(p,n,a,b,c) { const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx, l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;for(const q of [a,b,c]){p.push(...q);n.push(nx,ny,nz)} }
  function meshCube(){const p=[],n=[],faces=[
    [[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5],[0,0,1]],
    [[.5,-.5,-.5],[-.5,-.5,-.5],[-.5,.5,-.5],[.5,.5,-.5],[0,0,-1]],
    [[-.5,-.5,-.5],[-.5,-.5,.5],[-.5,.5,.5],[-.5,.5,-.5],[-1,0,0]],
    [[.5,-.5,.5],[.5,-.5,-.5],[.5,.5,-.5],[.5,.5,.5],[1,0,0]],
    [[-.5,.5,.5],[.5,.5,.5],[.5,.5,-.5],[-.5,.5,-.5],[0,1,0]],
    [[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5],[0,-1,0]]
  ];for(const f of faces){const [a,b,c,d,normal]=f;for(const q of [a,b,c,a,c,d]){p.push(...q);n.push(...normal)}}return {p,n};}
  function meshSphere(segments=16,rings=12){const p=[],n=[];for(let y=0;y<rings;y++){const v0=y/rings,v1=(y+1)/rings,phi0=v0*Math.PI,phi1=v1*Math.PI;for(let x=0;x<segments;x++){const u0=x/segments,u1=(x+1)/segments,t0=u0*Math.PI*2,t1=u1*Math.PI*2;const q=(phi,t)=>[Math.sin(phi)*Math.cos(t),Math.cos(phi),Math.sin(phi)*Math.sin(t)];const a=q(phi0,t0),b=q(phi1,t0),c=q(phi1,t1),d=q(phi0,t1);for(const v of [a,b,c,a,c,d]){p.push(...v);n.push(...v)}}}return {p,n};}
  function meshCylinder(segments=16, cone=false){const p=[],n=[];for(let i=0;i<segments;i++){const a=i/segments*Math.PI*2,b=(i+1)/segments*Math.PI*2,lo=[Math.cos(a)*.5,-.5,Math.sin(a)*.5],hi=[Math.cos(a)*.5,.5,Math.sin(a)*.5],lo2=[Math.cos(b)*.5,-.5,Math.sin(b)*.5],hi2=[Math.cos(b)*.5,.5,Math.sin(b)*.5];if(cone){const tip=[0,.5,0];pushFace(p,n,lo,tip,lo2)}else{pushFace(p,n,lo,hi,hi2);pushFace(p,n,lo,hi2,lo2)}pushFace(p,n,[0,.5,0],hi2,hi);pushFace(p,n,[0,-.5,0],lo,lo2)}return {p,n};}
  function meshOcta(){const p=[],n=[],v=[[0,.5,0],[.5,0,0],[0,0,.5],[-.5,0,0],[0,0,-.5],[0,-.5,0]],fs=[[0,1,2],[0,2,3],[0,3,4],[0,4,1],[5,2,1],[5,3,2],[5,4,3],[5,1,4]];for(const f of fs)pushFace(p,n,v[f[0]],v[f[2]],v[f[1]]);return {p,n};}
  function meshTorus(radial=8,tubular=16){const p=[],n=[];for(let i=0;i<radial;i++)for(let j=0;j<tubular;j++){const u=i/radial*Math.PI*2,v=j/tubular*Math.PI*2,u2=(i+1)/radial*Math.PI*2,v2=(j+1)/tubular*Math.PI*2;const q=(a,b)=>[(.36+.12*Math.cos(b))*Math.cos(a),.12*Math.sin(b),(.36+.12*Math.cos(b))*Math.sin(a)];const a=q(u,v),b=q(u2,v),c=q(u2,v2),d=q(u,v2);for(const x of [a,b,c,a,c,d]){p.push(...x);let l=Math.hypot(x[0]-Math.cos(Math.atan2(x[2],x[0]))*.36,x[1],x[2]-Math.sin(Math.atan2(x[2],x[0]))*.36)||1;n.push((x[0]-Math.cos(Math.atan2(x[2],x[0]))*.36)/l,x[1]/l,(x[2]-Math.sin(Math.atan2(x[2],x[0]))*.36)/l)}}return {p,n};}
  function meshHex(){const p=[],n=[],v=[];for(let i=0;i<6;i++){const a=i*Math.PI/3;v.push([Math.cos(a)*.58,0,Math.sin(a)*.58])}for(let i=0;i<6;i++){const a=v[i],b=v[(i+1)%6],at=[a[0],.08,a[2]],bt=[b[0],.08,b[2]],ab=[a[0],-.08,a[2]],bb=[b[0],-.08,b[2]];pushFace(p,n,[0,.08,0],bt,at);pushFace(p,n,ab,bt,bb);pushFace(p,n,ab,at,bt)}return {p,n};}
  const VERT=`attribute vec3 aPosition;attribute vec3 aNormal;uniform mat4 uModel;uniform mat4 uViewProj;varying vec3 vNormal;varying vec3 vWorld;varying vec3 vLocal;void main(){vec4 w=uModel*vec4(aPosition,1.0);vWorld=w.xyz;vLocal=aPosition;vNormal=normalize(mat3(uModel)*aNormal);gl_Position=uViewProj*w;}`;
  // A compact, procedural material shader: broad directional light, restrained specular,
  // tiny surface breakup and distance haze. It keeps the original low-power WebGL path.
  const FRAG=`precision mediump float;uniform vec3 uColor;uniform vec3 uCamera;uniform float uGlow;uniform vec3 uFog;uniform float uFogNear;uniform float uFogFar;varying vec3 vNormal;varying vec3 vWorld;varying vec3 vLocal;float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}void main(){vec3 N=normalize(vNormal);vec3 L=normalize(vec3(-0.48,0.82,0.31));vec3 V=normalize(uCamera-vWorld);vec3 H=normalize(L+V);float ndl=max(dot(N,L),0.0);float wrap=max((dot(N,L)+0.22)/1.22,0.0);float rough=0.48+hash(floor(vWorld*5.0))*.18;float spec=pow(max(dot(N,H),0.0),mix(48.0,10.0,rough))*(1.0-rough)*0.34;float fresnel=pow(1.0-max(dot(N,V),0.0),3.0);float grain=(hash(floor(vWorld*19.0))-.5)*0.035;vec3 albedo=uColor*(0.985+grain);vec3 lit=albedo*(0.20+0.78*wrap)+vec3(1.0)*spec+albedo*fresnel*0.07;vec3 col=lit+uColor*uGlow;float d=length(uCamera-vWorld);float fog=clamp((d-uFogNear)/(max(0.01,uFogFar-uFogNear)),0.0,1.0);col=mix(col,uFog,fog*0.76);gl_FragColor=vec4(col,1.0);}`;
  class WebGLRenderer {
    constructor(canvas, opts={}) { this.canvas=canvas;this.opts=opts;this.gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:true,powerPreference:'low-power',failIfMajorPerformanceCaveat:false,preserveDrawingBuffer:false})||canvas.getContext('experimental-webgl',{alpha:false,antialias:false,depth:true,powerPreference:'low-power',failIfMajorPerformanceCaveat:false,preserveDrawingBuffer:false});if(!this.gl)throw new Error('WebGL is unavailable in this browser. Try a current Chrome or Firefox build.');this.program=this._program(VERT,FRAG);this.loc={};const gl=this.gl;for(const n of ['aPosition','aNormal'])this.loc[n]=gl.getAttribLocation(this.program,n);for(const n of ['uModel','uViewProj','uColor','uCamera','uGlow','uFog','uFogNear','uFogFar'])this.loc[n]=gl.getUniformLocation(this.program,n);this.meshes={cube:meshCube(),sphere:meshSphere(),cylinder:meshCylinder(),cone:meshCylinder(16,true),octa:meshOcta(),torus:meshTorus(),hex:meshHex()};this.buffers={};for(const [k,m] of Object.entries(this.meshes)){this.buffers[k]={p:gl.createBuffer(),n:gl.createBuffer(),count:m.p.length/3};gl.bindBuffer(gl.ARRAY_BUFFER,this.buffers[k].p);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.p),gl.STATIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,this.buffers[k].n);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.n),gl.STATIC_DRAW)}this.camera=[0,7,12];this.target=[0,0,0];this.fov=52;this.fog=[.035,.025,.075];this.fogNear=20;this.fogFar=65;this.viewProj=mat4();this.resize();gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);gl.useProgram(this.program);}
    _program(v,f){const gl=this.gl,compile=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s};const p=gl.createProgram();gl.attachShader(p,compile(gl.VERTEX_SHADER,v));gl.attachShader(p,compile(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));return p;}
    resize(){const mobile=!!(global.matchMedia&&global.matchMedia('(max-width: 700px)').matches)||Number(global.navigator?.deviceMemory||8)<=4;const dpr=Math.min(global.devicePixelRatio||1,mobile?1:1.2),w=Math.max(1,Math.floor(this.canvas.clientWidth*dpr)),h=Math.max(1,Math.floor(this.canvas.clientHeight*dpr));if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h}this.gl.viewport(0,0,w,h);}
    setCamera(eye,target,fov=this.fov){this.camera=eye.slice();this.target=target.slice();this.fov=fov;const view=lookAt(this.camera,this.target),proj=perspective(fov,this.canvas.width/Math.max(1,this.canvas.height),.1,160);this.viewProj=multiply(proj,view);}
    begin(bg='#090817'){this.resize();const view=lookAt(this.camera,this.target),proj=perspective(this.fov,this.canvas.width/Math.max(1,this.canvas.height),.1,160);this.viewProj=multiply(proj,view);const c=hexColor(bg),gl=this.gl;gl.clearColor(c[0],c[1],c[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(this.program);gl.uniformMatrix4fv(this.loc.uViewProj,false,this.viewProj);gl.uniform3fv(this.loc.uCamera,this.camera);gl.uniform3fv(this.loc.uFog,this.fog);gl.uniform1f(this.loc.uFogNear,this.fogNear);gl.uniform1f(this.loc.uFogFar,this.fogFar);}
    draw(kind,pos=[0,0,0],scale=[1,1,1],rot=[0,0,0],color='#ffffff',glow=0){const gl=this.gl,b=this.buffers[kind]||this.buffers.cube,m=compose(pos,scale,rot);gl.uniformMatrix4fv(this.loc.uModel,false,m);gl.uniform3fv(this.loc.uColor,hexColor(color));gl.uniform1f(this.loc.uGlow,glow);gl.bindBuffer(gl.ARRAY_BUFFER,b.p);gl.enableVertexAttribArray(this.loc.aPosition);gl.vertexAttribPointer(this.loc.aPosition,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,b.n);gl.enableVertexAttribArray(this.loc.aNormal);gl.vertexAttribPointer(this.loc.aNormal,3,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,b.count);}
    shadow(x,z,rx,rz=rx*.62,alpha=.34){const a=clamp(alpha,0,.65);this.draw('sphere',[x,.022,z],[Math.max(.05,rx*2),.025,Math.max(.05,rz*2)],[0,0,0],a>.4?'#080a10':'#10131b',0)}
    cube(x,y,z,sx,sy,sz,color,rot=[0,0,0],glow=0){this.draw('cube',[x,y,z],[sx,sy,sz],rot,color,glow)}
    sphere(x,y,z,r,color,glow=0){this.draw('sphere',[x,y,z],[r,r,r],[0,0,0],color,glow)}
    cylinder(x,y,z,r,h,color,rot=[0,0,0],glow=0){this.draw('cylinder',[x,y,z],[r*2,h,r*2],rot,color,glow)}
    cone(x,y,z,r,h,color,rot=[0,0,0],glow=0){this.draw('cone',[x,y,z],[r*2,h,r*2],rot,color,glow)}
    octa(x,y,z,sx,sy,sz,color,rot=[0,0,0],glow=.1){this.draw('octa',[x,y,z],[sx,sy,sz],rot,color,glow)}
    torus(x,y,z,s,color,rot=[0,0,0],glow=.2){this.draw('torus',[x,y,z],[s,s,s],rot,color,glow)}
    hex(x,y,z,r,h,color,rot=[0,0,0],glow=0){this.draw('hex',[x,y,z],[r*1.72,h*6.25,r*1.72],rot,color,glow)}
    beam(a,b,r,color,glow=.4){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz)||.001,rz=Math.atan2(-dx,dy),rx=Math.atan2(dz,Math.hypot(dx,dy));this.cylinder((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,len,color,[rx,0,rz],glow)}
    project(point){const m=this.viewProj,x=point[0],y=point[1],z=point[2],cx=m[0]*x+m[4]*y+m[8]*z+m[12],cy=m[1]*x+m[5]*y+m[9]*z+m[13],cw=m[3]*x+m[7]*y+m[11]*z+m[15];if(cw<=0)return null;return {x:(cx/cw*.5+.5)*this.canvas.clientWidth,y:(1-(cy/cw*.5+.5))*this.canvas.clientHeight,z:cw};}
  }
  global.PlayverseWebGL={version:V,Renderer:WebGLRenderer,math:{clamp}};
})(window);
