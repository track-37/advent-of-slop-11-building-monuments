import * as THREE from 'three';

// World-space GLSL helpers shared by the marble and cloth shaders: a cheap 2D hash, value
// noise and fbm. Patterns are drawn from world position (not UVs) so a 2 ft course is the same
// size everywhere and nothing needs unwrapping.
const NOISE_GLSL = /* glsl */ `
  float hash21(vec2 p){ p = fract(p * vec2(234.34, 435.345)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
  float vnoise(vec2 p){
    vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i); float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0)); float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  float fbm(vec2 p){
    float s = 0.0; float a = 0.5;
    for (int i = 0; i < 4; i++){ s += a * vnoise(p); p *= 2.03; a *= 0.5; }
    return s;
  }
`;

// The white marble sheathing: horizontal bed joints every 2 ft, per-block tint jitter, faint
// veins, vertical weathering streaks, and the 150 ft colour band where Casey's marble differs
// from Mills'. Modulates the standard material's diffuse so PBR lighting/shadows still apply.
export function makeMarble(): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ color: 0xd8d2c6, roughness: 0.8, metalness: 0 });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uCourse = { value: 0.6096 };
    shader.uniforms.uBand = { value: 45.72 };
    shader.uniforms.uBelt = { value: 56.5 };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vWPos;
         uniform float uCourse;
         uniform float uBand;
         uniform float uBelt;
         ${NOISE_GLSL}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         {
           float y = vWPos.y;
           float course = y / uCourse;
           float ci = floor(course);
           float fy = fract(course);
           // Bed joint: darken and narrow toward each course boundary.
           float edge = min(fy, 1.0 - fy);
           float joint = 1.0 - smoothstep(0.0, 0.05, edge);
           // Per-block tint jitter (a block is ~2 ft tall, a few ft wide).
           float h = hash21(vec2(ci, floor((vWPos.x + vWPos.z) * 0.25)));
           vec3 col = diffuseColor.rgb * (0.93 + 0.08 * h);
           // The 150 ft band: Mills' lower marble reads warmer/greyer, Casey's upper whiter.
           float above = smoothstep(uBand - 0.8, uBand + 0.8, y);
           col *= mix(vec3(0.90, 0.87, 0.80), vec3(1.04, 1.05, 1.07), above);
           // A thin third-marble line exactly at the band.
           col *= 1.0 - 0.22 * (1.0 - smoothstep(0.0, 0.4, abs(y - uBand)));
           // The brown-streaked Massachusetts belt one-third of the way up.
           float belt = 1.0 - smoothstep(1.2, 2.6, abs(y - uBelt));
           col = mix(col, col * vec3(0.82, 0.72, 0.60), belt * 0.8);
           // Veins, mottling and vertical weathering streaks.
           col *= 0.94 + 0.10 * fbm(vWPos.xz * 0.5 + vec2(0.0, y * 0.15));
           col *= 0.93 + 0.10 * fbm(vec2(vWPos.x * 1.4 + vWPos.z * 1.4, y * 0.10));
           col *= 0.95 + 0.08 * fbm(vec2((vWPos.x + vWPos.z) * 2.2, y * 0.06));
           // Bed joints darken.
           col *= 1.0 - 0.22 * joint;
           diffuseColor.rgb = col;
         }`,
      );
  };
  return mat;
}

// The green studio cloth: a seamless sweep. Gentle fbm shading so it is not a flat vector green.
export function makeCloth(): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ color: 0x2e6b3f, roughness: 1, metalness: 0 });
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vWPos;\n${NOISE_GLSL}`)
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         {
           float n = fbm(vWPos.xz * 0.05);
           diffuseColor.rgb *= 0.92 + 0.14 * n;
         }`,
      );
  };
  return mat;
}

// Grass on the hill: noise-mottled green.
export function makeGrass(): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ color: 0x4a7d3a, roughness: 1, metalness: 0 });
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vWPos;\n${NOISE_GLSL}`)
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         {
           float n = fbm(vWPos.xz * 0.6);
           float m = fbm(vWPos.xz * 0.08);
           diffuseColor.rgb *= 0.85 + 0.20 * n + 0.10 * m;
         }`,
      );
  };
  return mat;
}