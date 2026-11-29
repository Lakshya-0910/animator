//# sourceMappingURL=render.mjs.map
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import {
  setDrawing as set_drawing,
  setSpeed as set_speed,
  resetClock as reset_clock,
} from "./canvas.mjs";
import {
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  divideFloat,
} from "./gleam.mjs";
import * as $shape from "./shape.mjs";
import { Circle, ColorShape, Curve, Line, Point, Polygon } from "./shape.mjs";

export { reset_clock, set_drawing, set_speed };

export class RenderPath extends $CustomType {
  constructor(points, thickness, color, start, end) {
    super();
    this.points = points;
    this.thickness = thickness;
    this.color = color;
    this.start = start;
    this.end = end;
  }
}
export const RenderPath$RenderPath = (points, thickness, color, start, end) =>
  new RenderPath(points, thickness, color, start, end);
export const RenderPath$isRenderPath = (value) => value instanceof RenderPath;
export const RenderPath$RenderPath$points = (value) => value.points;
export const RenderPath$RenderPath$0 = (value) => value.points;
export const RenderPath$RenderPath$thickness = (value) => value.thickness;
export const RenderPath$RenderPath$1 = (value) => value.thickness;
export const RenderPath$RenderPath$color = (value) => value.color;
export const RenderPath$RenderPath$2 = (value) => value.color;
export const RenderPath$RenderPath$start = (value) => value.start;
export const RenderPath$RenderPath$3 = (value) => value.start;
export const RenderPath$RenderPath$end = (value) => value.end;
export const RenderPath$RenderPath$4 = (value) => value.end;

function index_range(from, to) {
  let $ = from > to;
  if ($) {
    return $List$Empty$const;
  } else {
    return listPrepend(from, index_range(from + 1, to));
  }
}

function sample_quadratic(a, ctrl, b, steps) {
  let n = $int.max(steps, 1);
  return $list.map(
    index_range(0, n),
    (i) => {
      let t = divideFloat($int.to_float(i), $int.to_float(n));
      let u = 1.0 - t;
      let x = (((u * u) * a.x) + (((2.0 * u) * t) * ctrl.x)) + ((t * t) * b.x);
      let y = (((u * u) * a.y) + (((2.0 * u) * t) * ctrl.y)) + ((t * t) * b.y);
      return new Point(x, y);
    },
  );
}

function wrap_angle(loop$x) {
  while (true) {
    let x = loop$x;
    let pi = 3.141592653589793;
    let two_pi = 6.283185307179586;
    let $ = x > pi;
    if ($) {
      loop$x = x - two_pi;
    } else {
      let $1 = x < (0.0 - pi);
      if ($1) {
        loop$x = x + two_pi;
      } else {
        return x;
      }
    }
  }
}

function sin_f(rad) {
  let x = wrap_angle(rad);
  let x2 = x * x;
  return ((x + (((((0.0 - 1.0) * x) * x2)) / 6.0)) + ((((x * x2) * x2)) / 120.0)) + (((((((0.0 - 1.0) * x) * x2) * x2) * x2)) / 5040.0);
}

function cos_f(rad) {
  let x = wrap_angle(rad);
  let x2 = x * x;
  return ((1.0 + ((((0.0 - 1.0) * x2)) / 2.0)) + (((x2 * x2)) / 24.0)) + ((((((0.0 - 1.0) * x2) * x2) * x2)) / 720.0);
}

function regular_ngon(center, radius, sides) {
  let n = $int.max(sides, 3);
  let two_pi = 6.283185307179586;
  return $list.map(
    index_range(0, n),
    (i) => {
      let theta = (divideFloat((two_pi * $int.to_float(i)), $int.to_float(n))) - 1.5707963267948966;
      return new Point(
        center.x + (radius * cos_f(theta)),
        center.y + (radius * sin_f(theta)),
      );
    },
  );
}

function shape_points_and_color(loop$s, loop$color) {
  while (true) {
    let s = loop$s;
    let color = loop$color;
    if (s instanceof Line) {
      let a = s.start;
      let b = s.end;
      return [listPrepend(a, listPrepend(b, $List$Empty$const)), color];
    } else if (s instanceof Circle) {
      let center = s.center;
      let radius = s.radius;
      return [regular_ngon(center, radius, 64), color];
    } else if (s instanceof Polygon) {
      let center = s.center;
      let radius = s.radius;
      let sides = s.sides;
      return [regular_ngon(center, radius, $int.min(sides, 128)), color];
    } else if (s instanceof Curve) {
      let a = s.start;
      let ctrl = s.control;
      let b = s.end;
      return [sample_quadratic(a, ctrl, b, 32), color];
    } else {
      let inner = s.inner;
      let custom_color = s.color;
      loop$s = inner;
      loop$color = custom_color;
    }
  }
}

export function render_path(path, default_color) {
  let $ = shape_points_and_color(path.shape, default_color);
  let pts = $[0];
  let color = $[1];
  return new RenderPath(pts, path.thickness, color, path.start, path.end);
}
