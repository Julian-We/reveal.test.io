"use strict";
var SlidesmithSvgAnim = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/index.ts
  var index_exports = {};
  __export(index_exports, {
    editor: () => editor,
    geometry: () => geometry_exports,
    id: () => id,
    init: () => init,
    matrix: () => matrix_exports,
    state: () => state_exports
  });

  // src/geometry.ts
  var geometry_exports = {};
  __export(geometry_exports, {
    baseTransform: () => baseTransform,
    centerInParent: () => centerInParent,
    mapIntoParentOf: () => mapIntoParentOf,
    motionPathKeyframes: () => motionPathKeyframes,
    motionStyle: () => motionStyle,
    parentCtm: () => parentCtm,
    samplePathForTarget: () => samplePathForTarget
  });

  // src/matrix.ts
  var matrix_exports = {};
  __export(matrix_exports, {
    IDENTITY: () => IDENTITY,
    applyToPoint: () => applyToPoint,
    fromDomMatrix: () => fromDomMatrix,
    invert: () => invert,
    multiply: () => multiply,
    rotate: () => rotate,
    scale: () => scale,
    toCss: () => toCss,
    translate: () => translate
  });
  var IDENTITY = Object.freeze({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
  function multiply(m1, m2) {
    return {
      a: m1.a * m2.a + m1.c * m2.b,
      b: m1.b * m2.a + m1.d * m2.b,
      c: m1.a * m2.c + m1.c * m2.d,
      d: m1.b * m2.c + m1.d * m2.d,
      e: m1.a * m2.e + m1.c * m2.f + m1.e,
      f: m1.b * m2.e + m1.d * m2.f + m1.f
    };
  }
  function invert(m) {
    const det = m.a * m.d - m.b * m.c;
    if (Math.abs(det) < 1e-12) throw new Error("Matrix is not invertible");
    return {
      a: m.d / det,
      b: -m.b / det,
      c: -m.c / det,
      d: m.a / det,
      e: (m.c * m.f - m.d * m.e) / det,
      f: (m.b * m.e - m.a * m.f) / det
    };
  }
  function applyToPoint(m, p) {
    return { x: m.a * p.x + m.c * p.y + m.e, y: m.b * p.x + m.d * p.y + m.f };
  }
  function translate(tx, ty) {
    return { a: 1, b: 0, c: 0, d: 1, e: tx, f: ty };
  }
  function scale(sx, sy = sx) {
    return { a: sx, b: 0, c: 0, d: sy, e: 0, f: 0 };
  }
  function rotate(degrees) {
    const r = degrees * Math.PI / 180;
    const cos = Math.cos(r);
    const sin = Math.sin(r);
    return { a: cos, b: sin, c: -sin, d: cos, e: 0, f: 0 };
  }
  function fromDomMatrix(m) {
    return { a: m.a, b: m.b, c: m.c, d: m.d, e: m.e, f: m.f };
  }
  function toCss(m) {
    const n = (v) => Number(v.toFixed(6));
    return `matrix(${n(m.a)}, ${n(m.b)}, ${n(m.c)}, ${n(m.d)}, ${n(m.e)}, ${n(m.f)})`;
  }

  // src/geometry.ts
  function baseTransform(el) {
    const consolidated = el.transform.baseVal.consolidate();
    return consolidated ? fromDomMatrix(consolidated.matrix) : { ...IDENTITY };
  }
  function parentCtm(el) {
    const parent = el.parentNode;
    if (parent && parent.localName === "svg") {
      const probe = el.ownerDocument.createElementNS("http://www.w3.org/2000/svg", "g");
      parent.appendChild(probe);
      const ctm = probe.getCTM();
      probe.remove();
      if (ctm) return fromDomMatrix(ctm);
    }
    if (parent && "getCTM" in parent) {
      const ctm = parent.getCTM();
      if (ctm) return fromDomMatrix(ctm);
    }
    return { ...IDENTITY };
  }
  function mapIntoParentOf(from, to) {
    const fromCtm = from.getCTM();
    if (!fromCtm) throw new Error("Element is not rendered (no CTM)");
    return multiply(invert(parentCtm(to)), fromDomMatrix(fromCtm));
  }
  function centerInParent(el) {
    const box = el.getBBox();
    return applyToPoint(baseTransform(el), { x: box.x + box.width / 2, y: box.y + box.height / 2 });
  }
  function samplePathForTarget(path, target, samples) {
    const toParent = mapIntoParentOf(path, target);
    const length = path.getTotalLength();
    const points = [];
    for (let i = 0; i < samples; i++) {
      const p = path.getPointAtLength(length * i / (samples - 1));
      points.push(applyToPoint(toParent, { x: p.x, y: p.y }));
    }
    return points;
  }
  function motionPathKeyframes(target, path, samples = 60) {
    const base = baseTransform(target);
    const start = centerInParent(target);
    return samplePathForTarget(path, target, samples).map((p, i) => ({
      offset: i / (samples - 1),
      transform: toCss(multiply(translate(p.x - start.x, p.y - start.y), base))
    }));
  }
  var motionStyle = {
    transformBox: "view-box",
    transformOrigin: "0 0"
  };

  // src/state.ts
  var state_exports = {};
  __export(state_exports, {
    DEFAULT_DURATION: () => DEFAULT_DURATION,
    DEFAULT_GLOW: () => DEFAULT_GLOW,
    DIM: () => DIM,
    INITIAL: () => INITIAL,
    NO_LAYER: () => NO_LAYER,
    ZOOM_FROM: () => ZOOM_FROM,
    apply: () => apply,
    compose: () => compose,
    elementsOf: () => elementsOf,
    get: () => get,
    initialStates: () => initialStates,
    next: () => next,
    runDuration: () => runDuration,
    runTimings: () => runTimings,
    runs: () => runs,
    sequence: () => sequence,
    toLayer: () => toLayer
  });
  var DEFAULT_DURATION = 600;
  var DEFAULT_GLOW = "#ffcc00";
  var DIM = 0.25;
  var ZOOM_FROM = 0.3;
  var INITIAL = Object.freeze({
    dx: 0,
    dy: 0,
    scale: 1,
    pop: 1,
    rotate: 0,
    opacity: 1,
    dim: false,
    glow: 0,
    glowColor: DEFAULT_GLOW,
    fill: null,
    stroke: null
  });
  var NO_LAYER = Object.freeze({
    dx: 0,
    dy: 0,
    scale: 1,
    rotate: 0,
    opacity: 1,
    fill: null,
    stroke: null
  });
  function compose(layer, s) {
    return {
      ...s,
      dx: layer.dx + s.dx,
      dy: layer.dy + s.dy,
      scale: layer.scale * s.scale,
      rotate: layer.rotate + s.rotate,
      opacity: layer.opacity * s.opacity,
      fill: s.fill ?? layer.fill,
      stroke: s.stroke ?? layer.stroke
    };
  }
  function toLayer(s) {
    return {
      dx: s.dx,
      dy: s.dy,
      scale: s.scale * s.pop,
      rotate: s.rotate,
      opacity: s.opacity * (s.dim ? DIM : 1),
      fill: s.fill,
      stroke: s.stroke
    };
  }
  function elementsOf(step, r) {
    const t = r.target(step.target);
    if (!t) return [];
    return step.each ? r.children(t) : [t];
  }
  function get(states, el) {
    return states.get(el) ?? INITIAL;
  }
  function apply(step, before, path) {
    const s = { ...before };
    switch (step.type) {
      case "path":
        s.dx += path?.dx ?? 0;
        s.dy += path?.dy ?? 0;
        s.rotate += path?.rotate ?? 0;
        break;
      case "loop":
        break;
      case "appear":
        s.opacity = 1;
        s.pop = 1;
        break;
      case "disappear":
        s.opacity = 0;
        s.pop = step.effect === "zoom" ? ZOOM_FROM : 1;
        break;
      case "highlight":
        if ((step.style ?? "glow") === "glow") {
          s.glow = 1;
          s.glowColor = step.color ?? DEFAULT_GLOW;
        }
        break;
      case "move":
        s.dx += step.by?.[0] ?? 0;
        s.dy += step.by?.[1] ?? 0;
        break;
      case "scale":
        s.scale = step.to ?? 1;
        break;
      case "rotate":
        s.rotate = step.to ?? 0;
        break;
      case "opacity":
        s.opacity = step.to ?? 1;
        break;
      case "color":
        if (step.fill !== void 0) s.fill = step.fill;
        if (step.stroke !== void 0) s.stroke = step.stroke;
        break;
    }
    return s;
  }
  function initialStates(steps, r) {
    const states = /* @__PURE__ */ new Map();
    const seen = /* @__PURE__ */ new Set();
    for (const step of steps) {
      if (step.type !== "appear" && step.type !== "disappear") continue;
      for (const el of elementsOf(step, r)) {
        if (seen.has(el)) continue;
        seen.add(el);
        if (step.type === "appear") {
          states.set(el, { ...INITIAL, opacity: 0, pop: step.effect === "zoom" ? ZOOM_FROM : 1 });
        }
      }
    }
    return states;
  }
  function next(states, step, r) {
    const out = new Map(states);
    const els = elementsOf(step, r);
    for (const el of els) {
      const from = get(states, el);
      const path = step.type === "path" ? r.pathDelta?.(step, el, from) : void 0;
      out.set(el, apply(step, from, path));
    }
    if (step.type === "highlight" && step.style === "dim-others") {
      const keep = new Set(els);
      for (const el of els) {
        for (const sib of r.siblings(el)) {
          if (!keep.has(sib)) out.set(sib, { ...get(out, sib), dim: true });
        }
      }
    }
    return out;
  }
  function sequence(steps, r) {
    const seq = [initialStates(steps, r)];
    for (const step of steps) seq.push(next(seq[seq.length - 1], step, r));
    return seq;
  }
  function runs(steps) {
    const out = [];
    steps.forEach((step, i) => {
      const last = out[out.length - 1];
      const joinsEntry = step.trigger === "entry" && last?.trigger === "entry";
      if (!joinsEntry && (step.trigger === "click" || step.trigger === "entry" || !last)) {
        out.push({ trigger: step.trigger === "entry" ? "entry" : "click", start: i, steps: [step] });
      } else last.steps.push(step);
    });
    return out;
  }
  function runTimings(run, elementCount) {
    const out = [];
    let prevStart = 0;
    let prevEnd = 0;
    run.steps.forEach((step, i) => {
      const duration = step.duration ?? DEFAULT_DURATION;
      const stagger = step.each ? step.stagger ?? 0 : 0;
      const base = i === 0 || step.trigger === "entry" || step.trigger === "click" ? 0 : step.trigger === "after-previous" ? prevEnd : prevStart;
      const start = base + (step.delay ?? 0);
      out.push({ start, duration, stagger, easing: step.easing ?? "ease-in-out" });
      prevStart = start;
      prevEnd = start + duration + stagger * Math.max(0, elementCount(step) - 1);
    });
    return out;
  }
  function runDuration(timings, elementCount) {
    return timings.reduce(
      (max, t, i) => Math.max(max, t.start + t.duration + t.stagger * Math.max(0, elementCount(i) - 1)),
      0
    );
  }

  // src/runtime.ts
  var SVG_NS = "http://www.w3.org/2000/svg";
  var NON_GRAPHIC = /* @__PURE__ */ new Set([
    "defs",
    "title",
    "desc",
    "metadata",
    "style",
    "script",
    "linearGradient",
    "radialGradient",
    "clipPath",
    "mask",
    "filter",
    "marker",
    "pattern",
    "symbol"
  ]);
  var SHAPES = "path, circle, ellipse, rect, polygon, polyline, line, text, use, image";
  var STYLE_ID = "ss-svg-anim-style";
  var PATH_SAMPLES = 64;
  function injectStyle(doc) {
    if (doc.getElementById(STYLE_ID)) return;
    const style = doc.createElement("style");
    style.id = STYLE_ID;
    style.textContent = "svg[data-ss-svg] * { transform-box: view-box; transform-origin: 0 0; }";
    (doc.head ?? doc.documentElement).append(style);
  }
  function readSteps(section) {
    const script = Array.from(section.children).find(
      (el) => el.localName === "script" && el.classList.contains("ss-anim")
    );
    if (!script) return [];
    try {
      const data = JSON.parse(script.textContent ?? "");
      return data.version === 1 && Array.isArray(data.steps) ? data.steps : [];
    } catch {
      return [];
    }
  }
  function readLayer(el) {
    const raw = el.getAttribute("data-ss-state");
    if (!raw) return { ...NO_LAYER };
    try {
      const v = JSON.parse(raw);
      const num = (x, d) => typeof x === "number" && Number.isFinite(x) ? x : d;
      return {
        dx: num(v.dx, 0),
        dy: num(v.dy, 0),
        scale: num(v.scale, 1),
        rotate: num(v.rotate, 0),
        opacity: num(v.opacity, 1),
        fill: typeof v.fill === "string" ? resolveColour(el, v.fill) : null,
        stroke: typeof v.stroke === "string" ? resolveColour(el, v.stroke) : null
      };
    } catch {
      return { ...NO_LAYER };
    }
  }
  function resolveColour(el, value) {
    if (!value.includes("var(")) return value;
    const svg = el.ownerSVGElement ?? el.closest("svg");
    const view = el.ownerDocument.defaultView;
    if (!svg || !view) return value;
    const probe = el.ownerDocument.createElementNS("http://www.w3.org/2000/svg", "g");
    probe.setAttribute("style", `fill: ${value}`);
    svg.append(probe);
    const fill = view.getComputedStyle(probe).fill;
    probe.remove();
    return fill && !fill.includes("var(") ? fill : value;
  }
  var isLayerIdentity = (l) => !l.dx && !l.dy && l.scale === 1 && !l.rotate && l.opacity === 1 && l.fill === null && l.stroke === null;
  function parseTransform(svg, value) {
    if (!value.trim()) return { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
    const probe = svg.ownerDocument.createElementNS(SVG_NS, "g");
    probe.setAttribute("transform", value);
    const m = baseTransform(probe);
    return m;
  }
  function graphicChildren(el) {
    return Array.from(el.children).filter((c) => !NON_GRAPHIC.has(c.localName));
  }
  function rootToViewport(svg) {
    const probe = svg.ownerDocument.createElementNS(SVG_NS, "g");
    svg.append(probe);
    const ctm = probe.getCTM();
    probe.remove();
    return ctm ? fromDomMatrix(ctm) : { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
  }
  function transformFor(info, s) {
    const d = info.toParent;
    const dx = d.a * s.dx + d.c * s.dy;
    const dy = d.b * s.dx + d.d * s.dy;
    const c = info.center;
    const m = multiply(
      translate(c.x + dx, c.y + dy),
      multiply(rotate(s.rotate), multiply(scale(s.scale * s.pop), translate(-c.x, -c.y)))
    );
    return multiply(m, info.base);
  }
  function measureElement(el) {
    const svg = el.ownerSVGElement;
    let base = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
    let center = { x: 0, y: 0 };
    let localCenter = { x: 0, y: 0 };
    let toParent = base;
    let rootToLocal = 1;
    try {
      const orig = el.getAttribute("data-ss-orig-transform");
      base = orig !== null && svg ? parseTransform(svg, orig) : baseTransform(el);
      const box = el.getBBox();
      localCenter = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
      center = applyToPoint(base, localCenter);
      if (svg) {
        const root = rootToViewport(svg);
        toParent = multiply(invert(parentCtm(el)), root);
        const own = multiply(parentCtm(el), base);
        const det = (m) => Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || 1;
        rootToLocal = det(root) / det(own);
      }
    } catch {
    }
    const view = el.ownerDocument.defaultView;
    const origOpacity = el.getAttribute("data-ss-orig-opacity");
    const opacity = origOpacity !== null ? Number.parseFloat(origOpacity || "1") || 1 : Number.parseFloat(view.getComputedStyle(el).opacity) || 1;
    const shapes = [
      ...el.matches(SHAPES) ? [el] : [],
      ...Array.from(el.querySelectorAll(SHAPES))
    ].map((sh) => {
      const original = (prop) => {
        const orig = sh.getAttribute(`data-ss-orig-${prop}`);
        if (orig === null) return view.getComputedStyle(sh)[prop];
        const s = sh.style;
        const value = s.getPropertyValue(prop);
        const priority = s.getPropertyPriority(prop);
        if (orig) s.setProperty(prop, orig);
        else s.removeProperty(prop);
        const measured = view.getComputedStyle(sh)[prop];
        s.setProperty(prop, value, priority);
        return measured;
      };
      return { el: sh, fill: original("fill"), stroke: original("stroke") };
    });
    return {
      base,
      center,
      localCenter,
      toParent,
      rootToLocal,
      opacity,
      layer: readLayer(el),
      shapes
    };
  }
  function layerTransform(el, layer) {
    const info = measureElement(el);
    const m = transformFor(info, compose(layer, INITIAL));
    const r = (n) => Math.round(n * 1e4) / 1e4;
    return `matrix(${r(m.a)},${r(m.b)},${r(m.c)},${r(m.d)},${r(m.e)},${r(m.f)})`;
  }
  function samplePath(path, svg) {
    const toRoot = multiply(invert(rootToViewport(svg)), fromDomMatrix(path.getCTM()));
    const length = path.getTotalLength();
    const pts = [];
    for (let i = 0; i < PATH_SAMPLES; i++) {
      const p = path.getPointAtLength(length * i / (PATH_SAMPLES - 1));
      pts.push(applyToPoint(toRoot, { x: p.x, y: p.y }));
    }
    let last = 0;
    return pts.map((p, i) => {
      const a = pts[Math.max(0, i - 1)];
      const b = pts[Math.min(pts.length - 1, i + 1)];
      if (a.x !== b.x || a.y !== b.y) last = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
      return { ...p, angle: last };
    });
  }
  var same = (a, b) => a.dx === b.dx && a.dy === b.dy && a.scale === b.scale && a.pop === b.pop && a.rotate === b.rotate && a.opacity === b.opacity && a.dim === b.dim && a.glow === b.glow && a.glowColor === b.glowColor && a.fill === b.fill && a.stroke === b.stroke;
  var SlideAnimator = class {
    constructor(section) {
      this.section = section;
      this.steps = readSteps(section);
      this.runs = runs(this.steps);
      const resolver = {
        target: (id2) => Array.from(section.querySelectorAll("[id]")).find((e) => e.id === id2) ?? null,
        children: (el) => graphicChildren(el),
        siblings: (el) => el.parentElement ? graphicChildren(el.parentElement) : [],
        pathDelta: (step, el, from) => this.pathSamples(step, el, from).at(-1)
      };
      this.seq = sequence(this.steps, resolver);
      const all = /* @__PURE__ */ new Set();
      for (const states of this.seq) for (const el of states.keys()) all.add(el);
      this.elements = [...all];
      for (const el of this.elements)
        this.noteFlags(
          el,
          this.seq.map((states) => get(states, el))
        );
    }
    section;
    steps;
    runs;
    seq;
    elements;
    flags = /* @__PURE__ */ new Map();
    info = /* @__PURE__ */ new Map();
    anims = /* @__PURE__ */ new Map();
    token = 0;
    pending = [];
    paths = /* @__PURE__ */ new Map();
    /** Running loops by step index. */
    loops = /* @__PURE__ */ new Map();
    /** Number of steps currently applied. */
    position = 0;
    /** Remember which properties the element's animations touch (union over `states`). */
    noteFlags(el, states) {
      const f = this.flags.get(el) ?? { transform: false, opacity: false, color: false, glow: false };
      for (const s of states) {
        if (s.dx || s.dy || s.scale !== 1 || s.pop !== 1 || s.rotate) f.transform = true;
        if (s.opacity !== 1 || s.dim) f.opacity = true;
        if (s.fill !== null || s.stroke !== null) f.color = true;
        if (s.glow) f.glow = true;
      }
      const layer = readLayer(el);
      if (layer.dx || layer.dy || layer.scale !== 1 || layer.rotate) f.transform = true;
      if (layer.opacity !== 1) f.opacity = true;
      if (layer.fill !== null || layer.stroke !== null) f.color = true;
      this.flags.set(el, f);
    }
    find(id2) {
      return Array.from(this.section.querySelectorAll("[id]")).find((e) => e.id === id2) ?? null;
    }
    /**
     * Cumulative changes along a path step for `el` starting in state `from` (first = start of the
     * motion): relative = the path's shape from where the element is; snap = its centre on the path.
     */
    pathSamples(step, el, from) {
      const svg = el.ownerSVGElement;
      let pts = this.paths.get(step.path ?? "");
      if (pts === void 0) {
        const path = step.path ? this.find(step.path) : null;
        pts = null;
        if (svg && path && "getTotalLength" in path) {
          try {
            pts = samplePath(path, svg);
          } catch {
            pts = null;
          }
        }
        this.paths.set(step.path ?? "", pts);
      }
      if (!pts || pts.length < 2) return [{ dx: 0, dy: 0, rotate: 0 }];
      const p0 = pts[0];
      let ox = -p0.x;
      let oy = -p0.y;
      if (step.snap) {
        const info = this.measure(el);
        const centre = applyToPoint(invert(info.toParent), info.center);
        ox = -(centre.x + info.layer.dx + from.dx);
        oy = -(centre.y + info.layer.dy + from.dy);
      }
      const a0 = p0.angle;
      return pts.map((p) => ({
        dx: p.x + ox,
        dy: p.y + oy,
        rotate: step.orient ? p.angle - a0 : 0
      }));
    }
    /** Index of the run whose first step has this id. */
    runIndex(stepId) {
      return this.runs.findIndex((r) => r.steps[0].id === stepId);
    }
    measure(el) {
      let info = this.info.get(el);
      if (!info) {
        info = measureElement(el);
        this.info.set(el, info);
      }
      return info;
    }
    glowOf(el, color) {
      const info = this.measure(el);
      if (info.glow) {
        info.glow.flood.setAttribute("flood-color", color);
        return info.glow;
      }
      const svg = el.ownerSVGElement;
      if (!svg) return void 0;
      const doc = el.ownerDocument;
      let size = 20;
      try {
        const b = el.getBBox();
        size = Math.max(2, Math.hypot(b.width, b.height) * 0.025);
      } catch {
      }
      const n = (svg.querySelectorAll("filter[data-ss-glow]").length + 1).toString();
      const filter = doc.createElementNS(SVG_NS, "filter");
      filter.setAttribute("id", `${el.id || "ss"}-ss-glow-${n}`);
      filter.setAttribute("data-ss-glow", "");
      for (const [k, v] of Object.entries({ x: "-50%", y: "-50%", width: "200%", height: "200%" })) {
        filter.setAttribute(k, v);
      }
      const prim = (name, attrs) => {
        const p = doc.createElementNS(SVG_NS, name);
        for (const [k, v] of Object.entries(attrs)) p.setAttribute(k, v);
        filter.append(p);
        return p;
      };
      prim("feMorphology", {
        in: "SourceAlpha",
        operator: "dilate",
        radius: String(size / 3),
        result: "d"
      });
      prim("feGaussianBlur", { in: "d", stdDeviation: String(size), result: "b" });
      const flood = prim("feFlood", { "flood-color": color, "flood-opacity": "0" });
      prim("feComposite", { in2: "b", operator: "in", result: "g" });
      const merge = doc.createElementNS(SVG_NS, "feMerge");
      for (const input of ["g", "SourceGraphic"]) {
        const node = doc.createElementNS(SVG_NS, "feMergeNode");
        node.setAttribute("in", input);
        merge.append(node);
      }
      filter.append(merge);
      svg.append(filter);
      const previous = el.getAttribute("filter");
      el.setAttribute("filter", `url(#${filter.id})`);
      info.glow = { filter, flood, previous };
      return info.glow;
    }
    /** Keyframe for state `s` (a step state; `composed`: already includes the layer state). */
    frame(el, s, composed = false) {
      const f = this.flags.get(el);
      const info = this.measure(el);
      const c = composed ? s : compose(info.layer, s);
      const k = {};
      if (f.transform) k.transform = toCss(transformFor(info, c));
      if (f.opacity) k.opacity = String(info.opacity * c.opacity * (c.dim ? DIM : 1));
      return k;
    }
    /**
     * Animations through `states` (two or more, evenly spaced) for one element, all with the same
     * timing. `composed`: the states already include the layer state (morphs).
     */
    animate(el, states, timing, composed = false) {
      const f = this.flags.get(el);
      const info = this.measure(el);
      const out = [];
      const frames = states.map((s) => this.frame(el, s, composed));
      if (Object.keys(frames[0]).length) out.push(el.animate(frames, timing));
      const a = composed ? states[0] : compose(info.layer, states[0]);
      const b = composed ? states.at(-1) : compose(info.layer, states.at(-1));
      if (f.color) {
        for (const shape of this.measure(el).shapes) {
          const kf = (s) => {
            const k = {};
            if (shape.el.getAttribute("data-ss-head") === "fill") {
              k.fill = s.stroke ?? shape.fill;
              return k;
            }
            if (shape.fill !== "none") k.fill = s.fill ?? shape.fill;
            if (shape.stroke !== "none") k.stroke = s.stroke ?? shape.stroke;
            return k;
          };
          if (Object.keys(kf(b)).length) {
            out.push(shape.el.animate([kf(a), kf(b)], { ...timing, easing: timing.easing }));
          }
        }
      }
      if (f.glow) {
        const glow = this.glowOf(el, b.glow ? b.glowColor : a.glowColor);
        if (glow) {
          out.push(glow.flood.animate([{ floodOpacity: a.glow }, { floodOpacity: b.glow }], timing));
        }
      }
      for (const anim of out)
        this.track(anim.effect instanceof KeyframeEffect ? anim.effect.target : el, anim);
      return out;
    }
    track(el, anim) {
      const list = this.anims.get(el) ?? [];
      list.push(anim);
      this.anims.set(el, list);
    }
    cancelAll() {
      for (const list of this.anims.values()) for (const a of list) a.cancel();
      this.anims.clear();
      this.pending = [];
    }
    /** Show the states after `k` steps instantly. */
    set(k) {
      this.token++;
      this.cancelAll();
      const states = this.seq[Math.max(0, Math.min(k, this.seq.length - 1))];
      for (const el of this.elements) {
        const s = get(states, el);
        this.animate(el, [s, s], { duration: 0, fill: "forwards" });
      }
      this.position = k;
      this.syncLoops(k);
    }
    // ---- loops ----
    loopStepIndexes() {
      return this.steps.map((s, i) => s.type === "loop" ? i : -1).filter((i) => i >= 0);
    }
    /** Create the loop animations of step `i` (delay = start within its run). */
    startLoop(i, delay, stagger) {
      const step = this.steps[i];
      const els = this.elementsOfStep(step);
      const period = step.period ?? 1200;
      const strength = step.strength ?? { pulse: 0.15, wiggle: 8, blink: 0.8, float: 10, spin: 1 }[step.loop ?? "pulse"];
      const states = this.seq[Math.min(i + 1, this.seq.length - 1)];
      const out = [];
      els.forEach((el, j) => {
        const info = this.measure(el);
        const box = this.displayedBox(el, states);
        const c = box ? { x: box.x + box.width / 2, y: box.y + box.height / 2 } : info.localCenter;
        const around = (t) => `translate(${c.x}px, ${c.y}px) ${t} translate(${-c.x}px, ${-c.y}px)`;
        const timing = {
          duration: period,
          delay: delay + j * stagger,
          iterations: step.repeat ?? Infinity,
          easing: step.loop === "spin" ? "linear" : "ease-in-out",
          composite: "add",
          fill: "none"
        };
        let frames;
        switch (step.loop) {
          case "wiggle":
            frames = [0, strength, 0, -strength, 0].map((a) => ({
              transform: around(`rotate(${a}deg)`)
            }));
            break;
          case "spin":
            frames = [0, 360 * strength].map((a) => ({ transform: around(`rotate(${a}deg)`) }));
            break;
          case "float": {
            const d = strength * info.rootToLocal;
            frames = [0, -d, 0].map((y) => ({ transform: `translate(0px, ${y}px)` }));
            break;
          }
          case "blink": {
            const s = compose(info.layer, get(states, el));
            const o = info.opacity * s.opacity * (s.dim ? DIM : 1);
            const low = o * Math.max(0, 1 - strength);
            frames = [{ opacity: o }, { opacity: low }, { opacity: o }];
            timing.composite = "replace";
            break;
          }
          default:
            frames = [1, 1 + strength, 1].map((k) => ({ transform: around(`scale(${k})`) }));
        }
        out.push(el.animate(frames, timing));
      });
      return out;
    }
    /**
     * The bounding box of an element's content in its own user space as shown in `states`: the
     * children's step and layer transforms applied (recursively; shapes use their own bbox).
     */
    displayedBox(el, states) {
      const kids = el.matches(SHAPES) ? [] : graphicChildren(el);
      if (!kids.length) {
        try {
          const b = el.getBBox();
          return { x: b.x, y: b.y, width: b.width, height: b.height };
        } catch {
          return null;
        }
      }
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      for (const child of kids) {
        const b = this.displayedBox(child, states);
        if (!b) continue;
        const info = this.measure(child);
        const m = transformFor(info, compose(info.layer, get(states, child)));
        for (const [x, y] of [
          [b.x, b.y],
          [b.x + b.width, b.y],
          [b.x, b.y + b.height],
          [b.x + b.width, b.y + b.height]
        ]) {
          const p = applyToPoint(m, { x, y });
          minX = Math.min(minX, p.x);
          minY = Math.min(minY, p.y);
          maxX = Math.max(maxX, p.x);
          maxY = Math.max(maxY, p.y);
        }
      }
      return minX <= maxX ? { x: minX, y: minY, width: maxX - minX, height: maxY - minY } : null;
    }
    /** Loops of steps before `k` run (re-created on top, same phase); later ones stop. */
    syncLoops(k) {
      for (const i of this.loopStepIndexes()) {
        const running = this.loops.get(i);
        if (i >= k) {
          running?.forEach((a) => a.cancel());
          this.loops.delete(i);
          continue;
        }
        const times = running?.map((a) => a.currentTime);
        running?.forEach((a) => a.cancel());
        const step = this.steps[i];
        const created = this.startLoop(i, 0, step.each ? step.stagger ?? 0 : 0);
        created.forEach((a, j) => {
          const t = times?.[j];
          if (typeof t === "number") a.currentTime = t;
          else a.currentTime = 0;
        });
        this.loops.set(i, created);
      }
    }
    stopLoops() {
      for (const list of this.loops.values()) list.forEach((a) => a.cancel());
      this.loops.clear();
    }
    /** Finish whatever is playing (jump to its end state). */
    settle() {
      if (this.pending.length) this.set(this.position);
    }
    play(run, reverse) {
      const startK = run.start;
      const endK = run.start + run.steps.length;
      const counts = run.steps.map((step) => Math.max(1, this.elementsOfStep(step).length));
      const timings = runTimings(run, (step) => counts[run.steps.indexOf(step)]);
      this.set(startK);
      const token = this.token;
      const created = [];
      const newLoops = [];
      run.steps.forEach((step, i) => {
        const before = this.seq[startK + i];
        const after = this.seq[startK + i + 1];
        const t = timings[i];
        const order = this.elementsOfStep(step);
        if (step.type === "loop") {
          if (!reverse) newLoops.push([startK + i, t.start, t.stagger]);
          return;
        }
        const changed = this.elements.filter((el) => !same(get(before, el), get(after, el)));
        for (const el of changed) {
          const j = Math.max(0, order.indexOf(el));
          const from = get(before, el);
          const states = step.type === "path" && order.includes(el) ? this.pathSamples(step, el, from).map((d) => ({
            ...from,
            dx: from.dx + d.dx,
            dy: from.dy + d.dy,
            rotate: from.rotate + d.rotate
          })) : [from, get(after, el)];
          created.push(
            ...this.animate(el, states, {
              duration: t.duration,
              delay: t.start + j * t.stagger,
              easing: t.easing,
              fill: "forwards"
            })
          );
        }
      });
      if (reverse) {
        for (const a of created) {
          a.finish();
          a.reverse();
        }
      }
      this.syncLoops(startK);
      for (const [i, delay, stagger] of newLoops)
        this.loops.set(i, this.startLoop(i, delay, stagger));
      this.pending = created;
      this.position = reverse ? startK : endK;
      return Promise.all(created.map((a) => a.finished.catch(() => void 0))).then(() => {
        if (token === this.token) this.set(this.position);
      });
    }
    elementsOfStep(step) {
      const t = Array.from(this.section.querySelectorAll("[id]")).find(
        (e) => e.id === step.target
      );
      if (!t) return [];
      return step.each ? graphicChildren(t) : [t];
    }
    /** Play run `i` forward (from the state before it). */
    playRun(i) {
      const run = this.runs[i];
      return run ? this.play(run, false) : Promise.resolve();
    }
    /** Play run `i` backwards (to the state before it). */
    reverseRun(i) {
      const run = this.runs[i];
      return run ? this.play(run, true) : Promise.resolve();
    }
    /** Steps applied after the given runs (by index), assuming runs play in order. */
    positionAfter(runIndex) {
      const run = this.runs[runIndex];
      return run ? run.start + run.steps.length : 0;
    }
    /** Remove every animation and everything added to the DOM (back to the authored markup). */
    reset() {
      this.token++;
      this.cancelAll();
      this.stopLoops();
      for (const info of this.info.values()) {
        if (info.glow) {
          info.glow.filter.remove();
          const el = [...this.info.entries()].find(([, i]) => i === info)?.[0];
          if (el) {
            if (info.glow.previous === null) el.removeAttribute("filter");
            else el.setAttribute("filter", info.glow.previous);
          }
        }
      }
      this.info.clear();
      this.position = 0;
    }
    // ---- cross-slide ----
    svgElements() {
      return Array.from(this.section.querySelectorAll("svg[data-ss-svg] [id]")).filter(
        (e) => e.closest("section") === this.section && !NON_GRAPHIC.has(e.localName)
      );
    }
    /** Composed state (layer + steps) of an element at the current position. */
    displayedState(el) {
      const states = this.seq[Math.max(0, Math.min(this.position, this.seq.length - 1))];
      return compose(readLayer(el), get(states, el));
    }
    /** States of the slide's SVG elements that differ from their original markup, by id. */
    displayed() {
      const out = /* @__PURE__ */ new Map();
      for (const el of this.svgElements()) {
        const s = this.displayedState(el);
        if (!same(s, INITIAL)) out.set(el.id, s);
      }
      return out;
    }
    /** Ids of the slide's SVG elements (to know which ones a previous slide shares). */
    ids() {
      return new Set(this.svgElements().map((e) => e.id));
    }
    /**
     * Morph shared elements from the previous slide's displayed states (`from`, by id; ids in
     * `shared` but missing in `from` were in their original state) to this slide's current state.
     */
    morphFrom(from, shared, timing) {
      const token = this.token;
      const created = [];
      for (const el of this.svgElements()) {
        if (!shared.has(el.id)) continue;
        const a = from.get(el.id) ?? { ...INITIAL };
        const b = this.displayedState(el);
        if (same(a, b)) continue;
        this.noteFlags(el, [a, b]);
        created.push(...this.animate(el, [a, b], { ...timing, fill: "backwards" }, true));
      }
      this.pending.push(...created);
      return Promise.all(created.map((x) => x.finished.catch(() => void 0))).then(() => {
        created.forEach((x) => x.cancel());
        if (token === this.token) this.pending = this.pending.filter((x) => !created.includes(x));
      });
    }
    /** The layer state each element shows at the end of all steps (for "Duplicate with end state"). */
    endLayers() {
      const last = this.seq.at(-1);
      const out = /* @__PURE__ */ new Map();
      for (const el of this.svgElements()) {
        const layer = toLayer(compose(readLayer(el), get(last, el)));
        if (!isLayerIdentity(layer) || !isLayerIdentity(readLayer(el))) out.set(el.id, layer);
      }
      return out;
    }
    /** The initial state (no step applied) as a plain object, for tests. */
    static initial() {
      return { ...INITIAL };
    }
  };

  // src/plugin.ts
  var animators = /* @__PURE__ */ new WeakMap();
  var current = null;
  function animatorOf(section) {
    let a = animators.get(section);
    if (!a) {
      a = new SlideAnimator(section);
      animators.set(section, a);
    }
    return a;
  }
  function stepFragments(event) {
    const list = event.fragments ?? (event.fragment ? [event.fragment] : []);
    return list.filter((f) => f.hasAttribute("data-svg-step"));
  }
  function isAutoAnimatePair(a, b) {
    if (!a.hasAttribute("data-auto-animate") || !b.hasAttribute("data-auto-animate")) return false;
    const later = a.compareDocumentPosition(b) & 4 ? b : a;
    return !later.hasAttribute("data-auto-animate-restart");
  }
  function morphTiming(section, config) {
    const secs = (attr, fallback, d) => {
      const v = Number.parseFloat(section.getAttribute(attr) ?? String(fallback ?? d));
      return Number.isFinite(v) && v >= 0 ? v * 1e3 : d * 1e3;
    };
    return {
      duration: secs("data-auto-animate-duration", config.autoAnimateDuration, 1),
      delay: secs("data-auto-animate-delay", 0, 0),
      easing: section.getAttribute("data-auto-animate-easing") ?? (typeof config.autoAnimateEasing === "string" ? config.autoAnimateEasing : "ease")
    };
  }
  function morph(previous, next2, timing) {
    const shared = new Set([...next2.ids()].filter((id2) => previous.ids().has(id2)));
    if (!shared.size) return Promise.resolve();
    return next2.morphFrom(previous.displayed(), shared, timing);
  }
  function enter(section, previousSlide, config = {}) {
    const previous = current;
    previous?.settle();
    if (!section) {
      current = null;
      return;
    }
    const a = animatorOf(section);
    current = a;
    a.reset();
    const visible = Array.from(section.querySelectorAll("[data-svg-step].visible")).map((f) => a.runIndex(f.getAttribute("data-svg-step"))).filter((i) => i >= 0);
    a.set(visible.length ? a.positionAfter(Math.max(...visible)) : 0);
    const prev = previousSlide && previous?.section === previousSlide ? previous : null;
    const morphing = prev && config.autoAnimate !== false && isAutoAnimatePair(prev.section, section) ? morph(prev, a, morphTiming(section, config)) : Promise.resolve();
    if (!visible.length && a.runs[0]?.trigger === "entry") {
      void morphing.then(() => {
        if (current === a && a.position === 0) void a.playRun(0);
      });
    }
  }
  var id = "svg-anim";
  function init(deck) {
    injectStyle(document);
    const config = deck.getConfig().svgAnim ?? {};
    if (config.manual) return;
    deck.on("ready", (e) => enter(e.currentSlide));
    deck.on("slidechanged", (e) => enter(e.currentSlide, e.previousSlide, deck.getConfig()));
    deck.on("fragmentshown", (e) => {
      const section = e.fragment?.closest("section");
      if (!section) return;
      for (const f of stepFragments(e)) {
        const a = animatorOf(section);
        a.settle();
        void a.playRun(a.runIndex(f.getAttribute("data-svg-step")));
      }
    });
    deck.on("fragmenthidden", (e) => {
      const section = e.fragment?.closest("section");
      if (!section) return;
      for (const f of stepFragments(e)) {
        const a = animatorOf(section);
        a.settle();
        void a.reverseRun(a.runIndex(f.getAttribute("data-svg-step")));
      }
    });
    if (deck.isReady()) enter(deck.getCurrentSlide());
  }
  var editor = {
    /** Run ids (first step ids of click runs) and entry runs of the slide, in play order. */
    runs(section) {
      return new SlideAnimator(section).runs.map((r) => ({ id: r.steps[0].id, trigger: r.trigger }));
    },
    /**
     * Show the slide after the runs up to and including `lastRunId` (null: the initial state of the
     * animations; undefined: reset to the authored markup).
     */
    show(section, lastRunId) {
      injectStyle(section.ownerDocument);
      const prev = animators.get(section);
      prev?.reset();
      if (lastRunId === void 0) {
        animators.delete(section);
        return;
      }
      const a = new SlideAnimator(section);
      animators.set(section, a);
      a.set(lastRunId === null ? 0 : a.positionAfter(a.runIndex(lastRunId)));
    },
    /** Play one run from the state before it. */
    play(section, runId) {
      injectStyle(section.ownerDocument);
      let a = animators.get(section);
      if (!a) {
        a = new SlideAnimator(section);
        animators.set(section, a);
      }
      return a.playRun(a.runIndex(runId));
    },
    reset(section) {
      animators.get(section)?.reset();
      animators.delete(section);
    },
    /** The layer state of each group at the end of the slide's steps (by id). */
    endLayers(section) {
      return Object.fromEntries(new SlideAnimator(section).endLayers());
    },
    /** The `transform` attribute value that shows a layer state on `el`. */
    layerTransform(el, layer) {
      return layerTransform(el, layer);
    },
    /** Play the morph from `previous` (at the end of its steps) into `section` (initial state). */
    playMorph(previous, section, timing = { duration: 1e3, delay: 0, easing: "ease" }) {
      injectStyle(section.ownerDocument);
      const prev = new SlideAnimator(previous);
      prev.position = prev.steps.length;
      let a = animators.get(section);
      if (!a) {
        a = new SlideAnimator(section);
        animators.set(section, a);
      }
      return morph(prev, a, timing);
    }
  };
  return __toCommonJS(index_exports);
})();
