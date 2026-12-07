// projects/red-nails/node-three-shim.mjs
// Deterministic Node Three.js + Canvas2D shim with REAL 4x4 3D Euclidean & perspective projection math
// (`Euler`, `Quaternion`, `Matrix4.compose/multiplyMatrices/invert/lookAt/makePerspective`, `Object3D.updateMatrixWorld`,
// `Vector3.applyMatrix4/project`) so `check-dof.mjs` and `verify.mjs` evaluate the exact same 3D world positions,
// camera depths, screen bounding boxes, and `PaperPost` Circle-of-Confusion (`cocPx`) values as Chrome WebGL.

import * as mod from 'node:module';

let installed = false;

export function installNodeThreeEnvironment() {
  if (installed) return;
  installed = true;

  const papercraftRoot = new URL('./papercraft/', import.meta.url).href;
  mod.registerHooks({
    resolve(specifier, context, nextResolve) {
      if (specifier === 'three') return { url: 'virtual:///three-real-math.mjs', shortCircuit: true };
      if (specifier.startsWith('papercraft/')) {
        return { url: new URL(specifier.slice('papercraft/'.length), papercraftRoot).href, shortCircuit: true };
      }
      return nextResolve(specifier, context);
    },
    load(url, context, nextLoad) {
      if (url === 'virtual:///three-real-math.mjs') {
        return {
          format: 'module',
          shortCircuit: true,
          source: THREE_REAL_MATH_SOURCE,
        };
      }
      return nextLoad(url, context);
    },
  });

  globalThis.Path2D = class Path2D { moveTo(){} lineTo(){} arc(){} ellipse(){} rect(){} closePath(){} };
  const makeMockCanvas = (w = 64, h = 64) => {
    const ctx = {
      fillStyle: '#efe6d2', strokeStyle: '#000', globalAlpha: 1, globalCompositeOperation: 'source-over',
      lineWidth: 1, lineCap: 'round', lineJoin: 'round', font: '16px serif', textAlign: 'center', textBaseline: 'alphabetic',
      save(){}, restore(){}, setTransform(){}, translate(){}, rotate(){}, scale(){}, clearRect(){},
      beginPath(){}, moveTo(){}, lineTo(){}, arc(){}, ellipse(){}, quadraticCurveTo(){}, bezierCurveTo(){}, rect(){}, roundRect(){}, closePath(){},
      clip(){}, fill(){}, stroke(){}, fillRect(){}, strokeRect(){}, setLineDash(){}, drawImage(){}, fillText(){},
      measureText(str){ return { width: [...String(str)].length * 24 }; },
      createLinearGradient(){ return { addColorStop(){} }; },
      createRadialGradient(){ return { addColorStop(){} }; },
      createPattern(){ return {}; },
      createImageData(iw, ih){ return { width: iw, height: ih, data: new Uint8ClampedArray(iw * ih * 4) }; },
      getImageData(x, y, iw, ih){
        const sub = new Uint8ClampedArray(iw * ih * 4);
        const x0 = Math.max(2, Math.floor(iw * 0.25)), x1 = Math.min(iw - 2, Math.ceil(iw * 0.75));
        const y0 = Math.max(2, Math.floor(ih * 0.2)),  y1 = Math.min(ih - 2, Math.ceil(ih * 0.85));
        for (let py = y0; py < y1; py++) {
          for (let px = x0; px < x1; px++) {
            const i = (py * iw + px) * 4;
            sub[i] = 230; sub[i + 1] = 220; sub[i + 2] = 205; sub[i + 3] = 255;
          }
        }
        return { width: iw, height: ih, data: sub };
      },
      putImageData(){},
    };
    return {
      style: {},
      addEventListener(){},
      get width(){ return w; }, set width(nw){ w = Math.max(1, nw); },
      get height(){ return h; }, set height(nh){ h = Math.max(1, nh); },
      getContext(){ return ctx; },
    };
  };

  globalThis.window = globalThis;
  globalThis.innerWidth = 1920;
  globalThis.innerHeight = 1080;
  globalThis.devicePixelRatio = 1;
  globalThis.addEventListener = () => {};
  globalThis.document = {
    hidden: false,
    body: { appendChild(){} },
    getElementById: () => null,
    addEventListener(){},
    createElement: (tag) => (tag === 'canvas' ? makeMockCanvas(64, 64) : { style: {}, appendChild(){}, remove(){} }),
  };
}

