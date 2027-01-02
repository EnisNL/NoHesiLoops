// GLSL ES 3.00 Shaders for APEX TUNNEL (WebGL2 4x MSAA + Anti-Aliased Cook-Torrance Clearcoat PBR + Real Ground/Cast Shadows + Planar Reflections + Volumetric Fog + HDR Bloom + Motion Blur + FXAA)
window.TRShaders = (() => {
  const PBR_VERT = `#version 300 es
  precision highp float;

  layout(location = 0) in vec3 aPos;
  layout(location = 1) in vec3 aNorm;
  layout(location = 2) in vec2 aUv;

  uniform mat4 uModel;
  uniform mat4 uViewProj;
  uniform mat3 uNormalMat;
  uniform float uCurve;
  uniform vec3 uCamPos;
  // GPU Vertex-Driven Real 3D Wheel Spin & Front-Wheel Steering (ZERO extra draw calls!)
  uniform float uWheelSpin;
  uniform vec4 uWheelAxles; // (z0, z1, z2, wheelR)
  uniform vec4 uWheelExtra; // (z3, z4, halfTrack, frontSteerRad)

  out vec3 vWorldPos;
  out vec3 vNormal;
  out vec2 vUv;
  out float vDist;

  void main() {
    vec3 localPos = aPos;
    vec3 localNorm = aNorm;

    if (abs(uWheelSpin) > 0.0001 || abs(uWheelExtra.w) > 0.001) {
      // Snap vertex to its exact axle hub among up to 5 axles (cars, SUVs, vans, box trucks & 18-wheelers!)
      float hubZ = uWheelAxles.x;
      float bestD = abs(aPos.z - uWheelAxles.x);
      float isFront = 1.0;
      float d1 = abs(aPos.z - uWheelAxles.y); if (d1 < bestD) { bestD = d1; hubZ = uWheelAxles.y; isFront = 0.0; }
      float d2 = abs(aPos.z - uWheelAxles.z); if (d2 < bestD) { bestD = d2; hubZ = uWheelAxles.z; isFront = 0.0; }
      float d3 = abs(aPos.z - uWheelExtra.x); if (d3 < bestD) { bestD = d3; hubZ = uWheelExtra.x; isFront = 0.0; }
      float d4 = abs(aPos.z - uWheelExtra.y); if (d4 < bestD) { bestD = d4; hubZ = uWheelExtra.y; isFront = 0.0; }

      float hubX = (uWheelExtra.z > 0.01) ? (sign(aPos.x) * uWheelExtra.z) : 0.0;
      float hubY = uWheelAxles.w;
      vec3 lp = localPos - vec3(hubX, hubY, hubZ);
      vec3 ln = localNorm;

      // 1. Roll tire & spokes forward around axle X (top of wheel moves toward -Z!)
      if (abs(uWheelSpin) > 0.0001) {
        float cs = cos(uWheelSpin), sn = sin(uWheelSpin);
        lp = vec3(lp.x, lp.y * cs + lp.z * sn, -lp.y * sn + lp.z * cs);
        ln = vec3(ln.x, ln.y * cs + ln.z * sn, -ln.y * sn + ln.z * cs);
      }
      // 2. Steer FRONT tires around Y kingpin when vehicle turns or changes lanes!
      if (isFront > 0.5 && abs(uWheelExtra.w) > 0.001) {
        float cy = cos(uWheelExtra.w), sy = sin(uWheelExtra.w);
        lp = vec3(lp.x * cy - lp.z * sy, lp.y, lp.x * sy + lp.z * cy);
        ln = vec3(ln.x * cy - ln.z * sy, ln.y, ln.x * sy + ln.z * cy);
      }
      localPos = lp + vec3(hubX, hubY, hubZ);
      localNorm = ln;
    }

    vec4 wp = uModel * vec4(localPos, 1.0);
    float dz = abs(uCamPos.z - wp.z);
    float curveX = uCurve * dz * dz * 0.00048;
    wp.x += curveX;

    vWorldPos = wp.xyz;
    float slope = uCurve * dz * 0.00096 * sign(uCamPos.z - wp.z);
    vec3 n = normalize(uNormalMat * localNorm);
    n = normalize(vec3(n.x - n.z * slope, n.y, n.z + n.x * slope));
    vNormal = n;
    vUv = aUv;
    vDist = dz;
    gl_Position = uViewProj * wp;
  }`;

  const PBR_FRAG = `#version 300 es
  precision highp float;

  in vec3 vWorldPos;
  in vec3 vNormal;
  in vec2 vUv;
  in float vDist;

  uniform vec3 uCamPos;
  uniform vec3 uBaseColor;
  uniform float uMetallic;
  uniform float uRoughness;
  uniform float uClearcoat;
  uniform float uClearcoatRough;
  uniform vec3 uClearcoatTint;
  uniform vec3 uEmissive;
  uniform float uEmissiveIntensity;
  uniform float uFlakeStrength;
  uniform float uClipPlaneY;

  // Tunnel lighting, shadows & atmosphere
  uniform vec3 uLampColor;
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  uniform float uTunnelScroll;
  uniform float uCurve;
  uniform vec3 uHeadlightPos;
  uniform vec3 uHeadlightColor;
  uniform float uHeadlightPower;
  uniform vec3 uUnderglowPos;
  uniform vec3 uUnderglowColor;
  uniform vec3 uPolicePos;
  uniform vec3 uPoliceColor; // Alternating HDR Red/Blue strobe bounce light!
  uniform float uTruckShadow; // 0..1 soft shadow cast onto cockpit when passing beside a semi-truck!
  uniform float uDetailPass; // 1.0 = full main scene, 0.0 = ultra-fast reflection/mirror pass
  uniform float uDirectOut; // 1.0 = direct-to-swapchain fast tone-mapping (zero FBO/post overhead!)
  uniform float uWheelBlur; // 0..1 rotational motion blur on spinning car/truck/scooter tires & alloy rims!
  uniform float uBlurMask;  // 1.0 = surroundings (motion blur), 0.0 = player car/cockpit/scooter (always crystal clear!)
  uniform float uTilePattern; // 0=solid, 1=wall tiles, 2=carbon, 3=concrete, 4=truck metal, 5=tire/rubber, 6=scratched metal, 7=brushed chrome, 8=paint wear, 9=leather gloves, 10=auto glass

  out vec4 fragColor;

  const float PI = 3.14159265359;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  // Smooth C2 quintic value noise (zero blocky edges!)
  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    return mix(
      mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
      mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  // Anti-aliased micro-scratch streak generator (fwidth-filtered to avoid pixel shimmering)
  float scratchMask(vec2 uv, float density) {
    float fw = clamp(length(fwidth(uv * density)), 0.002, 0.35);
    float blur = 0.04 + fw * 1.4;
    vec2 p1 = vec2(uv.x * 3.5 + uv.y * 1.4, uv.y * 22.0 - uv.x * 9.0) * density;
    float l1 = vnoise(vec2(p1.x * 0.20, floor(p1.y) + 0.5));
    float w1 = smoothstep(0.92 - blur, 0.99, 1.0 - abs(fract(p1.y) - 0.5) * 2.0) * smoothstep(0.70, 0.92, l1);

    vec2 p2 = vec2(uv.y * 3.2 - uv.x * 1.7, uv.x * 19.0 + uv.y * 12.0) * density;
    float l2 = vnoise(vec2(p2.x * 0.24, floor(p2.y) + 17.5));
    float w2 = smoothstep(0.93 - blur, 0.99, 1.0 - abs(fract(p2.y) - 0.5) * 2.0) * smoothstep(0.74, 0.94, l2);

    return clamp((w1 + w2 * 0.8) * (1.0 - smoothstep(0.18, 0.45, fw)), 0.0, 1.0);
  }

  // Clamped smooth derivative bump mapping — fades out within 0.85m of lens so close-up scooter stays razor smooth!
  vec3 perturbNormal(vec3 N, vec3 pos, float h, float strength) {
    float nearSmooth = smoothstep(0.45, 1.35, vDist);
    if (nearSmooth <= 0.01) return N;
    vec3 dPosX = dFdx(pos);
    vec3 dPosY = dFdy(pos);
    float dHx = clamp(dFdx(h), -0.14, 0.14);
    float dHy = clamp(dFdy(h), -0.14, 0.14);
    vec3 r1 = cross(dPosY, N);
    vec3 r2 = cross(N, dPosX);
    float det = dot(dPosX, r1);
    if (abs(det) < 1e-5) return N;
    vec3 surfGrad = sign(det) * (dHx * r1 + dHy * r2);
    float distFade = clamp(1.0 / (1.0 + vDist * 0.09), 0.12, 1.0);
    return normalize(abs(det) * N - surfGrad * strength * distFade * nearSmooth);
  }

  float DistributionGGX(vec3 N, vec3 H, float roughness) {
    float a = roughness * roughness;
    float a2 = a * a;
    float NdotH = max(dot(N, H), 0.0);
    float NdotH2 = NdotH * NdotH;
    float denom = (NdotH2 * (a2 - 1.0) + 1.0);
    return a2 / max(PI * denom * denom, 0.0001);
  }

  float GeometrySchlickGGX(float NdotV, float roughness) {
    float r = roughness + 1.0;
    float k = (r * r) / 8.0;
    return NdotV / max(NdotV * (1.0 - k) + k, 0.0001);
  }

  float GeometrySmith(vec3 N, vec3 V, vec3 L, float roughness) {
    return GeometrySchlickGGX(max(dot(N, V), 0.0), roughness)
         * GeometrySchlickGGX(max(dot(N, L), 0.0), roughness);
  }

  float pow5(float x) {
    float x2 = x * x;
    return x2 * x2 * x;
  }

  vec3 fresnelSchlick(float cosTheta, vec3 F0) {
    return F0 + (1.0 - F0) * pow5(clamp(1.0 - cosTheta, 0.0, 1.0));
  }

  // Analytical ray-traced tunnel reflection for real automotive windows & glossy clearcoat!
  // Zero extra render passes — tracks tunnel curvature & reflects scrolling ceiling LEDs, wall neon & wet road!
  vec3 sampleTunnelRay(vec3 P, vec3 R) {
    float tMin = 120.0;
    int hitType = 0; // 1=ceiling, 2=wall, 3=road
    // Un-bend P.x by the local tunnel curve so reflections stay locked to curved tunnel walls & lamps!
    float localCurveX = uCurve * vDist * vDist * 0.00048;
    vec3 localP = vec3(P.x - localCurveX, P.y, P.z);
    vec3 hitP = localP;

    if (R.y > 0.015) {
      float t = (5.75 - localP.y) / R.y;
      if (t > 0.05 && t < tMin) { tMin = t; hitType = 1; hitP = localP + R * t; }
    } else if (R.y < -0.015) {
      float t = -localP.y / R.y;
      if (t > 0.05 && t < tMin) { tMin = t; hitType = 3; hitP = localP + R * t; }
    }
    if (abs(R.x) > 0.015) {
      float wallX = R.x > 0.0 ? 7.95 : -7.95;
      float t = (wallX - localP.x) / R.x;
      if (t > 0.05 && t < tMin) { tMin = t; hitType = 2; hitP = localP + R * t; }
    }

    float wz = hitP.z - uTunnelScroll;
    vec3 col = uFogColor * 0.65;
    if (hitType == 1) {
      // Scrolling twin overhead tunnel LED strips + vault ribs
      float xStrip = smoothstep(0.72, 0.14, abs(abs(hitP.x) - 3.8));
      float zBay = abs(fract(wz / 18.0) - 0.5);
      float zStrip = smoothstep(0.34, 0.11, zBay);
      float rib = smoothstep(0.45, 0.495, abs(fract(wz / 9.0) - 0.5));
      col = mix(uFogColor * 0.40 + uLampColor * 0.10, uLampColor * 3.6, xStrip * zStrip);
      col *= (1.0 - rib * 0.45);
    } else if (hitType == 2) {
      // Tiled tunnel side walls + glowing horizontal accent stripes + ribs
      float s1 = smoothstep(0.22, 0.04, abs(hitP.y - 1.55));
      float s2 = smoothstep(0.26, 0.06, abs(hitP.y - 4.15));
      float rib = smoothstep(0.45, 0.495, abs(fract(wz / 9.0) - 0.5));
      float wallGrad = smoothstep(0.2, 4.4, hitP.y);
      col = (uFogColor * 0.55 + uLampColor * 0.24 * wallGrad) * (1.0 - rib * 0.42);
      col += uLampColor * (s1 * 1.55 + s2 * 0.80);
    } else if (hitType == 3) {
      // Wet asphalt floor + lane markings
      float laneD = smoothstep(0.16, 0.04, abs(hitP.x)) + smoothstep(0.16, 0.04, abs(abs(hitP.x) - 3.8));
      float dash = smoothstep(0.46, 0.36, fract(wz * 0.085));
      col = uFogColor * 0.32 + uLampColor * 0.14 + vec3(0.75, 0.80, 0.88) * min(1.0, laneD) * dash * 0.42;
    }

    float rFog = 1.0 - exp(-tMin * uFogDensity * 0.85);
    return mix(col, uFogColor * 0.88 + uLampColor * 0.18, clamp(rFog, 0.0, 0.95));
  }

  vec3 sampleTunnelEnv(vec3 R) {
    float up = clamp(R.y, -1.0, 1.0);
    float stripMask = smoothstep(0.52, 0.94, up) * (0.45 + 0.55 * smoothstep(0.15, 0.55, abs(R.x)));
    float sideBand = smoothstep(0.18, 0.0, abs(R.y - 0.12)) * 0.38;
    vec3 ceilingCol = mix(uFogColor * 0.72, uLampColor * 2.05, stripMask);
    vec3 floorCol = uFogColor * 0.45 + uLampColor * 0.18 * max(0.0, -R.y);
    vec3 env = mix(floorCol, ceilingCol, smoothstep(-0.15, 0.25, R.y));
    env += uLampColor * sideBand * 0.6;
    return env;
  }

  vec3 evalLight(vec3 L, vec3 radiance, vec3 N, vec3 V, vec3 albedo, float metallic, float roughness, vec3 F0, float clearcoat, float ccRough, vec3 ccTint) {
    vec3 H = normalize(V + L);
    float NdotL = max(dot(N, L), 0.0);
    if (NdotL <= 0.0001) return vec3(0.0);

    float NDF = DistributionGGX(N, H, roughness);
    float G = GeometrySmith(N, V, L, roughness);
    vec3 F = fresnelSchlick(max(dot(H, V), 0.0), F0);

    vec3 spec = (NDF * G * F) / max(4.0 * max(dot(N, V), 0.0) * NdotL, 0.001);
    vec3 kD = (vec3(1.0) - F) * (1.0 - metallic);
    vec3 baseLayer = (kD * albedo / PI + spec) * radiance * NdotL;

    if (clearcoat > 0.01) {
      float ccD = DistributionGGX(N, H, ccRough);
      float ccG = GeometrySmith(N, V, L, ccRough);
      float ccF = 0.04 + 0.96 * pow5(clamp(1.0 - max(dot(H, V), 0.0), 0.0, 1.0));
      float ccSpec = (ccD * ccG * ccF) / max(4.0 * max(dot(N, V), 0.0) * NdotL, 0.001);
      float atten = 1.0 - clearcoat * ccF;
      baseLayer = baseLayer * atten + ccTint * ccSpec * clearcoat * radiance * NdotL * 1.5;
    }
    return baseLayer;
  }

  vec3 finishColor(vec3 c) {
    if (uDirectOut < 0.5) return c;
    vec3 x = c * 1.15;
    vec3 m = clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
    return sqrt(m);
  }

  void main() {
    // __CLIP_HOOK__

    // Fast early-out for pure emissive light fixtures (taillights, headlights, tunnel LEDs, strobes)
    if (uEmissiveIntensity > 1.35 && uTilePattern < 0.5) {
      vec3 emCol = uBaseColor * 0.15 + uEmissive * uEmissiveIntensity;
      float fdE = vDist * uFogDensity;
      float fogF = 1.0 - exp(-fdE * fdE * 0.95);
      vec3 fogT = mix(uFogColor, uLampColor * 0.24 + uFogColor * 0.88, clamp(vDist / 92.0, 0.0, 1.0));
      fragColor = vec4(finishColor(mix(emCol, fogT, clamp(fogF * 1.10, 0.0, 0.99))), uDirectOut > 0.5 ? 1.0 : uBlurMask);
      return;
    }

    vec3 N = normalize(vNormal);
    vec3 V = normalize(uCamPos - vWorldPos);

    // Dedicated Physically-Based Automotive Window Glass Shader (pattern 10):
    // True IOR 1.52 Fresnel + analytical ray-traced tunnel light strips, wall stripes, headlights & police strobes!
    if (uTilePattern >= 9.5) {
      if (dot(N, V) < 0.0) N = -N;
      float NdotV = max(dot(N, V), 0.0);
      vec3 R = reflect(-V, N);
      // True automotive & iridium goggle glass Fresnel (uClearcoatTint tints iridium goggles/visors cleanly!)
      float fresnel = 0.055 + 0.945 * pow5(clamp(1.0 - NdotV, 0.0, 1.0));
      float reflAmt = clamp(fresnel * 1.38 + 0.12, 0.12, 0.97);

      vec3 reflEnv = sampleTunnelRay(vWorldPos, R) * vec3(0.93, 0.98, 1.02) * uClearcoatTint;

      // Sharp mirror glint from player headlights on rear windshields!
      if (uHeadlightPower > 0.01) {
        vec3 toH = uHeadlightPos - vWorldPos;
        float hD2 = dot(toH, toH) + 1.0;
        vec3 Lh = normalize(toH);
        float gl = max(dot(R, Lh), 0.0);
        float gl2 = gl * gl; float gl4 = gl2 * gl2; float gl16 = gl4 * gl4 * gl4 * gl4;
        reflEnv += uHeadlightColor * uHeadlightPower * gl16 * (95.0 / hD2);
      }

      // Flashing Red/Blue Police Strobe mirror reflections dancing across car windows!
      if (dot(uPoliceColor, uPoliceColor) > 0.01) {
        vec3 toP = uPolicePos - vWorldPos;
        float pD2 = dot(toP, toP) + 2.0;
        vec3 Lp = normalize(toP);
        float pGl = max(dot(R, Lp), 0.0);
        float pGl8 = pGl * pGl; pGl8 *= pGl8; pGl8 *= pGl8;
        reflEnv += uPoliceColor * pGl8 * (140.0 / pD2);
      }

      // Deep 100% opaque limo-tinted reflective automotive glass (zero see-through, pure dark tint + mirror tunnel reflections!)
      vec3 interior = uBaseColor * (0.45 + 0.35 * smoothstep(0.9, 1.8, vWorldPos.y));
      vec3 glassCol = mix(interior, reflEnv, clamp(reflAmt * 1.10, 0.12, 0.96));

      float fdG = vDist * uFogDensity;
      float fogG = 1.0 - exp(-fdG * fdG * 0.95);
      vec3 fogTG = mix(uFogColor, uLampColor * 0.24 + uFogColor * 0.88, clamp(vDist / 92.0, 0.0, 1.0));
      fragColor = vec4(finishColor(mix(glassCol, fogTG, clamp(fogG * 1.12, 0.0, 0.99))), uDirectOut > 0.5 ? 1.0 : uBlurMask);
      return;
    }
    vec3 albedo = uBaseColor;
    float roughness = clamp(uRoughness, 0.04, 0.98);
    float metallic = uMetallic;
    float clearcoat = uClearcoat;
    float ccRough = clamp(uClearcoatRough, 0.03, 0.5);

    float bumpH = 0.0;
    float bumpStrength = 0.0;

    // Run full micro-surface detail within crisp range (42m for tunnel walls/concrete with automatic fwidth AA -> huge FPS boost!)
    bool wallDetail = (uDetailPass > 0.5) && (vDist < 42.0);
    bool fullDetail = (uDetailPass > 0.5) && (vDist < 26.0);
    if (wallDetail && uTilePattern > 0.5 && uTilePattern < 1.5) {
      // 1: Photorealistic Subway-Bond Glazed Tunnel Wall Tiles + Precast Expansion Joints + Exhaust Soot + Wet Water-Seepage Streaks!
      float zWorld = vWorldPos.z - uTunnelScroll;
      float rowIdx = floor(vWorldPos.y * 2.8);
      float stagger = mod(rowIdx, 2.0) * 0.5;
      vec2 tileUv = vec2(zWorld * 1.45 + stagger, vWorldPos.y * 2.8);
      vec2 fw = fwidth(tileUv);
      float aaFade = 1.0 - smoothstep(0.18, 0.55, max(fw.x, fw.y));
      float gEdge = clamp(max(fw.x, fw.y) * 1.45, 0.010, 0.14);
      vec2 g = abs(fract(tileUv) - 0.5);
      float grout = smoothstep(0.468 - gEdge, 0.494, max(g.x, g.y)) * aaFade;
      // Subtle beveled pillow highlight near tile edge
      float bevel = smoothstep(0.40, 0.47, max(g.x, g.y)) * (1.0 - grout) * aaFade;
      // Vertical precast panel expansion joints every 3.6m along tunnel
      float panelU = fract(zWorld / 3.6);
      float pFw = fwidth(zWorld / 3.6);
      float expJoint = smoothstep(0.486 - clamp(pFw * 1.5, 0.004, 0.06), 0.498, abs(panelU - 0.5)) * (1.0 - smoothstep(0.15, 0.45, pFw));
      // Per-tile ceramic glaze tone variation + subtle porcelain sheen micro-texture
      vec2 tileId = floor(tileUv);
      float vary = (hash12(tileId) - 0.5) * 0.11;
      float microGrain = vnoise(vec2(zWorld * 3.8, vWorldPos.y * 3.8));
      // Organic road-spray & diesel exhaust grime rising from the curb
      float sprayNoise = vnoise(vec2(zWorld * 0.55, vWorldPos.y * 1.6));
      float grime = smoothstep(1.65, 0.18, vWorldPos.y + (sprayNoise - 0.5) * 0.45) * 0.46;
      // Damp vertical water-seepage streaks dripping from upper joints (darker, ultra-glossy wet clearcoat!)
      float streakSeed = vnoise(vec2(zWorld * 0.85, vWorldPos.y * 0.22));
      float damp = smoothstep(0.62, 0.84, streakSeed) * smoothstep(0.15, 1.4, vWorldPos.y) * 0.75;
      // Subtle horizontal safety reflective trim line at y ~ 1.05m
      float safetyBand = (1.0 - smoothstep(0.032, 0.055, abs(vWorldPos.y - 1.05))) * 0.22;

      vec3 tileCol = albedo * (0.94 + vary + (microGrain - 0.5) * 0.08) + vec3(safetyBand * 0.12);
      tileCol = mix(tileCol, tileCol * 0.24, max(grout, expJoint));
      // Grime darkens & warms slightly; damp water seepage deepens glaze color
      tileCol = tileCol * (1.0 - grime * 0.82) * (1.0 - damp * 0.28);
      albedo = tileCol;
      roughness = mix(clamp(roughness * 0.72 + grime * 0.48 - damp * 0.16, 0.07, 0.88), 0.92, max(grout, expJoint));
      clearcoat = mix(clamp(clearcoat * 1.20 + damp * 0.55 - grime * 0.45, 0.0, 1.0), 0.0, max(grout, expJoint));
      ccRough = mix(0.10, 0.03, damp);
      bumpH = (1.0 - grout) * 0.52 - bevel * 0.16 - expJoint * 0.65 + (microGrain - 0.5) * 0.08;
      bumpStrength = 0.34;
    } else if (fullDetail && uTilePattern >= 1.5 && uTilePattern < 2.5) {
      // 2: Silky Satin-Gloss Forged Carbon (zero moire lines, zero pixel shimmer, max FPS!)
      albedo *= 0.88;
      roughness = clamp(roughness * 0.90, 0.14, 0.42);
    } else if (wallDetail && uTilePattern >= 2.5 && uTilePattern < 3.5) {
      // 3: Photorealistic Cast-in-Place Architectural Tunnel Concrete (Formwork Seams, Tie-Rod Dimples, Aggregate Grain, Moisture & Exhaust Soot!)
      float zWorld = vWorldPos.z - uTunnelScroll;
      vec2 cpos = vec2(zWorld * 0.95, vWorldPos.y * 1.15);
      float coarse = vnoise(cpos * 1.6);
      float med    = vnoise(cpos * 4.8);
      float fine   = vnoise(cpos * 12.5);
      float agg    = coarse * 0.48 + med * 0.34 + fine * 0.18;
      // Formwork panel grid seams (3.2m x 1.6m panels) with smooth fwidth antialiasing
      vec2 panUv = vec2(zWorld / 3.2, vWorldPos.y / 1.6);
      vec2 pFw = fwidth(panUv);
      float pFade = 1.0 - smoothstep(0.15, 0.50, max(pFw.x, pFw.y));
      vec2 pDist = abs(fract(panUv) - 0.5);
      float seam = smoothstep(0.478 - clamp(max(pFw.x, pFw.y) * 1.4, 0.008, 0.08), 0.496, max(pDist.x, pDist.y)) * pFade;
      // Subtle recessed tie-rod bolt dimples inside each formwork panel
      vec2 boltUv = abs(fract(panUv * 2.0) - 0.5);
      float bolt = (1.0 - smoothstep(0.035, 0.068, length(boltUv))) * pFade * 0.45;
      // Exhaust soot darkening near tunnel crown + damp concrete seepage blotches
      float soot = smoothstep(3.0, 5.6, vWorldPos.y) * (0.24 + coarse * 0.16);
      float wetPatch = smoothstep(0.64, 0.86, vnoise(vec2(zWorld * 0.45, vWorldPos.y * 0.30))) * 0.55;
      albedo = albedo * (0.76 + agg * 0.40) * (1.0 - seam * 0.42 - bolt * 0.35 - soot) * (1.0 - wetPatch * 0.30);
      roughness = clamp(roughness + (1.0 - agg) * 0.16 - wetPatch * 0.42, 0.24, 0.96);
      clearcoat = max(clearcoat, wetPatch * 0.45);
      bumpH = agg * 0.50 - seam * 0.45 - bolt * 0.38;
      bumpStrength = 0.30;
    } else if (fullDetail && uTilePattern >= 3.5 && uTilePattern < 4.5) {
      // 4: Corrugated brushed aluminum truck trailer with seams & road spray
      float ribFade = 1.0 - smoothstep(0.25, 1.1, fwidth(vWorldPos.z * 14.0));
      float rib = (sin(vWorldPos.z * 14.0) * 0.5 + 0.5) * ribFade + 0.5 * (1.0 - ribFade);
      float seam = smoothstep(0.48, 0.498, abs(fract(vWorldPos.z * 0.45) - 0.5));
      float spray = smoothstep(1.35, 0.35, vWorldPos.y) * 0.28;
      albedo = albedo * (0.88 + rib * 0.18) * (1.0 - seam * 0.32 - spray);
      roughness = clamp(roughness + (1.0 - rib) * 0.10 + spray * 0.34, 0.18, 0.85);
      bumpH = rib * 0.36 - seam * 0.28;
      bumpStrength = 0.18;
    } else if (fullDetail && uTilePattern >= 4.5 && uTilePattern < 5.5) {
      // 5: Smooth Matte Jet-Black Rubber & Spinning Tires (zero striped moire lines!)
      roughness = clamp(mix(0.86, 0.58, uWheelBlur * 0.65), 0.50, 0.95);
    } else if (fullDetail && uTilePattern >= 5.5 && uTilePattern < 6.5) {
      // 6: Vivid Anodized Aluminum / Painted Calipers (silky smooth, zero noisy scratch lines!)
      roughness = clamp(roughness * 0.88, 0.10, 0.34);
    } else if (fullDetail && uTilePattern >= 6.5 && uTilePattern < 7.5) {
      // 7: Mirror-Polished Chrome & Diamond-Cut Alloy Rims (clean, silky, zero lines!)
      albedo *= (1.0 + 0.05 * uWheelBlur);
      roughness = clamp(roughness * (1.0 - uWheelBlur * 0.25), 0.05, 0.18);
    } else if (fullDetail && uTilePattern >= 7.5 && uTilePattern < 8.5) {
      // 8: Pure Silky Mirror-Smooth Double-Coat Automotive Paint (zero scratch/bump line artifacts at any view angle!)
      bumpH = 0.0;
      bumpStrength = 0.0;
    } else if (fullDetail && uTilePattern >= 8.5 && uTilePattern < 9.5) {
      // 9: Smooth Pebbled Leather Riding Gloves & Sleeves
      vec2 guv = vUv * 18.0 + vWorldPos.xy * 12.0;
      float pebble = vnoise(guv * 2.2);
      albedo = albedo * (0.84 + pebble * 0.30);
      roughness = clamp(roughness + (1.0 - pebble) * 0.14, 0.38, 0.90);
      bumpH = pebble * 0.32;
      bumpStrength = 0.16;
    }

    if (fullDetail && bumpStrength > 0.001) {
      N = perturbNormal(N, vWorldPos, bumpH, bumpStrength);
    }

    // Smooth subtle metallic clearcoat sheen (zero Moiré/aliasing lines at grazing angles!)
    if (fullDetail && uFlakeStrength > 0.01 && vDist < 14.0 && uTilePattern < 7.5) {
      float f1 = vnoise(vWorldPos.xz * 72.0 + vWorldPos.y * 54.0);
      float sparkle = smoothstep(0.76, 0.96, f1) * uFlakeStrength;
      albedo += uClearcoatTint * sparkle * 0.24;
      roughness = max(0.06, roughness - sparkle * 0.08);
    }

    float NdotV = max(dot(N, V), 0.0);
    if (clearcoat > 0.2) {
      float f1 = clamp(1.0 - NdotV, 0.0, 1.0);
      float fres = f1 * f1 * f1;
      albedo = mix(albedo, albedo * uClearcoatTint * 1.28, fres * clearcoat * 0.36);
    }

    // Deep Ground Contact + Crevice/Undercarriage Sky AO (dramatic depth on wheel wells, bumpers & skirts!)
    float groundAO = mix(0.32, 1.0, smoothstep(0.0, 0.62, vWorldPos.y));
    float skyAO = 0.64 + 0.36 * clamp(N.y, -0.45, 1.0);
    // Soft dramatic shadow cast onto your handlebars & hands when riding beside a towering semi-truck!
    float shadowFactor = groundAO * skyAO * (1.0 - uTruckShadow * 0.56);

    vec3 F0 = mix(vec3(0.04), albedo, metallic);
    vec3 Lo = vec3(0.0);

    // Overhead tunnel LED strip lights (2 lamps close-up in main pass; 1 lamp in fast pass or beyond 32m!)
    float lampSpacing = 18.0;
    float worldZ = vWorldPos.z - uTunnelScroll;
    float baseIdx = floor(worldZ / lampSpacing + 0.5);
    int lampCount = (uDetailPass > 0.5 && vDist < 32.0) ? 2 : 1;
    for (int k = 0; k < 2; k++) {
      if (k >= lampCount) break;
      float idx = baseIdx + float(k) - (lampCount == 2 ? 0.5 : 0.0);
      float lz = idx * lampSpacing + uTunnelScroll;
      float dzL = abs(uCamPos.z - lz);
      float curveLX = uCurve * dzL * dzL * 0.00048;
      float lx = curveLX + clamp(vWorldPos.x - curveLX, -3.4, 3.4) * 0.55;
      vec3 lightPos = vec3(lx, 5.75, lz);
      vec3 toL = lightPos - vWorldPos;
      float d2 = dot(toL, toL) + 1.8;
      vec3 L = normalize(toL);
      float ribShadow = 0.76 + 0.24 * cos((vWorldPos.z - uTunnelScroll) * 0.698);
      vec3 rad = uLampColor * ((lampCount == 2 ? 58.0 : 94.0) / d2) * ribShadow * shadowFactor;
      Lo += evalLight(L, rad, N, V, albedo, metallic, roughness, F0, clearcoat, ccRough, uClearcoatTint);
    }

    // Scooter dual high-beam LED headlights (main pass only)
    if (uDetailPass > 0.5 && uHeadlightPower > 0.01) {
      vec3 toH = uHeadlightPos - vWorldPos;
      float hDist2 = dot(toH, toH) + 0.6;
      if (hDist2 < 1400.0) {
        vec3 Lh = normalize(toH);
        vec3 fwd = normalize(vec3(0.0, -0.09, -1.0));
        float cone = smoothstep(0.54, 0.92, dot(-Lh, fwd));
        if (cone > 0.01) {
          vec3 hRad = uHeadlightColor * uHeadlightPower * cone * (38.0 / hDist2);
          Lo += evalLight(Lh, hRad, N, V, albedo, metallic, roughness, F0, clearcoat, ccRough, uClearcoatTint);
        }
      }
    }

    // Subtle scooter underglow bounce light (dialed down so LEDs look sleek, never blown out!)
    if (uDetailPass > 0.5) {
      vec3 toU = uUnderglowPos - vWorldPos;
      float uDist2 = dot(toU, toU) + 0.45;
      if (uDist2 < 24.0) {
        vec3 Lu = normalize(toU);
        vec3 uRad = uUnderglowColor * (1.05 / uDist2);
        Lo += evalLight(Lu, uRad, N, V, albedo, metallic, roughness, F0, clearcoat, ccRough, uClearcoatTint);
      }
    }

    // Dynamic Police Interceptor Red/Blue Strobe Light Bounce across tunnel walls & vehicles!
    if (dot(uPoliceColor, uPoliceColor) > 0.01) {
      vec3 toP = uPolicePos - vWorldPos;
      float pDist2 = dot(toP, toP) + 2.5;
      if (pDist2 < 900.0) {
        vec3 Lp = normalize(toP);
        vec3 pRad = uPoliceColor * (75.0 / pDist2);
        Lo += evalLight(Lp, pRad, N, V, albedo, metallic, roughness, F0, clearcoat, ccRough, uClearcoatTint);
      }
    }

    // Environment IBL reflection (crisp analytical tunnel ray on glossy double-coat paint!)
    vec3 R = reflect(-V, N);
    vec3 envCol = (fullDetail && clearcoat > 0.62) ? sampleTunnelRay(vWorldPos, R) : sampleTunnelEnv(R);
    vec3 F_env = fresnelSchlick(NdotV, F0);
    vec3 kD_env = (vec3(1.0) - F_env) * (1.0 - metallic);
    float specFade = 1.0 - roughness * 0.70;
    vec3 ambient = (kD_env * albedo * (uFogColor * 0.56 + uLampColor * 0.17)
                 + envCol * F_env * specFade * 1.28) * shadowFactor;

    if (clearcoat > 0.01) {
      float ccF_env = 0.04 + 0.96 * pow5(clamp(1.0 - NdotV, 0.0, 1.0));
      vec3 ccEnv = envCol * uClearcoatTint;
      ambient = ambient * (1.0 - clearcoat * ccF_env * 0.75)
              + ccEnv * ccF_env * clearcoat * (1.0 - ccRough * 0.48) * 1.52 * shadowFactor;
    }

    vec3 baseLit = ambient + Lo;
    vec3 emissiveCol = uEmissive * uEmissiveIntensity;

    // Dense atmospheric tunnel fog (pow-free quadratic exponential!) — lets taillights & lamps pierce the haze
    float fd = vDist * uFogDensity;
    float fogFactor = 1.0 - exp(-fd * fd * 0.95);
    float heightMist = exp(-max(0.0, vWorldPos.y) * 0.35) * 0.28;
    fogFactor = clamp(fogFactor * (1.0 + heightMist), 0.0, 0.99);
    vec3 fogTint = mix(uFogColor, uLampColor * 0.24 + uFogColor * 0.88, clamp(vDist / 92.0, 0.0, 1.0));
    vec3 color = mix(baseLit, fogTint, fogFactor) + emissiveCol * (1.0 - fogFactor * 0.62);

    fragColor = vec4(finishColor(color), uDirectOut > 0.5 ? 1.0 : uBlurMask);
  }`;

  // Clip-plane variant used ONLY for Pass 1 planar reflections (keeps main PBR_FRAG 100% discard-free for Hardware Early-Z!)
  const PBR_FRAG_CLIP = PBR_FRAG.replace('// __CLIP_HOOK__', 'if (uClipPlaneY > -90.0 && vWorldPos.y < uClipPlaneY) discard;');

  // Live Retina 3D Handlebar TFT LCD Screen Shader (100% discard-free for Hardware Early-Z!)
  const SCREEN_FRAG = `#version 300 es
  precision highp float;

  in vec3 vWorldPos;
  in vec3 vNormal;
  in vec2 vUv;
  in float vDist;

  uniform sampler2D uScreenTex;
  uniform vec3 uCamPos;
  uniform vec3 uLampColor;
  uniform float uClipPlaneY;
  uniform float uDirectOut;

  out vec4 fragColor;

  void main() {
    vec3 tex = texture(uScreenTex, vec2(vUv.x, 1.0 - vUv.y)).rgb;
    vec3 N = normalize(vNormal);
    vec3 V = normalize(uCamPos - vWorldPos);
    float f = clamp(1.0 - max(dot(N, V), 0.0), 0.0, 1.0);
    float f2 = f * f;
    vec3 col = tex * 1.50 + uLampColor * (f2 * f2) * 0.24;
    if (uDirectOut > 0.5) {
      vec3 x = col * 1.15;
      col = sqrt(clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0));
    }
    fragColor = vec4(col, uDirectOut > 0.5 ? 1.0 : 0.0);
  }`;

  // Wet Asphalt Road Shader with True Planar Reflections + Real Ground Contact & Overhead-Lamp Cast Shadows!
  const ROAD_VERT = `#version 300 es
  precision highp float;

  layout(location = 0) in vec3 aPos;
  layout(location = 1) in vec3 aNorm;
  layout(location = 2) in vec2 aUv;

  uniform mat4 uModel;
  uniform mat4 uViewProj;
  uniform float uCurve;
  uniform vec3 uCamPos;

  out vec3 vWorldPos;
  out vec4 vClipPos;
  out vec2 vUv;
  out float vDist;
  out float vRoadX;
  out float vWorldRoadX;

  void main() {
    vec4 wp = uModel * vec4(aPos, 1.0);
    float dz = abs(uCamPos.z - wp.z);
    vRoadX = aPos.x;
    vWorldRoadX = wp.x;
    wp.x += uCurve * dz * dz * 0.00048;

    vWorldPos = wp.xyz;
    vDist = dz;
    vUv = aUv;
    vClipPos = uViewProj * wp;
    gl_Position = vClipPos;
  }`;

  const ROAD_FRAG = `#version 300 es
  precision highp float;

  in vec3 vWorldPos;
  in vec4 vClipPos;
  in vec2 vUv;
  in float vDist;
  in float vRoadX;
  in float vWorldRoadX;

  uniform sampler2D uReflTex;
  uniform float uUsePlanar;
  uniform float uWetness;
  uniform float uTunnelScroll;
  uniform vec3 uCamPos;
  uniform vec3 uLampColor;
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  uniform vec3 uHeadlightPos;
  uniform vec3 uHeadlightColor;
  uniform float uHeadlightPower;
  uniform vec3 uUnderglowPos;
  uniform vec3 uUnderglowColor;
  uniform vec3 uPolicePos;
  uniform vec3 uPoliceColor;
  uniform float uCurve;
  uniform float uDirectOut;

  // Dynamic Real-Time Vehicle & Scooter Shadows on the Wet Road (scooter + nearest 5 vehicles/police for max FPS!)
  uniform int uShadowCount;
  uniform vec4 uShadowBoxes[6]; // (centerX, centerZ, halfW, halfL)

  out vec4 fragColor;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm2(vec2 p) {
    return noise(p) * 0.65 + noise(p * 2.13) * 0.35;
  }

  float boxDist(vec2 p, vec2 b) {
    vec2 q = abs(p) - b;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
  }

  void main() {
    vec2 worldRoad = vec2(vRoadX, vWorldPos.z - uTunnelScroll);

    float grain = noise(worldRoad * vec2(14.0, 9.5));
    float puddleNoise = fbm2(worldRoad * vec2(0.28, 0.085));
    float puddle = smoothstep(0.56 - uWetness * 0.36, 0.72 - uWetness * 0.28, puddleNoise);
    float wet = clamp(uWetness * (0.38 + 0.62 * puddle), 0.0, 1.0);

    // Anti-aliased asphalt joints, meandering tar sealer cracks, resurfaced tarmac patches & fine aggregate grain!
    float fwZ = max(fwidth(worldRoad.y), 0.02);
    float joint = smoothstep(0.09 + fwZ * 0.3, 0.02, abs(fract(worldRoad.y / 18.0) - 0.5));
    float crackField = abs(noise(worldRoad * vec2(0.75, 0.32)) - 0.5);
    float tarCrack = smoothstep(0.026, 0.005, crackField);
    // Occasional resurfaced asphalt repair patches (darker fresher tarmac slabs!)
    vec2 patchCell = floor(worldRoad * vec2(0.26, 0.075));
    float patchId = hash(patchCell);
    float patchMask = step(0.82, patchId)
                    * smoothstep(0.06, 0.14, fract(worldRoad.x * 0.26)) * smoothstep(0.94, 0.86, fract(worldRoad.x * 0.26))
                    * smoothstep(0.08, 0.16, fract(worldRoad.y * 0.075)) * smoothstep(0.92, 0.84, fract(worldRoad.y * 0.075));

    // Real-life driven-road wear: twin polished tire-track ruts in all 4 lanes + intermittent rubber brake skid streaks + center-lane oil drip!
    float ax = abs(vRoadX);
    float laneOff = min(abs(ax - 1.9), abs(ax - 5.7));
    float wheelRut = smoothstep(0.42, 0.08, abs(laneOff - 0.78)) * step(ax, 7.55);
    float oilStrip = smoothstep(0.42, 0.06, laneOff) * step(ax, 7.55) * (0.45 + 0.55 * noise(worldRoad * vec2(0.9, 0.14)));
    float skidPatch = smoothstep(0.72, 0.88, noise(worldRoad * vec2(0.55, 0.055) + vec2(4.2, 1.7)));
    float skidMark = smoothstep(0.22, 0.04, abs(laneOff - 0.78)) * skidPatch * step(ax, 7.45);
    float shoulderGrime = smoothstep(6.85, 7.85, ax);

    vec3 asphalt = mix(vec3(0.070, 0.076, 0.088), vec3(0.020, 0.024, 0.032), wet);
    asphalt *= (0.79 + 0.38 * grain)
             * (1.0 - joint * 0.46 - tarCrack * 0.52 - patchMask * 0.22)
             * (1.0 - wheelRut * 0.22 - oilStrip * 0.16 - skidMark * 0.42 - shoulderGrime * 0.24);
    wet = clamp(wet + tarCrack * 0.34 + wheelRut * uWetness * 0.20 + oilStrip * 0.08 - skidMark * 0.18, 0.0, 1.0);

    // Anti-aliased wider 4-lane highway markings with realistic tire-scuffed paint wear!
    float fwX = max(fwidth(vRoadX), 0.015);
    float scuffNoise = noise(worldRoad * vec2(3.8, 0.65));
    float paintWear = (0.62 + 0.38 * smoothstep(0.24, 0.68, grain)) * (0.76 + 0.24 * scuffNoise);
    float outerLine = smoothstep(0.16 + fwX, 0.06, abs(ax - 7.65));
    asphalt = mix(asphalt, vec3(0.90, 0.68, 0.14) * (0.76 + 0.24 * (1.0 - wet * 0.3)), outerLine * 0.88 * paintWear);

    float dashZ = fract(worldRoad.y * 0.085);
    float dashMask = smoothstep(0.0, 0.04, dashZ) * smoothstep(0.46, 0.42, dashZ);
    float d0 = smoothstep(0.11 + fwX, 0.04, abs(vRoadX));
    float d1 = smoothstep(0.11 + fwX, 0.04, abs(ax - 3.8));
    float laneMark = max(d0, d1) * dashMask;
    asphalt = mix(asphalt, vec3(0.88, 0.91, 0.96), laneMark * 0.84 * paintWear);

    float studZ = abs(fract(worldRoad.y * 0.085) - 0.72);
    float studMask = max(smoothstep(0.13 + fwX, 0.04, abs(vRoadX)), smoothstep(0.13 + fwX, 0.04, abs(ax - 3.8)))
                   * smoothstep(0.018, 0.004, studZ);
    vec3 studGlow = vec3(0.95, 0.76, 0.42) * studMask * 2.1;

    // Fast Sweeping Overhead-Lamp Vehicle Shadows + Ground Contact AO + Real NPC Headlight & Taillight Road Pools!
    float lampSpacing = 18.0;
    float baseIdx = floor(worldRoad.y / lampSpacing + 0.5);
    float lampZ0 = (baseIdx - 0.5) * lampSpacing + uTunnelScroll;

    float shadowOcc = 0.0;
    float contactCore = 0.0;
    vec3 carLightBounce = vec3(0.0);
    for (int i = 0; i < 6; i++) {
      if (i >= uShadowCount) break;
      vec4 sb = uShadowBoxes[i];
      vec2 rel = vec2(vWorldRoadX - sb.x, vWorldPos.z - sb.y);

      // 1) Ultra-grounded deep contact AO core directly under chassis & 4 tire footprints (anchors tires firmly onto asphalt!)
      float dCore = boxDist(rel, sb.zw * vec2(0.92, 0.94));
      float tightCore = (1.0 - smoothstep(-0.12, 0.24, dCore)) * 0.97;
      // Wide, buttery-soft feathered ambient penumbra around the entire vehicle!
      float softPenumbra = (1.0 - smoothstep(-0.05, 1.25, dCore)) * 0.54;
      float coreSh = max(tightCore, softPenumbra);
      contactCore = max(contactCore, tightCore);

      // 2) Soft sweeping overhead-lamp projected shadow (glides smoothly forward/back under each ceiling LED!)
      float lampSideX = sb.x >= 0.0 ? 3.8 : -3.8;
      float castH = sb.w > 3.2 ? 0.65 : 0.38;
      float dz0 = sb.y - lampZ0;
      float w0 = 1.0 / (1.0 + dz0 * dz0 * 0.014);
      vec2 off0 = clamp(vec2(sb.x - lampSideX, dz0) * castH, vec2(-2.8, -4.4), vec2(2.8, 4.4));
      float cast0 = (1.0 - smoothstep(-0.10, 1.45, boxDist(rel - off0, sb.zw * 1.06))) * 0.58 * w0;

      shadowOcc = max(shadowOcc, max(coreSh, cast0));

      // 3) Subtle Bumper-Close Taillight Bounce (bright crimson glow stays inside the taillight lenses!) + Dual Xenon Headlight Cones AHEAD
      if (sb.w > 1.2) {
        vec2 rearDiff = vec2((vWorldRoadX - sb.x) * 1.35, (vWorldPos.z - (sb.y + sb.w + 0.45)) * 1.15);
        float rearGlow = exp(-dot(rearDiff, rearDiff) * 1.85) * (0.20 + wet * 0.45);
        carLightBounce += vec3(1.0, 0.08, 0.09) * rearGlow * 0.16;

        float frontZ = (sb.y - sb.w) - vWorldPos.z;
        if (frontZ > 0.0 && frontZ < 15.0) {
          float spreadX = (vWorldRoadX - sb.x) / (0.75 + frontZ * 0.14);
          float beam = exp(-spreadX * spreadX * 1.10 - frontZ * 0.16) * (0.42 + wet * 0.72);
          carLightBounce += vec3(0.95, 0.97, 1.0) * beam * 0.95;
        }
      }
    }
    float shadowVis = 1.0 - clamp(shadowOcc, 0.0, 0.94);

    // Smooth wet road micro-normal (skip expensive far micro-bump noise beyond 36m in mist!)
    float bumpAmp = (vDist < 36.0) ? mix(0.16, 0.018, puddle * uWetness) : 0.0;
    vec3 N = (bumpAmp > 0.001)
      ? normalize(vec3((grain - 0.5) * bumpAmp, 1.0, (noise(worldRoad * vec2(14.0, 9.5) + vec2(3.7, 1.9)) - 0.5) * bumpAmp))
      : vec3(0.0, 1.0, 0.0);
    vec3 V = normalize(uCamPos - vWorldPos);
    float NdotV = max(dot(N, V), 0.0);

    vec3 directLight = studGlow + carLightBounce;
    float rough = mix(0.72, 0.072, wet);
    float a2 = rough * rough * rough * rough;
    int roadLamps = (vDist < 38.0) ? 2 : 1;
    for (int k = 0; k < 2; k++) {
      if (k >= roadLamps) break;
      float lz = (baseIdx + float(k) - 0.5) * lampSpacing + uTunnelScroll;
      float dzL = abs(uCamPos.z - lz);
      float curveLX = uCurve * dzL * dzL * 0.00048;
      float lampGain = (roadLamps == 2) ? 34.0 : 56.0;
      for (int s = 0; s < 2; s++) {
        float lx = curveLX + (s == 0 ? -3.8 : 3.8);
        vec3 lp = vec3(lx, 5.75, lz);
        vec3 toL = lp - vWorldPos;
        float d2 = dot(toL, toL) + 2.2;
        vec3 L = normalize(toL);
        vec3 H = normalize(V + L);
        float NdotL = max(dot(N, L), 0.0);
        float NdotH = max(dot(N, H), 0.0);
        float denom = NdotH * NdotH * (a2 - 1.0) + 1.0;
        float spec = (a2 / max(3.14159 * denom * denom, 0.0008)) * 0.50;
        directLight += (asphalt * 0.72 + vec3(spec) * (0.38 + wet * 1.02)) * uLampColor * (lampGain / d2) * NdotL * shadowVis;
      }
    }

    if (uHeadlightPower > 0.01) {
      vec3 toH = uHeadlightPos - vWorldPos;
      float hDist2 = dot(toH, toH) + 0.7;
      vec3 Lh = normalize(toH);
      vec3 fwd = normalize(vec3(0.0, -0.09, -1.0));
      float cone = smoothstep(0.60, 0.94, dot(-Lh, fwd));
      float NdotL = max(dot(N, Lh), 0.0);
      directLight += (asphalt * 1.45 + vec3(0.30 * wet)) * uHeadlightColor * uHeadlightPower * cone * (46.0 / hDist2) * NdotL * shadowVis;
    }

    vec2 ugDiff = vWorldPos.xz - uUnderglowPos.xz;
    float ugDist2 = dot(ugDiff, ugDiff);
    float ugPool = exp(-ugDist2 * 0.95) * (0.28 + wet * 0.42) * (1.0 - contactCore * 0.85);
    directLight += uUnderglowColor * ugPool * 0.14;

    // Flashing red/blue police strobe reflection pool across the wet asphalt behind you!
    if (dot(uPoliceColor, uPoliceColor) > 0.01) {
      vec2 pDiff = vWorldPos.xz - uPolicePos.xz;
      float pPool = exp(-dot(pDiff, pDiff) * 0.025) * (0.45 + wet * 0.95);
      directLight += uPoliceColor * pPool * 1.85;
    }

    vec3 reflColor = uFogColor * 0.6;
    if (uUsePlanar > 0.5 && uWetness > 0.02) {
      vec2 ndc = (vClipPos.xy / vClipPos.w) * 0.5 + 0.5;
      vec2 distort = vec2(N.x, N.z) * mix(0.034, 0.006, puddle) * (1.0 / (1.0 + vDist * 0.04));
      vec2 rUv = clamp(vec2(ndc.x, 1.0 - ndc.y) + distort, vec2(0.003), vec2(0.997));
      float blurR = mix(0.007, 0.0012, puddle * uWetness);
      // Fast 3-tap diagonal planar blur (40% lower road texture bandwidth!)
      vec3 r0 = texture(uReflTex, rUv).rgb;
      vec3 r1 = texture(uReflTex, clamp(rUv + vec2(blurR, blurR * 1.3), 0.003, 0.997)).rgb;
      vec3 r2 = texture(uReflTex, clamp(rUv - vec2(blurR, blurR * 1.3), 0.003, 0.997)).rgb;
      reflColor = (r0 * 0.50 + (r1 + r2) * 0.25) * mix(0.02, 1.0, shadowVis);
    }

    float fRoad = clamp(1.0 - NdotV, 0.0, 1.0);
    float fRoad2 = fRoad * fRoad;
    float fresnel = 0.06 + 0.94 * (fRoad2 * fRoad2);
    float reflStrength = clamp(fresnel * wet * (0.62 + 0.68 * puddle) * uUsePlanar * (1.0 - contactCore * 0.92), 0.0, 0.91);
    vec3 color = mix(asphalt * uFogColor * 0.56 * shadowVis + directLight * (1.0 - contactCore * 0.65), reflColor * 1.16 + directLight * 0.50, reflStrength);

    float fdR = vDist * uFogDensity;
    float fogFactor = 1.0 - exp(-fdR * fdR * 0.95);
    vec3 fogTint = mix(uFogColor, uLampColor * 0.24 + uFogColor * 0.88, clamp(vDist / 92.0, 0.0, 1.0));
    color = mix(color, fogTint, clamp(fogFactor * 1.12, 0.0, 0.99));

    if (uDirectOut > 0.5) {
      vec3 x = color * 1.15;
      color = sqrt(clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0));
    }
    fragColor = vec4(color, 1.0);
  }`;

  const VOL_VERT = `#version 300 es
  precision highp float;

  layout(location = 0) in vec3 aPos;
  layout(location = 1) in vec3 aNorm;
  layout(location = 2) in vec2 aUv;

  uniform mat4 uModel;
  uniform mat4 uViewProj;
  uniform mat3 uNormalMat;
  uniform float uCurve;
  uniform vec3 uCamPos;

  out vec3 vWorldPos;
  out vec3 vNormal;
  out vec2 vUv;
  out float vDist;

  void main() {
    vec4 wp = uModel * vec4(aPos, 1.0);
    float dz = max(0.0, uCamPos.z - wp.z);
    wp.x += uCurve * dz * dz * 0.00048;
    vWorldPos = wp.xyz;
    vNormal = normalize(uNormalMat * aNorm);
    vUv = aUv;
    vDist = dz;
    gl_Position = uViewProj * wp;
  }`;

  const VOL_FRAG = `#version 300 es
  precision highp float;

  in vec3 vWorldPos;
  in vec3 vNormal;
  in vec2 vUv;
  in float vDist;

  uniform vec3 uCamPos;
  uniform vec3 uBeamColor;
  uniform float uIntensity;
  uniform float uTime;

  out vec4 fragColor;

  void main() {
    vec3 V = normalize(uCamPos - vWorldPos);
    vec3 N = normalize(vNormal);
    float edgeFade = pow(abs(dot(N, V)), 1.6);
    float vertFade = smoothstep(0.0, 0.45, vUv.y) * smoothstep(1.02, 0.72, vUv.y);
    float mist = 0.78 + 0.22 * sin(vWorldPos.y * 1.8 - uTime * 0.9 + vWorldPos.x * 0.7);
    float distFade = smoothstep(2.0, 10.0, vDist) * exp(-vDist * 0.022);
    float alpha = edgeFade * vertFade * mist * distFade * uIntensity;
    fragColor = vec4(uBeamColor * alpha, alpha);
  }`;

  const POST_VERT = `#version 300 es
  precision highp float;
  const vec2 POS[3] = vec2[](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
  out vec2 vUv;
  void main() {
    vec2 p = POS[gl_VertexID];
    vUv = p * 0.5 + 0.5;
    gl_Position = vec4(p, 0.0, 1.0);
  }`;

  const BRIGHT_FRAG = `#version 300 es
  precision highp float;
  in vec2 vUv;
  uniform sampler2D uScene;
  uniform float uThreshold;
  out vec4 fragColor;
  void main() {
    vec3 c = texture(uScene, vUv).rgb;
    float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
    float soft = smoothstep(uThreshold, uThreshold + 0.65, lum);
    fragColor = vec4(c * soft, 1.0);
  }`;

  const BLUR_FRAG = `#version 300 es
  precision highp float;
  in vec2 vUv;
  uniform sampler2D uTex;
  uniform vec2 uDir;
  out vec4 fragColor;
  void main() {
    vec3 res = texture(uTex, vUv).rgb * 0.227027;
    res += texture(uTex, vUv + uDir * 1.384615).rgb * 0.316216;
    res += texture(uTex, vUv - uDir * 1.384615).rgb * 0.316216;
    res += texture(uTex, vUv + uDir * 3.230769).rgb * 0.070270;
    res += texture(uTex, vUv - uDir * 3.230769).rgb * 0.070270;
    fragColor = vec4(res, 1.0);
  }`;

  // Final Composite: FXAA Anti-Aliasing + Multi-Tap Radial/Turn Motion Blur + HDR Neon Bloom + ACES Filmic Tone Mapping
  const COMPOSITE_FRAG = `#version 300 es
  precision highp float;
  in vec2 vUv;
  uniform sampler2D uScene;
  uniform sampler2D uBloom;
  uniform vec2 uTexelSize;
  uniform float uBloomStrength;
  uniform float uExposure;
  uniform float uBoostAmt;
  uniform float uMotionBlur;
  uniform float uTurnSmear;
  uniform float uFlashAmt;
  uniform vec3 uFlashColor;
  uniform float uEnableFXAA;

  out vec4 fragColor;

  vec3 acesFilm(vec3 x) {
    float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
  }

  float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }

  // Crisp FXAA edge smoothing on top of 4x MSAA to eliminate sub-pixel specular/wire aliasing
  vec3 sampleFXAA(vec2 uv) {
    vec3 rgbM  = texture(uScene, uv).rgb;
    vec3 rgbNW = texture(uScene, uv + vec2(-1.0, -1.0) * uTexelSize).rgb;
    vec3 rgbNE = texture(uScene, uv + vec2( 1.0, -1.0) * uTexelSize).rgb;
    vec3 rgbSW = texture(uScene, uv + vec2(-1.0,  1.0) * uTexelSize).rgb;
    vec3 rgbSE = texture(uScene, uv + vec2( 1.0,  1.0) * uTexelSize).rgb;

    float lM = luma(rgbM), lNW = luma(rgbNW), lNE = luma(rgbNE), lSW = luma(rgbSW), lSE = luma(rgbSE);
    float lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE)));
    float lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
    if (lMax - lMin < max(0.0312, lMax * 0.08)) return rgbM;

    vec2 dir;
    dir.x = -((lNW + lNE) - (lSW + lSE));
    dir.y =  ((lNW + lSW) - (lNE + lSE));
    float dirReduce = max((lNW + lNE + lSW + lSE) * 0.03125, 0.0078125);
    float rcpDirMin = 1.0 / (min(abs(dir.x), abs(dir.y)) + dirReduce);
    dir = clamp(dir * rcpDirMin, vec2(-4.0), vec2(4.0)) * uTexelSize;

    vec3 rgbA = 0.5 * (texture(uScene, uv + dir * (1.0/3.0 - 0.5)).rgb + texture(uScene, uv + dir * (2.0/3.0 - 0.5)).rgb);
    vec3 rgbB = rgbA * 0.5 + 0.25 * (texture(uScene, uv + dir * -0.5).rgb + texture(uScene, uv + dir * 0.5).rgb);
    float lB = luma(rgbB);
    return (lB < lMin || lB > lMax) ? rgbA : rgbB;
  }

  void main() {
    vec2 focus = vec2(0.5, 0.53);
    vec2 fromFocus = vUv - focus;
    float dist = length(fromFocus);
    vec4 centerTex = texture(uScene, vUv);
    // Alpha channel mask: 0.0 = player car/cockpit/scooter (100% sharp & clear!), 1.0 = surroundings (motion blurred!)
    float blurMask = centerTex.a;
    float edgeMask = smoothstep(0.08, 0.64, dist) * blurMask;

    // Fast FXAA on sharp areas (always keep player vehicle razor-sharp when FXAA is on!)
    vec3 baseCol = (uEnableFXAA > 0.5 && (uMotionBlur * edgeMask <= 0.16 || blurMask < 0.5)) ? sampleFXAA(vUv) : centerTex.rgb;
    vec3 sceneCol = baseCol;

    if (uMotionBlur > 0.015 && edgeMask > 0.01) {
      vec2 vel = fromFocus * (0.044 * uMotionBlur * edgeMask)
               + vec2(uTurnSmear * 0.014 * uMotionBlur * blurMask, 0.0);
      // 4-tap radial motion blur masked by s.a so the player's car never blurs or bleeds into the surroundings!
      vec4 s1 = texture(uScene, clamp(vUv - vel * 0.30, 0.002, 0.998));
      vec4 s2 = texture(uScene, clamp(vUv - vel * 0.65, 0.002, 0.998));
      vec4 s3 = texture(uScene, clamp(vUv - vel * 1.05, 0.002, 0.998));
      float w0 = 0.34;
      float w1 = 0.27 * s1.a;
      float w2 = 0.22 * s2.a;
      float w3 = 0.17 * s3.a;
      sceneCol = (baseCol * w0 + s1.rgb * w1 + s2.rgb * w2 + s3.rgb * w3) / (w0 + w1 + w2 + w3);
      if (uBoostAmt > 0.04 || uMotionBlur > 0.45) {
        sceneCol.r = mix(sceneCol.r, s1.r, 0.26 * edgeMask * s1.a);
        sceneCol.b = mix(sceneCol.b, s3.b, 0.30 * edgeMask * s3.a);
      }
    }

    vec3 bloomCol = texture(uBloom, vUv).rgb;
    vec3 hdr = sceneCol + bloomCol * uBloomStrength;

    // Cinematic ACES Filmic Tone Mapping + Forza-style micro-contrast & shadow richness
    vec3 mapped = acesFilm(hdr * (uExposure * 1.04));
    mapped = pow(mapped, vec3(1.0 / 2.2));
    // Crisp S-curve micro-contrast + subtle cool shadow / warm highlight split-tone
    float lumaM = dot(mapped, vec3(0.2126, 0.7152, 0.0722));
    vec3 graded = mix(vec3(lumaM), mapped, 1.10);
    graded = graded * graded * (3.0 - 2.0 * graded);
    mapped = mix(mapped, graded, 0.24);

    vec2 center = vUv - 0.5;
    float vig = smoothstep(0.98, 0.24, dot(center, center) * 1.15);
    mapped *= mix(0.72, 1.0, vig);

    mapped = mix(mapped, uFlashColor, clamp(uFlashAmt, 0.0, 0.65));
    fragColor = vec4(mapped, 1.0);
  }`;

  // Live Rearview Mirror Inset Shader (Horizontally Mirrored + ACES Tone Mapping + Subtle Smoked Mirror Tint)
  const MIRROR_FRAG = `#version 300 es
  precision highp float;
  in vec2 vUv;
  uniform sampler2D uMirrorTex;
  uniform float uExposure;
  uniform vec3 uAlertTint;
  uniform float uAlertAmt;
  out vec4 fragColor;

  vec3 acesFilm(vec3 x) {
    float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
  }

  void main() {
    // True optical mirror horizontal flip (left stays left, right stays right!)
    vec2 mUv = vec2(1.0 - vUv.x, vUv.y);
    vec3 col = texture(uMirrorTex, mUv).rgb;
    col = acesFilm(col * uExposure);
    col = pow(col, vec3(1.0 / 2.2));
    // Slight subtle anti-glare mirror glass blue/champagne tint + edge vignette
    vec2 c = vUv - 0.5;
    float vig = smoothstep(0.75, 0.25, dot(c, c) * 1.6);
    col *= mix(0.68, 1.0, vig) * vec3(0.95, 0.97, 1.0);
    // Subtle pulsing red/blue edge glare when cop car is closing in!
    float rim = smoothstep(0.32, 0.52, max(abs(c.x), abs(c.y)));
    col += uAlertTint * rim * uAlertAmt * 0.42;
    fragColor = vec4(col, 1.0);
  }`;

  return {
    PBR_VERT, PBR_FRAG, PBR_FRAG_CLIP, SCREEN_FRAG,
    ROAD_VERT, ROAD_FRAG,
    VOL_VERT, VOL_FRAG,
    POST_VERT, BRIGHT_FRAG, BLUR_FRAG, COMPOSITE_FRAG, MIRROR_FRAG
  };
})();
