/*
 * Adapted from OriginKit Morph Solid:
 * https://www.originkit.dev/components/morph-solid
 * The distance field, rotation and reflected-room renderer drive product forms.
 */
export const vertexShader = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition * .5 + .5;
  gl_Position = vec4(aPosition, 0., 1.);
}
`;

export const productShader = `
precision highp float;
varying vec2 vUv;
uniform vec2 uResolution;
uniform vec2 uPosition;
uniform vec3 uRotation;
uniform float uForm;
uniform float uZoom;

mat3 rotY(float a) {
  float c = cos(a), s = sin(a);
  return mat3(c, 0., -s, 0., 1., 0., s, 0., c);
}
mat3 rotX(float a) {
  float c = cos(a), s = sin(a);
  return mat3(1., 0., 0., 0., c, s, 0., -s, c);
}
mat3 rotZ(float a) {
  float c = cos(a), s = sin(a);
  return mat3(c, s, 0., -s, c, 0., 0., 0., 1.);
}

float box(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b;
  return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r;
}
float disc(vec3 p, float radius, float halfLength, float r) {
  vec2 q = vec2(length(p.xy) - radius, abs(p.z) - halfLength);
  return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r;
}
vec2 closest(vec2 a, vec2 b) { return a.x < b.x ? a : b; }

// Material IDs: painted metal, cushion, highlight trim, perforated grille.
vec2 headphones(vec3 p) {
  float arc = length(vec2(length(p.xy - vec2(0., -.065)) - .69, p.z * 1.38)) - .058;
  vec2 result = vec2(max(arc, -.12 - p.y), 0.);
  float pad = box(vec3(length(p.xy - vec2(0., -.067)) - .635, p.z, 0.), vec3(.027, .080, 1.), .034);
  result = closest(result, vec2(max(pad, .285 - p.y), 1.));

  vec3 q = vec3(abs(p.x), p.y, p.z);
  result = closest(result, vec2(box(rotZ(-.12) * (q - vec3(.681, -.219, 0.)), vec3(.033, .17, .059), .03), 2.));
  q = rotY(.15) * rotZ(-.17) * (q - vec3(.662, -.445, .015));
  vec3 cup = vec3(q.z, q.y * .86, q.x);
  result = closest(result, vec2(disc(cup - vec3(0., 0., .038), .205, .063, .036), 0.));
  result = closest(result, vec2(disc(cup - vec3(0., 0., .112), .193, .012, .026), 2.));
  result = closest(result, vec2(disc(cup - vec3(0., 0., .143), .156, .008, .021), 0.));
  float cushion = disc(cup + vec3(0., 0., .089), .188, .059, .044);
  cushion = max(cushion, -(length(cup.xy) - .122));
  result = closest(result, vec2(cushion, 1.));
  result = closest(result, vec2(disc(cup + vec3(0., 0., .077), .127, .013, .013), 1.));
  return result;
}
vec2 speaker(vec3 p) {
  vec2 body = vec2(box(p, vec3(.52, .285, .182), .107), 0.);
  body = closest(body, vec2(box(p - vec3(0., 0., .205), vec3(.491, .253, .021), .074), 1.));
  body = closest(body, vec2(box(p - vec3(0., 0., .245), vec3(.477, .238, .017), .056), 3.));
  for (int i = 0; i < 3; i++) {
    float x = float(i - 1) * .14;
    body = closest(body, vec2(box(p - vec3(x, .385, -.035), vec3(.033, .009, .025), .009), 2.));
  }
  return body;
}
vec2 abstractForm(vec3 p) {
  vec2 q = vec2(length(p.xy) - .52, p.z);
  float ring = length(q) - .218;
  float groove = abs(sin(atan(p.y, p.x) * 8. + p.z * 7.));
  return vec2(ring + groove * .018, 0.);
}
vec2 map(vec3 p) {
  if (uForm < .5) return headphones(p);
  if (uForm < 1.5) return speaker(p);
  return abstractForm(p);
}

vec3 normalAt(vec3 p) {
  // Four distance queries approximate the normal of the implicit surface.
  const float e = .002;
  vec2 k = vec2(1., -1.);
  return normalize(k.xyy * map(p + k.xyy * e).x + k.yyx * map(p + k.yyx * e).x
     + k.yxy * map(p + k.yxy * e).x + k.xxx * map(p + k.xxx * e).x);
}

vec3 room(vec3 dir) {
  vec3 base = mix(vec3(.045,.030,.076), vec3(.33,.25,.64), clamp(dir.y * .5 + .5, 0., 1.));
  float key = pow(max(dot(dir, normalize(vec3(-.58,.64,.58))), 0.), 24.);
  float strip = pow(max(dot(dir, normalize(vec3(.82,-.18,.51))), 0.), 13.);
  return base + vec3(.95,.88,1.) * key * 2.2 + vec3(.57,.41,1.) * strip * .85;
}

void main() {
  float aspect = uResolution.x / uResolution.y;
  vec2 uv = (vUv - .5) * vec2(aspect, 1.);
  vec3 eye = vec3(0., 0., 3.5);
  vec3 ray = normalize(vec3(uv / uZoom, -1.9));
  mat3 rotation = rotX(uRotation.x) * rotY(uRotation.y) * rotZ(uRotation.z);
  vec3 origin = rotation * (eye - vec3(uPosition, 0.));
  vec3 direction = rotation * ray;

  // Skip rays outside a bounding sphere and march only inside the shape's volume.
  float b = dot(origin, direction);
  float c = dot(origin, origin) - 1.16;
  float h = b*b - c;
  if (h < 0.) discard;
  float end = -b + sqrt(h);
  float t = max(0., -b - sqrt(h));
  vec2 material = vec2(0.);
  bool hit = false;
  for (int i = 0; i < 76; i++) {
    material = map(origin + direction * t);
    if (material.x < .00125) { hit = true; break; }
    t += material.x * .77;
    if (t > end) break;
  }
  if (!hit) discard;

  vec3 p = origin + direction * t;
  vec3 n = normalAt(p) * rotation;
  vec3 v = -ray;
  vec3 light = normalize(vec3(-.55,.72,.72));
  float diffuse = max(0., dot(n,light));
  float fresnel = pow(1. - max(dot(n,v),0.), 4.);
  vec3 reflected = room(reflect(-v,n));
  vec3 tint = mix(vec3(.27,.16,.54), vec3(.30,.39,.36), step(.5, uForm) * (1. - step(1.5,uForm)));
  vec3 col = tint * (.32 + diffuse * .87) + reflected * (.27 + fresnel * .70);
  if (material.y > .5 && material.y < 1.5) {
    col = vec3(.050,.044,.070) * (.5 + diffuse) + reflected * (.11 + fresnel * .33);
  } else if (material.y > 2.5) {
    vec2 cell = fract(vec2(p.x, p.y) * 71.) - .5;
    float grille = smoothstep(.12, .30, length(cell));
    col = vec3(.13,.16,.16) * (.25 + grille * .75) * (.6 + diffuse) + reflected * (.07 + fresnel * .24);
  } else if (material.y > 1.5) {
    col = vec3(.12,.12,.16) * diffuse + reflected * (.59 + fresnel * .51);
  }
  float sheen = pow(max(dot(n, normalize(light + v)), 0.), 34.);
  col += sheen * vec3(.51,.45,.66);
  col += fresnel * vec3(.18,.08,.28);
  gl_FragColor = vec4(pow(clamp(col, 0., 1.), vec3(.87)), 1.);
}
`;
