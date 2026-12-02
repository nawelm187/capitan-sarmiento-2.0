// Materiales de los edificios dibujados con código (sin imágenes: pesan casi nada y no hay problemas de licencia).
//  · Paredes rojizas  → ladrillo a la vista (hiladas, juntas y variación de ladrillo por ladrillo)
//  · Demás paredes    → revoque con grano suave y zócalo un poco más oscuro (humedad)
//  · Techos inclinados → chapa acanalada
//  · Techos planos     → membrana / cemento con grano
// El detalle se desvanece con la distancia, así que de lejos no titila y no cuesta nada.
// Para apagarlo: agregá ?materiales=0 a la dirección.

export const GLSL_HELPERS = /* glsl */ `
varying vec3 vMP;
varying vec3 vMN;
float mtHash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float mtNoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mtHash(i), mtHash(i + vec2(1.0, 0.0)), f.x), mix(mtHash(i + vec2(0.0, 1.0)), mtHash(i + vec2(1.0, 1.0)), f.x), f.y);
}
vec3 mtMaterial(vec3 base, vec3 P, vec3 N, vec3 cam) {
  float near = 1.0 - smoothstep(70.0, 240.0, length(P - cam));
  if (near < 0.01) return base;
  vec3 n = normalize(N);
  if (abs(n.y) < 0.3) {
    float u = abs(n.x) > abs(n.z) ? P.z : P.x;
    float v = P.y;
    bool warm = (base.r - base.b) > 0.16 && base.r > base.g * 1.08;
    if (warm) {
      float ch = 0.28;
      float bl = 0.62;
      float row = floor(v / ch);
      float uu = u / bl + mod(row, 2.0) * 0.5;
      vec2 f = vec2(fract(uu), fract(v / ch));
      float id = mtHash(vec2(floor(uu), row));
      float dm = min(min(f.x, 1.0 - f.x) * bl, min(f.y, 1.0 - f.y) * ch);
      float mortar = 1.0 - smoothstep(0.012, 0.032, dm);
      vec3 brick = base * (0.84 + 0.30 * id);
      vec3 junta = vec3(0.74, 0.70, 0.64);
      return mix(base, mix(brick, junta, mortar * 0.85), near);
    }
    float g = mtNoise(vec2(u, v) * 9.0) * 0.6 + mtNoise(vec2(u, v) * 31.0) * 0.4;
    float hum = mix(0.88, 1.0, smoothstep(0.0, 0.9, v));
    vec3 rev = base * (1.0 + (g - 0.5) * 0.10) * hum;
    return mix(base, rev, near);
  }
  if (n.y < 0.93) {
    vec2 dir = normalize(n.xz + vec2(1e-5));
    vec2 perp = vec2(-dir.y, dir.x);
    float w = dot(P.xz, perp);
    float rib = 0.5 + 0.5 * sin(w * 28.0);
    vec3 chapa = base * (0.88 + 0.16 * rib);
    return mix(base, chapa, near);
  }
  float g = mtNoise(P.xz * 5.0) * 0.6 + mtNoise(P.xz * 19.0) * 0.4;
  return mix(base, base * (1.0 + (g - 0.5) * 0.12), near);
}
`;

export function aplicarMateriales(material) {
  try { if (new URLSearchParams(location.search).get('materiales') === '0') return material; } catch { /* sin location */ }
  material.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMP;\nvarying vec3 vMN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMP = position;\nvMN = normal;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + GLSL_HELPERS)
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mtMaterial(diffuseColor.rgb, vMP, vMN, cameraPosition);');
  };
  material.customProgramCacheKey = () => 'materiales-v1';
  material.needsUpdate = true;
  return material;
}