const THREE_REAL_MATH_SOURCE = `
export const FrontSide = 0, BackSide = 1, DoubleSide = 2, SRGBColorSpace = 'srgb', RepeatWrapping = 1000, ClampToEdgeWrapping = 1001;
export const BasicShadowMap = 0, NoToneMapping = 0, HalfFloatType = 1016, LinearFilter = 1006, NearestFilter = 1003;
export const LinearSRGBColorSpace = 'srgb-linear', RGBADepthPacking = 3201, NormalBlending = 1, AdditiveBlending = 2;
export const ShaderChunk = {
  lights_fragment_begin: 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadows[ i ].shadowMapSize, directionalLightShadows[ i ].shadowIntensity, directionalLightShadows[ i ].shadowBias, directionalLightShadows[ i ].shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;',
  shadowmap_pars_fragment: '#ifdef USE_SHADOWMAP\\nfloat getShadow( sampler2D shadowMap ) { float depth = texture2D( shadowMap, shadowCoord.xy ).r; return 1.0; }\\n#endif'
};
export const MathUtils = {
  degToRad: (d) => d * Math.PI / 180,
  radToDeg: (r) => r * 180 / Math.PI,
  clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
  lerp: (a, b, t) => a + (b - a) * t,
};

export class Vector2 {
  constructor(x = 0, y = 0) { this.x = x; this.y = y; }
  set(x, y) { this.x = x; this.y = y; return this; }
  copy(v) { this.x = v.x; this.y = v.y; return this; }
  lengthSq() { return this.x * this.x + this.y * this.y; }
  length() { return Math.hypot(this.x, this.y); }
}

export class Vector3 {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
  setY(y) { this.y = y; return this; }
  setScalar(s) { this.x = s; this.y = s; this.z = s; return this; }
  copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
  clone() { return new Vector3(this.x, this.y, this.z); }
  add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }
  sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }
  dot(v) { return this.x * v.x + this.y * v.y + this.z * v.z; }
  subVectors(a, b) { this.x = a.x - b.x; this.y = a.y - b.y; this.z = a.z - b.z; return this; }
  crossVectors(a, b) {
    const ax = a.x, ay = a.y, az = a.z, bx = b.x, by = b.y, bz = b.z;
    this.x = ay * bz - az * by; this.y = az * bx - ax * bz; this.z = ax * by - ay * bx;
    return this;
  }
  addScaledVector(v, s) { this.x += v.x * s; this.y += v.y * s; this.z += v.z * s; return this; }
  multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }
  divideScalar(s) { return this.multiplyScalar(1 / (s || 1)); }
  lerp(v, k) { this.x += (v.x - this.x) * k; this.y += (v.y - this.y) * k; this.z += (v.z - this.z) * k; return this; }
  lerpVectors(a, b, k) { this.x = a.x + (b.x - a.x) * k; this.y = a.y + (b.y - a.y) * k; this.z = a.z + (b.z - a.z) * k; return this; }
  length() { return Math.hypot(this.x, this.y, this.z); }
  normalize() { return this.divideScalar(this.length() || 1); }
  distanceTo(v) { return Math.hypot(this.x - v.x, this.y - v.y, this.z - v.z); }
  applyAxisAngle(axis, angle) {
    const c = Math.cos(angle), s = Math.sin(angle), t = 1 - c;
    const x = this.x, y = this.y, z = this.z, ax = axis.x, ay = axis.y, az = axis.z;
    const dot = ax * x + ay * y + az * z;
    this.x = x * c + (ay * z - az * y) * s + ax * dot * t;
    this.y = y * c + (az * x - ax * z) * s + ay * dot * t;
    this.z = z * c + (ax * y - ay * x) * s + az * dot * t;
    return this;
  }
  applyQuaternion(q) {
    const x = this.x, y = this.y, z = this.z, qx = q.x, qy = q.y, qz = q.z, qw = q.w;
    const ix = qw * x + qy * z - qz * y;
    const iy = qw * y + qz * x - qx * z;
    const iz = qw * z + qx * y - qy * x;
    const iw = -qx * x - qy * y - qz * z;
    this.x = ix * qw + iw * -qx + iy * -qz - iz * -qy;
    this.y = iy * qw + iw * -qy + iz * -qx - ix * -qz;
    this.z = iz * qw + iw * -qz + ix * -qy - iy * -qx;
    return this;
  }
  applyMatrix4(m) {
    const x = this.x, y = this.y, z = this.z, e = m.elements;
    const w = 1 / ((e[3] * x + e[7] * y + e[11] * z + e[15]) || 1);
    this.x = (e[0] * x + e[4] * y + e[8] * z + e[12]) * w;
    this.y = (e[1] * x + e[5] * y + e[9] * z + e[13]) * w;
    this.z = (e[2] * x + e[6] * y + e[10] * z + e[14]) * w;
    return this;
  }
  transformDirection(m) {
    const x = this.x, y = this.y, z = this.z, e = m.elements;
    this.x = e[0] * x + e[4] * y + e[8] * z;
    this.y = e[1] * x + e[5] * y + e[9] * z;
    this.z = e[2] * x + e[6] * y + e[10] * z;
    return this.normalize();
  }
  setFromMatrixPosition(m) {
    const e = m.elements;
    this.x = e[12]; this.y = e[13]; this.z = e[14];
    return this;
  }
  project(camera) {
    return this.applyMatrix4(camera.matrixWorldInverse).applyMatrix4(camera.projectionMatrix);
  }
}

export class Vector4 {
  constructor(x = 0, y = 0, z = 0, w = 0) { this.x = x; this.y = y; this.z = z; this.w = w; }
  set(x, y, z, w) { this.x = x; this.y = y; this.z = z; this.w = w; return this; }
}

export class Euler {
  constructor(x = 0, y = 0, z = 0, order = 'XYZ') { this.x = x; this.y = y; this.z = z; this.order = order; }
  set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
}

export class Quaternion {
  constructor(x = 0, y = 0, z = 0, w = 1) { this.x = x; this.y = y; this.z = z; this.w = w; }
  setFromEuler(euler) {
    const c1 = Math.cos(euler.x * 0.5), c2 = Math.cos(euler.y * 0.5), c3 = Math.cos(euler.z * 0.5);
    const s1 = Math.sin(euler.x * 0.5), s2 = Math.sin(euler.y * 0.5), s3 = Math.sin(euler.z * 0.5);
    // XYZ intrinsic Euler order (Three.js default)
    this.x = s1 * c2 * c3 + c1 * s2 * s3;
    this.y = c1 * s2 * c3 - s1 * c2 * s3;
    this.z = c1 * c2 * s3 + s1 * s2 * c3;
    this.w = c1 * c2 * c3 - s1 * s2 * s3;
    return this;
  }
  setFromRotationMatrix(m) {
    const te = m.elements, m11 = te[0], m12 = te[4], m13 = te[8], m21 = te[1], m22 = te[5], m23 = te[9], m31 = te[2], m32 = te[6], m33 = te[10];
    const trace = m11 + m22 + m33;
    if (trace > 0) {
      const s = 0.5 / Math.sqrt(trace + 1.0);
      this.w = 0.25 / s; this.x = (m32 - m23) * s; this.y = (m13 - m31) * s; this.z = (m21 - m12) * s;
    } else if (m11 > m22 && m11 > m33) {
      const s = 2.0 * Math.sqrt(1.0 + m11 - m22 - m33);
      this.w = (m32 - m23) / s; this.x = 0.25 * s; this.y = (m12 + m21) / s; this.z = (m13 + m31) / s;
    } else if (m22 > m33) {
      const s = 2.0 * Math.sqrt(1.0 + m22 - m11 - m33);
      this.w = (m13 - m31) / s; this.x = (m12 + m21) / s; this.y = 0.25 * s; this.z = (m23 + m32) / s;
    } else {
      const s = 2.0 * Math.sqrt(1.0 + m33 - m11 - m22);
      this.w = (m21 - m12) / s; this.x = (m13 + m31) / s; this.y = (m23 + m32) / s; this.z = 0.25 * s;
    }
    return this;
  }
  setFromAxisAngle(axis, angle) {
    const half = angle * 0.5, s = Math.sin(half);
    this.x = axis.x * s; this.y = axis.y * s; this.z = axis.z * s; this.w = Math.cos(half);
    return this;
  }
  multiply(q) {
    const ax = this.x, ay = this.y, az = this.z, aw = this.w, bx = q.x, by = q.y, bz = q.z, bw = q.w;
    this.x = ax * bw + aw * bx + ay * bz - az * by;
    this.y = ay * bw + aw * by + az * bx - ax * bz;
    this.z = az * bw + aw * bz + ax * by - ay * bx;
    this.w = aw * bw - ax * bx - ay * by - az * bz;
    return this;
  }
}

export class Matrix4 {
  constructor() { this.elements = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]); }
  identity() { this.elements.set([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]); return this; }
  copy(m) { this.elements.set(m.elements); return this; }
  clone() { return new Matrix4().copy(this); }
  compose(pos, quat, scale) {
    const te = this.elements;
    const x = quat.x, y = quat.y, z = quat.z, w = quat.w;
    const x2 = x + x, y2 = y + y, z2 = z + z;
    const xx = x * x2, xy = x * y2, xz = x * z2;
    const yy = y * y2, yz = y * z2, zz = z * z2;
    const wx = w * x2, wy = w * y2, wz = w * z2;
    const sx = scale.x, sy = scale.y, sz = scale.z;
    te[0] = (1 - (yy + zz)) * sx; te[1] = (xy + wz) * sx;       te[2] = (xz - wy) * sx;       te[3] = 0;
    te[4] = (xy - wz) * sy;       te[5] = (1 - (xx + zz)) * sy; te[6] = (yz + wx) * sy;       te[7] = 0;
    te[8] = (xz + wy) * sz;       te[9] = (yz - wx) * sz;       te[10] = (1 - (xx + yy)) * sz; te[11] = 0;
    te[12] = pos.x;               te[13] = pos.y;               te[14] = pos.z;               te[15] = 1;
    return this;
  }
  multiplyMatrices(a, b) {
    const ae = a.elements, be = b.elements, te = this.elements;
    const a11 = ae[0], a12 = ae[4], a13 = ae[8], a14 = ae[12];
    const a21 = ae[1], a22 = ae[5], a23 = ae[9], a24 = ae[13];
    const a31 = ae[2], a32 = ae[6], a33 = ae[10], a34 = ae[14];
    const a41 = ae[3], a42 = ae[7], a43 = ae[11], a44 = ae[15];
    const b11 = be[0], b12 = be[4], b13 = be[8], b14 = be[12];
    const b21 = be[1], b22 = be[5], b23 = be[9], b24 = be[13];
    const b31 = be[2], b32 = be[6], b33 = be[10], b34 = be[14];
    const b41 = be[3], b42 = be[7], b43 = be[11], b44 = be[15];
    te[0] = a11*b11 + a12*b21 + a13*b31 + a14*b41; te[4] = a11*b12 + a12*b22 + a13*b32 + a14*b42;
    te[8] = a11*b13 + a12*b23 + a13*b33 + a14*b43; te[12]= a11*b14 + a12*b24 + a13*b34 + a14*b44;
    te[1] = a21*b11 + a22*b21 + a23*b31 + a24*b41; te[5] = a21*b12 + a22*b22 + a23*b32 + a24*b42;
    te[9] = a21*b13 + a22*b23 + a23*b33 + a24*b43; te[13]= a21*b14 + a22*b24 + a23*b34 + a24*b44;
    te[2] = a31*b11 + a32*b21 + a33*b31 + a34*b41; te[6] = a31*b12 + a32*b22 + a33*b32 + a34*b42;
    te[10]= a31*b13 + a32*b23 + a33*b33 + a34*b43; te[14]= a31*b14 + a32*b24 + a33*b34 + a34*b44;
    te[3] = a41*b11 + a42*b21 + a43*b31 + a44*b41; te[7] = a41*b12 + a42*b22 + a43*b32 + a44*b42;
    te[11]= a41*b13 + a42*b23 + a43*b33 + a44*b43; te[15]= a41*b14 + a42*b24 + a43*b34 + a44*b44;
    return this;
  }
  lookAt(eye, target, up) {
    const te = this.elements;
    let zx = eye.x - target.x, zy = eye.y - target.y, zz = eye.z - target.z;
    let zl = Math.hypot(zx, zy, zz);
    if (zl === 0) { zz = 1; } else { zx /= zl; zy /= zl; zz /= zl; }
    let xx = up.y * zz - up.z * zy, xy = up.z * zx - up.x * zz, xz = up.x * zy - up.y * zx;
    let xl = Math.hypot(xx, xy, xz);
    if (xl === 0) { xx = 1; } else { xx /= xl; xy /= xl; xz /= xl; }
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    te[0] = xx; te[4] = yx; te[8]  = zx;
    te[1] = xy; te[5] = yy; te[9]  = zy;
    te[2] = xz; te[6] = yz; te[10] = zz;
    return this;
  }
  makePerspective(left, right, top, bottom, near, far) {
    const te = this.elements;
    const x = 2 * near / (right - left), y = 2 * near / (top - bottom);
    const a = (right + left) / (right - left), b = (top + bottom) / (top - bottom);
    const c = -(far + near) / (far - near), d = -2 * far * near / (far - near);
    te[0] = x; te[4] = 0; te[8] = a;  te[12] = 0;
    te[1] = 0; te[5] = y; te[9] = b;  te[13] = 0;
    te[2] = 0; te[6] = 0; te[10] = c; te[14] = d;
    te[3] = 0; te[7] = 0; te[11] = -1; te[15] = 0;
    return this;
  }
  invert() {
    const te = this.elements;
    const n11 = te[0], n21 = te[1], n31 = te[2], n41 = te[3],
          n12 = te[4], n22 = te[5], n32 = te[6], n42 = te[7],
          n13 = te[8], n23 = te[9], n33 = te[10], n43 = te[11],
          n14 = te[12], n24 = te[13], n34 = te[14], n44 = te[15];
    const t11 = n23*n34*n42 - n24*n33*n42 + n24*n32*n43 - n22*n34*n43 - n23*n32*n44 + n22*n33*n44;
    const t12 = n14*n33*n42 - n13*n34*n42 - n14*n32*n43 + n12*n34*n43 + n13*n32*n44 - n12*n33*n44;
    const t13 = n13*n24*n42 - n14*n23*n42 + n14*n22*n43 - n12*n24*n43 - n13*n22*n44 + n12*n23*n44;
    const t14 = n14*n23*n32 - n13*n24*n32 - n14*n22*n33 + n12*n24*n33 + n13*n22*n34 - n12*n23*n34;
    const det = n11 * t11 + n21 * t12 + n31 * t13 + n41 * t14;
    if (Math.abs(det) < 1e-14) return this.identity();
    const detInv = 1 / det;
    te[0] = t11 * detInv;
    te[1] = (n24*n33*n41 - n23*n34*n41 - n24*n31*n43 + n21*n34*n43 + n23*n31*n44 - n21*n33*n44) * detInv;
    te[2] = (n22*n34*n41 - n24*n32*n41 + n24*n31*n42 - n21*n34*n42 - n22*n31*n44 + n21*n32*n44) * detInv;
    te[3] = (n23*n32*n41 - n22*n33*n41 - n23*n31*n42 + n21*n33*n42 + n22*n31*n43 - n21*n32*n43) * detInv;
    te[4] = t12 * detInv;
    te[5] = (n13*n34*n41 - n14*n33*n41 + n14*n31*n43 - n11*n34*n43 - n13*n31*n44 + n11*n33*n44) * detInv;
    te[6] = (n14*n32*n41 - n12*n34*n41 - n14*n31*n42 + n11*n34*n42 + n12*n31*n44 - n11*n32*n44) * detInv;
    te[7] = (n12*n33*n41 - n13*n32*n41 + n13*n31*n42 - n11*n33*n42 - n12*n31*n43 + n11*n32*n43) * detInv;
    te[8] = t13 * detInv;
    te[9] = (n14*n23*n41 - n13*n24*n41 - n14*n21*n43 + n11*n24*n43 + n13*n21*n44 - n11*n23*n44) * detInv;
    te[10] = (n12*n24*n41 - n14*n22*n41 + n14*n21*n42 - n11*n24*n42 - n12*n21*n44 + n11*n22*n44) * detInv;
    te[11] = (n13*n22*n41 - n12*n23*n41 - n13*n21*n42 + n11*n23*n42 + n12*n21*n43 - n11*n22*n43) * detInv;
    te[12] = t14 * detInv;
    te[13] = (n13*n24*n31 - n14*n23*n31 + n14*n21*n33 - n11*n24*n33 - n13*n21*n34 + n11*n23*n34) * detInv;
    te[14] = (n14*n22*n31 - n12*n24*n31 - n14*n21*n32 + n11*n24*n32 + n12*n21*n34 - n11*n22*n34) * detInv;
    te[15] = (n12*n23*n31 - n13*n22*n31 + n13*n21*n32 - n11*n23*n32 - n12*n21*n33 + n11*n22*n33) * detInv;
    return this;
  }
}

export class Color {
  constructor(c = '#ffffff') { this.set(c); }
  set(c) { this.hex = typeof c === 'string' ? c : '#ffffff'; this.r = 0.8; this.g = 0.8; this.b = 0.8; return this; }
  setRGB(r, g, b) { this.r = r; this.g = g; this.b = b; return this; }
  copy(c) { this.hex = c.hex; this.r = c.r; this.g = c.g; this.b = c.b; return this; }
  clone() { return new Color().copy(this); }
  lerp() { return this; }
  multiplyScalar(k) { this.r *= k; this.g *= k; this.b *= k; return this; }
  convertLinearToSRGB() { return this; }
  convertSRGBToLinear() { return this; }
  getHexString() { return 'cccccc'; }
}

export class Box3 {
  constructor() { this.min = new Vector3(-1, 0, -1); this.max = new Vector3(1, 3, 1); }
  setFromPoints(pts) {
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    for (const p of pts) {
      x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); z0 = Math.min(z0, p.z);
      x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); z1 = Math.max(z1, p.z);
    }
    if (pts.length) { this.min.set(x0, y0, z0); this.max.set(x1, y1, z1); }
    return this;
  }
  setFromObject(obj) {
    obj.updateMatrixWorld?.(true);
    const pts = [];
    obj.traverse?.((m) => {
      if (!m.isMesh) return;
      const b = m.userData?.card?.box;
      if (b) {
        for (const [lx, ly] of [[b.x0, b.y0], [b.x1, b.y0], [b.x0, b.y1], [b.x1, b.y1]]) {
          pts.push(new Vector3(lx, ly, 0).applyMatrix4(m.matrixWorld));
        }
      } else {
        pts.push(new Vector3(0, 0, 0).applyMatrix4(m.matrixWorld));
      }
    });
    return pts.length ? this.setFromPoints(pts) : this;
  }
  clone() { const b = new Box3(); b.min.copy(this.min); b.max.copy(this.max); return b; }
  expandByScalar(s) { this.min.x -= s; this.min.y -= s; this.min.z -= s; this.max.x += s; this.max.y += s; this.max.z += s; return this; }
  intersectsBox(b) {
    return !(this.max.x < b.min.x || this.min.x > b.max.x || this.max.y < b.min.y || this.min.y > b.max.y || this.max.z < b.min.z || this.min.z > b.max.z);
  }
}

export class Plane { constructor(n = new Vector3(0, 1, 0), c = 0) { this.normal = n; this.constant = c; } }
export class Raycaster {
  constructor() { this.ray = { intersectPlane: (pl, out) => out.set(0, 0, 0) }; this.near = 0.1; this.far = 100; }
  set() {} setFromCamera() {} intersectObjects() { return []; }
}
export class Texture { constructor(img) { this.image = img; this.repeat = new Vector2(1, 1); this.offset = new Vector2(0, 0); this.anisotropy = 4; } clone() { return new Texture(this.image); } dispose() {} }
export class CanvasTexture extends Texture {}
export class DataTexture extends Texture {}
export class WebGLRenderTarget { constructor(w = 64, h = 64) { this.width = w; this.height = h; this.texture = new Texture(); this.depthTexture = new Texture(); } setSize(w, h) { this.width = w; this.height = h; } dispose() {} }
export class DepthTexture extends Texture {}
export class Shape { constructor(pts = []) { this.pts = pts; this.holes = []; } moveTo() {} lineTo() {} closePath() {} getPoints() { return this.pts; } }
export class Path { constructor(pts = []) { this.pts = pts; } moveTo() {} lineTo() {} closePath() {} }
export class BufferAttribute { constructor(a, s) { this.array = a; this.itemSize = s; this.count = a.length / s; } getX(i) { return this.array[i * 3]; } getY(i) { return this.array[i * 3 + 1]; } getZ(i) { return this.array[i * 3 + 2]; } setXYZ() {} setXY() {} }
export class Float32BufferAttribute extends BufferAttribute {}
export class BufferGeometry {
  constructor() { this.attributes = { position: new Float32BufferAttribute(new Float32Array(9), 3), normal: new Float32BufferAttribute(new Float32Array(9), 3), uv: new Float32BufferAttribute(new Float32Array(6), 2) }; this.groups = []; }
  setAttribute(k, v) { this.attributes[k] = v; return this; }
  getAttribute(k) { return this.attributes[k]; }
  setIndex(i) { this.index = i; return this; }
  clearGroups() { this.groups = []; }
  addGroup(s, c, m) { this.groups.push({ start: s, count: c, materialIndex: m }); }
  translate() { return this; }
  rotateY() { return this; }
  computeVertexNormals() {}
  computeBoundingBox() { this.boundingBox = new Box3(); }
  computeBoundingSphere() {}
  dispose() {}
}
export class ExtrudeGeometry extends BufferGeometry { constructor(shape) { super(); this.type = 'ExtrudeGeometry'; this.shape = shape; this.groups = [{ start: 0, count: 6, materialIndex: 0 }, { start: 6, count: 6, materialIndex: 1 }]; } }
export class PlaneGeometry extends BufferGeometry {
  constructor(w = 1, h = 1) {
    super(); this.type = 'PlaneGeometry'; this.w = w; this.h = h;
    this.boundingBox = new Box3();
    this.boundingBox.min.set(-w * 0.5, -h * 0.5, 0);
    this.boundingBox.max.set(w * 0.5, h * 0.5, 0);
  }
}
export class CylinderGeometry extends BufferGeometry {}
export class SphereGeometry extends BufferGeometry {}
export class ShapeGeometry extends BufferGeometry {}
export class InstancedBufferAttribute extends BufferAttribute {}
export class Material { constructor(o = {}) { Object.assign(this, o); this.color = new Color(o.color || '#fff'); this.emissive = new Color(o.emissive || '#000'); this.normalScale = new Vector2(1, 1); this.userData = {}; } clone() { return new this.constructor(this); } dispose() {} }
export class MeshLambertMaterial extends Material {}
export class MeshBasicMaterial extends Material {}
export class MeshDepthMaterial extends Material {}
export class ShaderMaterial extends Material { constructor(o = {}) { super(o); this.uniforms = o.uniforms || {}; } }

const _lookMat = new Matrix4();

export class Object3D {
  constructor() {
    this.isObject3D = true;
    this.position = new Vector3();
    this.rotation = new Euler();
    this.quaternion = new Quaternion();
    this.scale = new Vector3(1, 1, 1);
    this.up = new Vector3(0, 1, 0);
    this.children = [];
    this.parent = null;
    this.userData = {};
    this.visible = true;
    this.matrix = new Matrix4();
    this.matrixWorld = new Matrix4();
    this._quatUsed = false;
  }
  add(...oo) {
    for (const o of oo) {
      if (!o) continue;
      if (o.parent) o.parent.remove(o);
      o.parent = this;
      this.children.push(o);
    }
    return this;
  }
  remove(...oo) {
    for (const o of oo) if (o && o.parent === this) o.parent = null;
    this.children = this.children.filter((c) => !oo.includes(c));
    return this;
  }
  lookAt(x, y, z) {
    const tgt = typeof x === 'object' ? x : new Vector3(x, y, z);
    if (this.isCamera) _lookMat.lookAt(this.position, tgt, this.up);
    else _lookMat.lookAt(tgt, this.position, this.up);
    this.quaternion.setFromRotationMatrix(_lookMat);
    this._quatUsed = true;
  }
  updateMatrix() {
    if (!this._quatUsed) this.quaternion.setFromEuler(this.rotation);
    this.matrix.compose(this.position, this.quaternion, this.scale);
  }
  updateMatrixWorld(force = false) {
    this.updateMatrix();
    if (!this.parent) this.matrixWorld.copy(this.matrix);
    else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix);
    for (const c of this.children) c.updateMatrixWorld?.(force);
  }
  updateWorldMatrix(updateParents = false, updateChildren = false) {
    if (updateParents && this.parent) this.parent.updateWorldMatrix(true, false);
    this.updateMatrix();
    if (!this.parent) this.matrixWorld.copy(this.matrix);
    else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix);
    if (updateChildren) for (const c of this.children) c.updateWorldMatrix?.(false, true);
  }
  getWorldPosition(out) {
    this.updateWorldMatrix(true, false);
    return out.setFromMatrixPosition(this.matrixWorld);
  }
  getWorldDirection(out) {
    this.updateWorldMatrix(true, false);
    const e = this.matrixWorld.elements;
    return out.set(-e[8], -e[9], -e[10]).normalize();
  }
  traverse(fn) { fn(this); for (const c of this.children) c.traverse?.(fn); }
}

export class Group extends Object3D {}
export class Scene extends Object3D {}
export class Mesh extends Object3D { constructor(g, m) { super(); this.isMesh = true; this.geometry = g; this.material = m; } }
export class InstancedMesh extends Mesh { constructor(g, m, n) { super(g, m); this.isInstancedMesh = true; this.count = n; this.instanceMatrix = { needsUpdate: false, setUsage() {} }; } setMatrixAt() {} setColorAt() {} }

export class PerspectiveCamera extends Object3D {
  constructor(fov = 26, aspect = 16 / 9, near = 0.5, far = 500) {
    super();
    this.isCamera = true;
    this.fov = fov;
    this.aspect = aspect;
    this.near = near;
    this.far = far;
    this.projectionMatrix = new Matrix4();
    this.projectionMatrixInverse = new Matrix4();
    this.matrixWorldInverse = new Matrix4();
    this.updateProjectionMatrix();
  }
  updateProjectionMatrix() {
    const top = this.near * Math.tan(MathUtils.degToRad(0.5 * this.fov));
    const height = 2 * top, width = this.aspect * height, left = -0.5 * width;
    this.projectionMatrix.makePerspective(left, left + width, top, top - height, this.near, this.far);
    this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
  }
  updateMatrixWorld(force = false) {
    super.updateMatrixWorld(force);
    this.matrixWorldInverse.copy(this.matrixWorld).invert();
  }
}

export class OrthographicCamera extends Object3D {
  constructor() { super(); this.isCamera = true; this.top = 10; this.bottom = -10; this.left = -10; this.right = 10; this.projectionMatrix = new Matrix4(); this.matrixWorldInverse = new Matrix4(); }
  updateProjectionMatrix() {}
}
export class Light extends Object3D { constructor(c, i = 1) { super(); this.color = new Color(c); this.intensity = i; this.target = new Object3D(); this.shadow = { mapSize: new Vector2(1024, 1024), camera: new OrthographicCamera(), bias: 0, radius: 1 }; } }
export class DirectionalLight extends Light {}
export class HemisphereLight extends Light { constructor(s, g, i) { super(s, i); this.groundColor = new Color(g); } }
export class PointLight extends Light {}
export class WebGLRenderer {
  constructor() { this.domElement = { style: {}, addEventListener() {}, toDataURL: () => 'data:image/jpeg;base64,' }; this.shadowMap = { enabled: false, type: 0 }; this.capabilities = { getMaxAnisotropy: () => 4 }; this.autoClear = true; this._w = 1920; this._h = 1080; this._pr = 1; }
  setPixelRatio(pr) { this._pr = pr || 1; } getPixelRatio() { return this._pr; }
  setSize(w, h) { this._w = w; this._h = h; } getSize(out) { return out.set(this._w, this._h); }
  setRenderTarget() {} clearDepth() {} render() {} dispose() {}
  setAnimationLoop() {}
}
`;
