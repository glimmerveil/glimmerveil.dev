import*as THREE from"three";const FOOT_Y=-.6,SPAN=6.5;const VS="varying vec3 vW; void main() { vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }";const FS=`
  uniform vec2 uC, uB, uOut, uSunH; uniform float uR, uBR, uNight, uSeed, uLit, uGas; uniform vec3 uG;
  varying vec3 vW;
  float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float n2(vec2 x) { vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
  float line(float x, float w) { float px = max(fwidth(x), 1e-4), ww = max(w, px * 0.75); return (1.0 - smoothstep(ww - px, ww + px, abs(x))) * (w / ww); }
  void main() {
    vec2 p = vec2(vW.x, -vW.z);
    float onG = 1.0 - smoothstep(uR - 1.5, uR, length(p - uC));
    if (onG <= 0.001) discard;
    vec2 q = (p - uB) / uBR;
    float d = length(q);
    vec2 inl = -uOut, sid = vec2(-inl.y, inl.x);
    float sh = (1.0 - smoothstep(0.7, 1.32, length(q + uSunH * 0.22))) * 0.62;
    float ragged = (n2(q * 2.6 + uSeed) - 0.5) * 0.42 + (n2(q * 7.0 - uSeed) - 0.5) * 0.12;
    float ap = 1.0 - smoothstep(1.5, 1.78, d + ragged);
    float road = 0.0, lamp = 0.0;
    for (int k = 0; k < 3; k++) {
      float fk = float(k), ang = (fk - 1.0) * 0.6 + (h2(vec2(uSeed, fk)) - 0.5) * 0.4;
      vec2 dir = cos(ang) * inl + sin(ang) * sid, nor = vec2(-dir.y, dir.x);
      float t = dot(q, dir);
      float off = dot(q, nor) - sin(t * 0.8 + uSeed + fk * 2.1) * 0.16 * max(0.0, t - 1.2);
      float fade = smoothstep(0.95, 1.3, t) * (1.0 - smoothstep(3.6, 4.4 + h2(vec2(fk, uSeed)) * 1.4, t));
      road = max(road, line(off, 0.04) * fade);
      float seg = fract(t / 0.42) - 0.5;
      lamp = max(lamp, (1.0 - smoothstep(0.02, 0.07, length(vec2(seg * 0.42, off)))) * fade * step(1.6, t));
    }
    float ringL = line(d - 1.42, 0.018) * step(0.5, fract(atan(q.y, q.x) * 3.8197 + uSeed)) ;
    float day = 1.0 - uNight;
  #ifdef LIGHT
    vec3 warm = vec3(1.0, 0.68, 0.36), lampC = vec3(1.0, 0.84, 0.55);
    float spill = exp(-max(d - 0.95, 0.0) * 2.4) * (1.0 - smoothstep(2.2, 3.2, d)) * 0.34;
    vec3 c = (warm * spill + lampC * (lamp * 0.85 * (1.0 - uGas) + ringL * 0.55) + warm * road * 0.08 * (1.0 - uGas)) * uNight * uLit * onG;
    gl_FragColor = vec4(c, 1.0);
  #else
    float L = 0.22 + 0.78 * day;
    vec3 dust = mix(uG, vec3(0.6, 0.58, 0.55), 0.55) * L, paved = vec3(0.16, 0.16, 0.17) * (0.4 + 0.6 * day);
    float aA = ap * 0.42 * (1.0 - uGas), rA = road * 0.7 * (1.0 - uGas);
    vec3 c = mix(dust, paved, rA / max(aA + rA, 1e-3));
    float a = max(aA, rA);
    c = mix(c, vec3(0.0), sh / max(a + sh, 1e-3) * step(1e-3, sh));
    a = 1.0 - (1.0 - a) * (1.0 - sh);
    gl_FragColor = vec4(c, a * onG);
  #endif
  }`;function baseFoot(o,b,sd,g1,g2){const out=new THREE.Vector2,n=new THREE.Vector3;const sunH=new THREE.Vector2(sd.x,-sd.z);if(sunH.lengthSq()<1e-6)sunH.set(1,0);sunH.normalize();const seat=s=>{out.set(s.x-b.x,s.y-b.y);if(out.lengthSq()<1e-6)out.set(0,1);out.normalize();return THREE.MathUtils.smoothstep(-n.set(out.x,.3,-out.y).normalize().dot(sd),-.1,.35)};const night=seat(o);const g=new THREE.Color().copy(g1||new THREE.Color(.5,.48,.45)).lerp(g2||g1||new THREE.Color(.5,.48,.45),.5);const u={uC:{value:new THREE.Vector2(b.x,b.y)},uR:{value:b.r},uB:{value:new THREE.Vector2(o.x,o.y)},uBR:{value:o.radius||17},uOut:{value:out},uSunH:{value:sunH},uNight:{value:night},uSeed:{value:(o.id*7.31+b.r*.013)%17},uLit:{value:1},uGas:{value:b.kind==="gas"?1:0},uG:{value:new THREE.Vector3(g.r,g.g,g.b)}};const size=(o.radius||17)*SPAN*2,geo=new THREE.PlaneGeometry(size,size);geo.rotateX(-Math.PI/2);const tone=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false}));const light=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,defines:{LIGHT:1},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));tone.renderOrder=light.renderOrder=-1;const grp=new THREE.Group;grp.add(tone,light);grp.position.set(o.x,FOOT_Y,-o.y);for(const m of[tone,light])m.frustumCulled=false;return{g:grp,night,tick(s){u.uNight.value=seat(s);u.uB.value.set(s.x,s.y);grp.position.set(s.x,FOOT_Y,-s.y);u.uLit.value+=((s.wreck?0:1)-u.uLit.value)*.05},dispose(){geo.dispose();tone.material.dispose();light.material.dispose()}}}export{baseFoot};
