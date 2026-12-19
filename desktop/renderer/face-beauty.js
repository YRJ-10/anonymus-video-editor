(function exposeFaceBeauty(root) {
  "use strict";

  const FACE_OVAL = [
    10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379,
    378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127,
    162, 21, 54, 103, 67, 109,
  ];
  const LEFT_EYE = [
    33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246,
  ];
  const RIGHT_EYE = [
    362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384,
    398,
  ];
  const LIPS = [
    61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0,
    37, 39, 40, 185,
  ];
  const LEFT_BROW = [70, 63, 105, 66, 107, 55, 65, 52, 53, 46];
  const RIGHT_BROW = [300, 293, 334, 296, 336, 285, 295, 282, 283, 276];

  const VERT_SRC = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D uImage;
    uniform sampler2D uMask;
    uniform vec2 uTexel;
    uniform float uAspect;
    uniform float uFaceWidth;
    uniform int uHandleCount;
    uniform vec2 uHandlePos[6];
    uniform vec2 uHandleDelta[6];
    uniform float uHandleRadius[6];
    uniform float uBrighten;
    uniform float uSmooth;

    vec2 liquify(vec2 uv) {
      vec2 aspect = vec2(uAspect, 1.0);
      vec2 offset = vec2(0.0);
      for (int i = 0; i < 6; i++) {
        if (i >= uHandleCount) break;
        vec2 diff = (uv - uHandlePos[i]) * aspect;
        float r = uHandleRadius[i];
        float d2 = dot(diff, diff);
        float r2 = r * r;
        if (d2 < r2 && r > 0.0001) {
          float t = 1.0 - d2 / r2;
          float w = t * t;
          offset += uHandleDelta[i] * w;
        }
      }
      return clamp(uv - offset, vec2(0.0005), vec2(0.9995));
    }

    float skinProbability(vec3 c) {
      float luma = dot(c, vec3(0.299, 0.587, 0.114));
      float cb = 0.5 - 0.168736 * c.r - 0.331264 * c.g + 0.5 * c.b;
      float cr = 0.5 + 0.5 * c.r - 0.418688 * c.g - 0.081312 * c.b;
      float wCb = smoothstep(0.22, 0.31, cb) * (1.0 - smoothstep(0.50, 0.57, cb));
      float wCr = smoothstep(0.49, 0.535, cr) * (1.0 - smoothstep(0.70, 0.78, cr));
      float wLuma = smoothstep(0.08, 0.18, luma);
      return clamp(wCb * wCr * wLuma, 0.0, 1.0);
    }

    void main() {
      vec2 uv = uHandleCount > 0 ? liquify(vUv) : vUv;
      vec4 base = texture2D(uImage, uv);
      float faceMask = texture2D(uMask, uv).r;
      vec3 color = base.rgb;

      if (faceMask > 0.01 && (uSmooth > 0.001 || uBrighten > 0.001)) {
        float skinMask = faceMask * skinProbability(color);

        if (uSmooth > 0.001 && skinMask > 0.01) {
          // Adaptive edge-preserving surface blur scaled to actual face size
          float imgWidth = 1.0 / max(uTexel.x, 0.0001);
          float baseRadius = clamp(uFaceWidth * imgWidth * 0.036, 2.0, 12.0);
          float sigma = 0.11 + uSmooth * 0.07;
          float inv2Sigma2 = 1.0 / (2.0 * sigma * sigma);

          vec2 dirs[8];
          dirs[0] = vec2( 1.0,  0.0);
          dirs[1] = vec2(-1.0,  0.0);
          dirs[2] = vec2( 0.0,  1.0);
          dirs[3] = vec2( 0.0, -1.0);
          dirs[4] = vec2( 0.707,  0.707);
          dirs[5] = vec2(-0.707,  0.707);
          dirs[6] = vec2( 0.707, -0.707);
          dirs[7] = vec2(-0.707, -0.707);

          vec3 sum = color;
          float weightSum = 1.0;

          for (int i = 0; i < 8; i++) {
            vec2 off1 = dirs[i] * uTexel * (baseRadius * 0.45);
            vec3 s1 = texture2D(uImage, clamp(uv + off1, 0.0, 1.0)).rgb;
            vec3 d1 = s1 - color;
            float w1 = exp(-dot(d1, d1) * inv2Sigma2);
            sum += s1 * w1;
            weightSum += w1;

            vec2 off2 = dirs[i] * uTexel * (baseRadius * 0.90);
            vec3 s2 = texture2D(uImage, clamp(uv + off2, 0.0, 1.0)).rgb;
            vec3 d2 = s2 - color;
            float w2 = exp(-dot(d2, d2) * inv2Sigma2) * 0.85;
            sum += s2 * w2;
            weightSum += w2;

            vec2 off3 = dirs[i] * uTexel * (baseRadius * 1.40);
            vec3 s3 = texture2D(uImage, clamp(uv + off3, 0.0, 1.0)).rgb;
            vec3 d3 = s3 - color;
            float w3 = exp(-dot(d3, d3) * inv2Sigma2) * 0.55;
            sum += s3 * w3;
            weightSum += w3;
          }

          vec3 smoothed = sum / weightSum;
          color = mix(color, smoothed, uSmooth * 0.88 * skinMask);
        }

        if (uBrighten > 0.001 && skinMask > 0.01) {
          // Natural luminance-preserving gamma lift (no chalky white paper look)
          float lift = uBrighten * 0.34 * skinMask;
          vec3 gammaLifted = pow(max(color, vec3(0.0005)), vec3(1.0 - lift));
          // Protect already-bright specular highlights from clipping to flat white
          float luma = dot(color, vec3(0.299, 0.587, 0.114));
          float highlightGuard = 1.0 - smoothstep(0.75, 0.98, luma) * 0.65;
          color = mix(color, gammaLifted, highlightGuard);
        }
      }

      gl_FragColor = vec4(color, base.a);
    }
  `;

  let landmarkerPromise = null;
  let glState = null;
  let maskCanvas = null;
  let maskCtx = null;
  let detectCanvas = null;
  let detectCtx = null;

  function resolveVendorUrl(relativePath) {
    return new URL(`../vendor/mediapipe/${relativePath}`, window.location.href).href;
  }

  async function ensureLandmarker() {
    if (landmarkerPromise) return landmarkerPromise;
    landmarkerPromise = (async () => {
      const visionModule = await import(resolveVendorUrl("vision_bundle.mjs"));
      const { FaceLandmarker } = visionModule;
      const assets = await window.anonEditor.beautyLoadAssets();
      const createWithDelegate = async (delegate) => {
        const wasmBlobUrl = URL.createObjectURL(
          new Blob([assets.wasmBinary], { type: "application/wasm" }),
        );
        try {
          const fileset = {
            wasmLoaderPath: resolveVendorUrl("wasm/vision_wasm_internal.js"),
            wasmBinaryPath: wasmBlobUrl,
          };
          return await FaceLandmarker.createFromOptions(fileset, {
            baseOptions: {
              modelAssetBuffer: new Uint8Array(assets.modelBuffer),
              delegate,
            },
            runningMode: "IMAGE",
            numFaces: 2,
            minFaceDetectionConfidence: 0.4,
            minFacePresenceConfidence: 0.4,
            minTrackingConfidence: 0.4,
          });
        } finally {
          URL.revokeObjectURL(wasmBlobUrl);
        }
      };

      try {
        return await createWithDelegate("GPU");
      } catch {
        return await createWithDelegate("CPU");
      }
    })().catch((error) => {
      landmarkerPromise = null;
      throw error;
    });
    return landmarkerPromise;
  }

  function ensureGl(canvas) {
    if (glState && glState.canvas === canvas) return glState;
    const gl = canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: false,
      preserveDrawingBuffer: true,
      antialias: false,
    });
    if (!gl) return null;

    const compile = (type, src) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        const msg = gl.getShaderInfoLog(shader);
        gl.deleteShader(shader);
        throw new Error(`FaceBeauty shader error: ${msg}`);
      }
      return shader;
    };

    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT_SRC));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG_SRC));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(`FaceBeauty link error: ${gl.getProgramInfoLog(program)}`);
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const makeTex = () => {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return tex;
    };

    const state = {
      canvas,
      gl,
      program,
      buffer,
      imageTex: makeTex(),
      maskTex: makeTex(),
      aPos: gl.getAttribLocation(program, "aPos"),
      uImage: gl.getUniformLocation(program, "uImage"),
      uMask: gl.getUniformLocation(program, "uMask"),
      uTexel: gl.getUniformLocation(program, "uTexel"),
      uAspect: gl.getUniformLocation(program, "uAspect"),
      uFaceWidth: gl.getUniformLocation(program, "uFaceWidth"),
      uHandleCount: gl.getUniformLocation(program, "uHandleCount"),
      uHandlePos: gl.getUniformLocation(program, "uHandlePos"),
      uHandleDelta: gl.getUniformLocation(program, "uHandleDelta"),
      uHandleRadius: gl.getUniformLocation(program, "uHandleRadius"),
      uBrighten: gl.getUniformLocation(program, "uBrighten"),
      uSmooth: gl.getUniformLocation(program, "uSmooth"),
    };
    glState = state;
    return state;
  }

  function traceScaledPolygon(ctx, landmarks, indices, width, height, scale = 1.0) {
    let cx = 0;
    let cy = 0;
    let count = 0;
    for (const idx of indices) {
      const pt = landmarks[idx];
      if (!pt) continue;
      cx += pt.x * width;
      cy += pt.y * height;
      count += 1;
    }
    if (count === 0) return;
    cx /= count;
    cy /= count;

    ctx.beginPath();
    let started = false;
    for (const idx of indices) {
      const pt = landmarks[idx];
      if (!pt) continue;
      const x = cx + (pt.x * width - cx) * scale;
      const y = cy + (pt.y * height - cy) * scale;
      if (!started) {
        ctx.moveTo(x, y);
        started = true;
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.closePath();
  }

  function buildSkinMaskCanvas(faces) {
    const size = 320;
    if (!maskCanvas) {
      maskCanvas = document.createElement("canvas");
      maskCanvas.width = size;
      maskCanvas.height = size;
      maskCtx = maskCanvas.getContext("2d");
    }
    // Solid black background guarantees smooth 0..1 red-channel fade with ZERO halo
    maskCtx.save();
    maskCtx.filter = "none";
    maskCtx.globalCompositeOperation = "source-over";
    maskCtx.fillStyle = "#000000";
    maskCtx.fillRect(0, 0, size, size);

    if (!faces || faces.length === 0) {
      maskCtx.restore();
      return maskCanvas;
    }

    for (const landmarks of faces) {
      const left = landmarks[234];
      const right = landmarks[454];
      const facePx =
        left && right
          ? Math.hypot((right.x - left.x) * size, (right.y - left.y) * size)
          : size * 0.2;
      const outerBlur = Math.max(1.2, Math.min(7, facePx * 0.04));
      const holeBlur = Math.max(0.8, Math.min(3, facePx * 0.018));

      // Slightly inset face oval (0.96) so blur never spills onto hair or background
      maskCtx.filter = `blur(${outerBlur.toFixed(1)}px)`;
      maskCtx.fillStyle = "#ffffff";
      traceScaledPolygon(maskCtx, landmarks, FACE_OVAL, size, size, 0.96);
      maskCtx.fill();

      // Exclude eyes, brows, and lips cleanly with solid black
      maskCtx.filter = `blur(${holeBlur.toFixed(1)}px)`;
      maskCtx.fillStyle = "#000000";
      for (const hole of [LEFT_EYE, RIGHT_EYE, LIPS, LEFT_BROW, RIGHT_BROW]) {
        traceScaledPolygon(maskCtx, landmarks, hole, size, size, 1.12);
        maskCtx.fill();
      }
    }
    maskCtx.restore();
    return maskCanvas;
  }

  function computeSlimHandles(faces, slimAmount, aspect) {
    const pos = new Float32Array(12);
    const delta = new Float32Array(12);
    const radius = new Float32Array(6);
    if (!faces || faces.length === 0) {
      return { count: 0, pos, delta, radius, faceWidth: 0.15 };
    }

    const landmarks = faces[0];
    const leftTop = landmarks[234];
    const rightTop = landmarks[454];
    const nose = landmarks[1];
    const chin = landmarks[152];
    if (!leftTop || !rightTop || !nose || !chin) {
      return { count: 0, pos, delta, radius, faceWidth: 0.15 };
    }

    const dxFace = (rightTop.x - leftTop.x) * aspect;
    const dyFace = rightTop.y - leftTop.y;
    const faceWidthAspect = Math.max(0.04, Math.hypot(dxFace, dyFace));
    const faceWidthNorm = Math.max(0.04, Math.abs(rightTop.x - leftTop.x));

    if (slimAmount <= 0.001) {
      return { count: 0, pos, delta, radius, faceWidth: faceWidthNorm };
    }

    const midCenter = {
      x: (nose.x + chin.x) * 0.5,
      y: (nose.y + chin.y) * 0.5,
    };

    const specs = [
      { idx: 93, target: nose, strength: 0.65, rad: 0.44 },
      { idx: 172, target: midCenter, strength: 1.0, rad: 0.42 },
      { idx: 150, target: chin, strength: 0.85, rad: 0.36 },
      { idx: 323, target: nose, strength: 0.65, rad: 0.44 },
      { idx: 397, target: midCenter, strength: 1.0, rad: 0.42 },
      { idx: 379, target: chin, strength: 0.85, rad: 0.36 },
    ];

    const maxShift = (slimAmount / 100) * 0.145 * faceWidthAspect;
    let count = 0;
    for (const spec of specs) {
      const p = landmarks[spec.idx];
      if (!p) continue;
      const vx = (spec.target.x - p.x) * aspect;
      const vy = spec.target.y - p.y;
      const len = Math.max(0.0001, Math.hypot(vx, vy));
      const shift = maxShift * spec.strength;
      pos[count * 2] = p.x;
      pos[count * 2 + 1] = p.y;
      delta[count * 2] = ((vx / len) * shift) / aspect;
      delta[count * 2 + 1] = (vy / len) * shift;
      radius[count] = faceWidthAspect * spec.rad;
      count += 1;
    }
    return { count, pos, delta, radius, faceWidth: faceWidthNorm };
  }

  async function detectFaces(source, srcWidth, srcHeight) {
    const landmarker = await ensureLandmarker();
    const maxDim = 480;
    const scale = Math.min(1, maxDim / Math.max(srcWidth, srcHeight, 1));
    const dw = Math.max(32, Math.round(srcWidth * scale));
    const dh = Math.max(32, Math.round(srcHeight * scale));
    if (!detectCanvas) {
      detectCanvas = document.createElement("canvas");
      detectCtx = detectCanvas.getContext("2d", { willReadFrequently: true });
    }
    if (detectCanvas.width !== dw || detectCanvas.height !== dh) {
      detectCanvas.width = dw;
      detectCanvas.height = dh;
    }
    detectCtx.drawImage(source, 0, 0, dw, dh);
    const result = landmarker.detect(detectCanvas);
    return result?.faceLandmarks || [];
  }

  function renderBeautyWebGL(source, targetCanvas, width, height, faces, beauty) {
    if (targetCanvas.width !== width || targetCanvas.height !== height) {
      targetCanvas.width = width;
      targetCanvas.height = height;
    }
    const state = ensureGl(targetCanvas);
    if (!state) {
      const ctx = targetCanvas.getContext("2d");
      if (ctx) ctx.drawImage(source, 0, 0, width, height);
      return;
    }

    const { gl } = state;
    const aspect = width / Math.max(1, height);
    const handles = computeSlimHandles(faces, beauty.slim || 0, aspect);
    const mask = buildSkinMaskCanvas(faces);

    gl.viewport(0, 0, width, height);
    gl.useProgram(state.program);

    gl.bindBuffer(gl.ARRAY_BUFFER, state.buffer);
    gl.enableVertexAttribArray(state.aPos);
    gl.vertexAttribPointer(state.aPos, 2, gl.FLOAT, false, 0, 0);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, state.imageTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.uniform1i(state.uImage, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, state.maskTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mask);
    gl.uniform1i(state.uMask, 1);

    gl.uniform2f(state.uTexel, 1 / width, 1 / height);
    gl.uniform1f(state.uAspect, aspect);
    gl.uniform1f(state.uFaceWidth, handles.faceWidth);
    gl.uniform1i(state.uHandleCount, handles.count);
    gl.uniform2fv(state.uHandlePos, handles.pos);
    gl.uniform2fv(state.uHandleDelta, handles.delta);
    gl.uniform1fv(state.uHandleRadius, handles.radius);
    gl.uniform1f(state.uBrighten, (beauty.brighten || 0) / 100);
    gl.uniform1f(state.uSmooth, (beauty.smooth || 0) / 100);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  async function processFrame(source, targetCanvas, beauty, cachedFaces = null) {
    const srcW = source.videoWidth || source.naturalWidth || source.width || 0;
    const srcH = source.videoHeight || source.naturalHeight || source.height || 0;
    if (srcW <= 0 || srcH <= 0) return { faces: [], rendered: false };
    const faces = cachedFaces || (await detectFaces(source, srcW, srcH));
    renderBeautyWebGL(source, targetCanvas, srcW, srcH, faces, beauty);
    return { faces, rendered: true };
  }

  let detectImageData = null;
  let readbackBuf = null;
  let lastUploadedMaskFaces = null;
  let lastHandles = null;
  let lastHandlesKey = "";

  async function detectFacesFromRgba(rgbaBytes, width, height) {
    const landmarker = await ensureLandmarker();
    const maxDim = 320;
    const scale = Math.min(1, maxDim / Math.max(width, height, 1));
    const dw = Math.max(32, Math.round(width * scale));
    const dh = Math.max(32, Math.round(height * scale));
    if (!detectCanvas) {
      detectCanvas = document.createElement("canvas");
      detectCtx = detectCanvas.getContext("2d", { willReadFrequently: true });
    }
    if (detectCanvas.width !== dw || detectCanvas.height !== dh) {
      detectCanvas.width = dw;
      detectCanvas.height = dh;
      detectImageData = detectCtx.createImageData(dw, dh);
    } else if (!detectImageData) {
      detectImageData = detectCtx.createImageData(dw, dh);
    }

    // Fast stride-downsampled RGBA copy (~0.3ms instead of copying 8MB 1080p buffer)
    const dst = detectImageData.data;
    const xStep = width / dw;
    const yStep = height / dh;
    for (let y = 0; y < dh; y += 1) {
      const sy = Math.min(height - 1, (y * yStep) | 0);
      const srcRow = sy * width;
      const dstRow = y * dw;
      for (let x = 0; x < dw; x += 1) {
        const sx = Math.min(width - 1, (x * xStep) | 0);
        const si = (srcRow + sx) * 4;
        const di = (dstRow + x) * 4;
        dst[di] = rgbaBytes[si];
        dst[di + 1] = rgbaBytes[si + 1];
        dst[di + 2] = rgbaBytes[si + 2];
        dst[di + 3] = 255;
      }
    }
    detectCtx.putImageData(detectImageData, 0, 0);
    const result = landmarker.detect(detectCanvas);
    return result?.faceLandmarks || [];
  }

  async function processRgbaFrame(
    rgbaBytes,
    width,
    height,
    targetCanvas,
    beauty,
    cachedFaces = null,
  ) {
    const faces =
      cachedFaces || (await detectFacesFromRgba(rgbaBytes, width, height));

    if (targetCanvas.width !== width || targetCanvas.height !== height) {
      targetCanvas.width = width;
      targetCanvas.height = height;
      lastUploadedMaskFaces = null;
    }
    const state = ensureGl(targetCanvas);
    if (!state) {
      return { faces, outBytes: rgbaBytes };
    }

    const { gl } = state;
    const aspect = width / Math.max(1, height);
    const handlesKey = `${beauty.slim || 0}|${aspect.toFixed(4)}`;
    let handles;
    if (faces === lastUploadedMaskFaces && lastHandles && lastHandlesKey === handlesKey) {
      handles = lastHandles;
    } else {
      handles = computeSlimHandles(faces, beauty.slim || 0, aspect);
      lastHandles = handles;
      lastHandlesKey = handlesKey;
    }

    gl.viewport(0, 0, width, height);
    gl.useProgram(state.program);

    gl.bindBuffer(gl.ARRAY_BUFFER, state.buffer);
    gl.enableVertexAttribArray(state.aPos);
    gl.vertexAttribPointer(state.aPos, 2, gl.FLOAT, false, 0, 0);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, state.imageTex);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      width,
      height,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      rgbaBytes,
    );
    gl.uniform1i(state.uImage, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, state.maskTex);
    if (faces !== lastUploadedMaskFaces) {
      const mask = buildSkinMaskCanvas(faces);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mask);
      lastUploadedMaskFaces = faces;
    }
    gl.uniform1i(state.uMask, 1);

    gl.uniform2f(state.uTexel, 1 / width, 1 / height);
    gl.uniform1f(state.uAspect, aspect);
    gl.uniform1f(state.uFaceWidth, handles.faceWidth);
    gl.uniform1i(state.uHandleCount, handles.count);
    gl.uniform2fv(state.uHandlePos, handles.pos);
    gl.uniform2fv(state.uHandleDelta, handles.delta);
    gl.uniform1fv(state.uHandleRadius, handles.radius);
    gl.uniform1f(state.uBrighten, (beauty.brighten || 0) / 100);
    gl.uniform1f(state.uSmooth, (beauty.smooth || 0) / 100);

    gl.drawArrays(gl.TRIANGLES, 0, 6);

    const needed = width * height * 4;
    if (!readbackBuf || readbackBuf.length !== needed) {
      readbackBuf = new Uint8Array(needed);
    }
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, readbackBuf);
    return { faces, outBytes: readbackBuf };
  }

  function isActive(beauty) {
    return Boolean(
      beauty?.enabled &&
        ((beauty.slim || 0) > 0 ||
          (beauty.brighten || 0) > 0 ||
          (beauty.smooth || 0) > 0),
    );
  }

  root.FaceBeauty = Object.freeze({
    ensureLandmarker,
    detectFaces,
    renderBeautyWebGL,
    processFrame,
    processRgbaFrame,
    isActive,
  });
})(globalThis);
