import * as THREE from "three";

/**
 * 1. Volumetric Atmospheric Backdrop Dome Shader
 * Smoothly blends deep obsidian, navy, chrome, or warm atelier skies with
 * procedural animated FBM mist and subtle horizon glow.
 */
export function createBackdropMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uTransition: { value: 0 },
      uColorTop: { value: new THREE.Color("#060b14") },
      uColorBottom: { value: new THREE.Color("#0d1d34") },
      uAccent: { value: new THREE.Color("#d95543") },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uScroll;
      uniform float uTransition;
      uniform vec3 uColorTop;
      uniform vec3 uColorBottom;
      uniform vec3 uAccent;
      varying vec3 vWorldPos;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.02;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);

        vec3 base = mix(uColorBottom, uColorTop, smoothstep(0.18, 0.85, h));

        // Animated atmospheric plasma veil
        vec2 nUv = vec2(dir.x * 2.1 + dir.z * 1.4, dir.y * 2.6) + vec2(uTime * 0.025, -uScroll * 0.45);
        float mist = fbm(nUv);
        float mist2 = fbm(nUv * 1.9 - vec2(uTime * 0.04, 0.0));
        float veil = smoothstep(0.32, 0.85, mist * 0.65 + mist2 * 0.35);

        // Horizon glow band
        float horizon = exp(-pow(abs(dir.y + 0.04) * 5.2, 2.0));
        vec3 color = base;
        color += uColorBottom * veil * 0.42;
        color += uAccent * horizon * (0.14 + uTransition * 0.25 + sin(uTime * 0.6) * 0.02);

        // Subtle transition shimmer pulse
        float wave = sin(length(dir.xy) * 10.0 - uTime * 3.0) * 0.5 + 0.5;
        color += uAccent * wave * uTransition * 0.1;

        gl_FragColor = vec4(color, 1.0);
      }
    `,
  });
}

/**
 * 2. Architectural Infinite Reflective Grid Floor Shader
 */
export function createFloorGridMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uBaseColor: { value: new THREE.Color("#070b12") },
      uLineColor: { value: new THREE.Color("#3b5578") },
      uAccent: { value: new THREE.Color("#d95543") },
      uTransition: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uBaseColor;
      uniform vec3 uLineColor;
      uniform vec3 uAccent;
      uniform float uTransition;
      varying vec3 vWorldPos;

      float gridLine(vec2 coord, float scale, float thickness) {
        vec2 g = abs(fract(coord / scale - 0.5) - 0.5) / fwidth(coord / scale);
        float line = min(g.x, g.y);
        return 1.0 - min(line / thickness, 1.0);
      }

      void main() {
        vec2 p = vWorldPos.xz;
        float minor = gridLine(p, 1.5, 1.0) * 0.25;
        float major = gridLine(p, 6.0, 1.3) * 0.55;

        // Subtle pulse ring moving along the Z corridor
        float pulse = exp(-pow(mod(vWorldPos.z + uTime * 3.8, 36.0) - 18.0, 2.0) * 0.08);

        // Distance fade
        float distFade = exp(-length(p * vec2(0.032, 0.011)) * 1.45);
        vec3 col = mix(uBaseColor, uLineColor, minor + major);
        col += uAccent * (major * pulse * 0.45 + uTransition * major * 0.35);

        // Soft glowing plinth anchor rings along each chamber center
        float ringZ = 0.0;
        float r1 = exp(-pow(abs(length(p - vec2(0.0, 0.0)) - 2.3), 2.0) * 28.0);
        float r2 = exp(-pow(abs(length(p - vec2(0.0, -34.0)) - 2.6), 2.0) * 24.0);
        float r3 = exp(-pow(abs(length(p - vec2(0.0, -54.0)) - 6.8), 2.0) * 14.0);
        col += uAccent * (r1 + r2 + r3) * 0.55;

        float alpha = clamp((0.68 + minor + major) * distFade, 0.0, 0.92);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

/**
 * 3. 3D Portal Gate Shader (Concentric Energy & Ripple Veil)
 */
export function createPortalShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPulse: { value: 0 },
      uColorPrimary: { value: new THREE.Color("#d95543") },
      uColorSecondary: { value: new THREE.Color("#79a7e0") },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uPulse;
      uniform vec3 uColorPrimary;
      uniform vec3 uColorSecondary;
      varying vec2 vUv;

      void main() {
        vec2 centered = vUv * 2.0 - 1.0;
        float r = length(centered);
        float angle = atan(centered.y, centered.x);

        float edgeRing = exp(-pow((r - 0.86) * 14.0, 2.0));
        float innerRing = exp(-pow((r - 0.64 - sin(uTime * 1.4 + angle * 3.0) * 0.03) * 22.0, 2.0));
        float ripple = sin(r * 22.0 - uTime * 3.2) * 0.5 + 0.5;
        float mask = smoothstep(0.98, 0.72, r) * smoothstep(0.18, 0.65, r);

        vec3 col = mix(uColorSecondary, uColorPrimary, ripple * 0.65 + uPulse * 0.35);
        float alpha = (edgeRing * 0.75 + innerRing * 0.32 + mask * ripple * 0.14) * (0.55 + uPulse * 0.75);
        if (r > 1.0) alpha = 0.0;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
      }
    `,
  });
}

/**
 * 4. Volumetric Skylight God-Ray Beam Shader
 */
export function createLightBeamMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color("#b8cff0") },
      uOpacity: { value: 0.12 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;

      void main() {
        float fresnel = pow(abs(dot(vNormal, vViewDir)), 1.7);
        float verticalFade = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.55, vUv.y);
        float flicker = 0.92 + sin(uTime * 1.1 + vUv.y * 5.0) * 0.08;
        float alpha = fresnel * verticalFade * uOpacity * flicker;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });
}
