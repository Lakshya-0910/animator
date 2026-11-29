//// Convert each shape into a list of points called a RenderPath.
import gleam/int
import gleam/list
import shape.{type Path, type Point, type Shape, Circle, ColorShape, Curve, Line, Point, Polygon}

/// One path as canvas.mjs setDrawing consumes it (field by field): the
/// polyline, stroke colour/width, and the start and end times (in tenths of a second)
/// between which the reveal runs — so the renderer's clock needs no shape
/// knowledge.
pub type RenderPath {
  RenderPath(
    points: List(Point),
    thickness: Float,
    color: String,
    start: Float,
    end: Float,
  )
}

// ── The canvas (canvas.mjs) ───────────────────────────────────────────────────

/// Replace the drawing being animated in the page's
/// `<canvas id="animation-canvas">` element. If that element doesn't appear within
/// about 10 seconds, this logs an error to the browser console. This keeps the
/// current time, so a drawing that replaces a finished one appears complete. To
/// animate it from the start, also call reset_clock.
@external(javascript, "./canvas.mjs", "setDrawing")
pub fn set_drawing(paths: List(RenderPath)) -> Nil

/// Set the animation's speed, as a multiple of its normal speed: 1.0 is normal and
/// is where it starts, 0.0 pauses, and a negative rate plays it backward.
/// Time stops at the start of the drawing and when its last path finishes, so
/// playing a finished drawing again takes a call to reset_clock.
@external(javascript, "./canvas.mjs", "setSpeed")
pub fn set_speed(rate: Float) -> Nil

/// Jump the animation back to its start, where the canvas is empty.
@external(javascript, "./canvas.mjs", "resetClock")
pub fn reset_clock() -> Nil

pub fn render_path(path: Path, default_color: String) -> RenderPath {
    let #(pts, color) = shape_points_and_color(path.shape, default_color)
    RenderPath(pts, path.thickness, color, path.start, path.end)
  
}

fn shape_points_and_color(
  s: Shape,
  color: String,
) -> #(List(Point), String){
  case s{
    Line(a, b) -> #([a, b], color)
    Circle(center, radius) -> #(regular_ngon(center, radius, 64), color)
    Polygon(center, radius, sides) -> #(
      regular_ngon(center, radius, int.min(sides, 128)), color
    )
    Curve(a, ctrl, b) -> #(sample_quadratic(a, ctrl, b, 32), color)
    ColorShape(inner, custom_color) -> shape_points_and_color(inner, custom_color)
  }
}

fn index_range(from: Int, to: Int) -> List(Int) {
  case from > to {
    True -> []
    False -> [from, ..index_range(from + 1, to)]
  }
}

fn wrap_angle(x: Float) -> Float {
  let pi = 3.141592653589793
  let two_pi = 6.283185307179586
  case x >. pi {
    True -> wrap_angle(x -. two_pi)
    False ->
      case x <. { 0.0 -. pi } {
        True -> wrap_angle(x +. two_pi)
        False -> x
      }
  }
}

fn sin_f(rad: Float) -> Float {
  let x = wrap_angle(rad)
  let x2 = x *. x
  x
  +. { { 0.0 -. 1.0 } *. x *. x2 /. 6.0 }
  +. { x *. x2 *. x2 /. 120.0 }
  +. { { 0.0 -. 1.0 } *. x *. x2 *. x2 *. x2 /. 5040.0 }
}

fn cos_f(rad: Float) -> Float {
  let x = wrap_angle(rad)
  let x2 = x *. x
  1.0
  +. { { 0.0 -. 1.0 } *. x2 /. 2.0 }
  +. { x2 *. x2 /. 24.0 }
  +. { { 0.0 -. 1.0 } *. x2 *. x2 *. x2 /. 720.0 }
}

fn regular_ngon(center: Point, radius: Float, sides: Int) -> List(Point) {
  let n = int.max(sides, 3)
  let two_pi = 6.283185307179586
  list.map(index_range(0, n), fn(i) {
    let theta =
      two_pi *. int.to_float(i) /. int.to_float(n) -. 1.5707963267948966
    Point(
      center.x +. radius *. cos_f(theta),
      center.y +. radius *. sin_f(theta),
    )
  })
}

fn sample_quadratic(
  a: Point,
  ctrl: Point,
  b: Point,
  steps: Int,
) -> List(Point) {
  let n = int.max(steps, 1)
  list.map(index_range(0, n), fn(i) {
    let t = int.to_float(i) /. int.to_float(n)
    let u = 1.0 -. t
    let x = u *. u *. a.x +. 2.0 *. u *. t *. ctrl.x +. t *. t *. b.x
    let y = u *. u *. a.y +. 2.0 *. u *. t *. ctrl.y +. t *. t *. b.y
    Point(x, y)
  })
}
