//// Drawing a program: call its draw function on the shape slider's value and
//// convert the list it returns into the Paths the animator renders.
////
//// The user's integers become the Float fields the geometry needs.

import errors.{type EvalError, BadDrawing, PathLimit}
import evaluator.{type GlobalFrame, type Value, VData, VInt, VList}
import gleam/int
import gleam/list
import gleam/result
import limits
import shape.{type Path, type Point, type Shape, Circle, ColorShape, Curve, Line, Path, Point, Polygon,}

/// Call the program's draw function on shape_slider, returning its list of
/// paths or the evaluation error, so the app can show failures.
pub fn try_draw(
  shape_slider: Int,
  global: GlobalFrame,
) -> Result(List(Path), EvalError) {
  case evaluator.run("draw", [VInt(shape_slider)], global) {
    Ok(VList(items)) ->
      // The step allowance bounds what evaluation can build, but the
      // renderer redraws every path each frame, so a finished drawing is
      // also capped.
      case list.length(items) > limits.path_limit {
        True -> Error(PathLimit)
        False -> list.try_map(items, to_path)
      }
    Ok(_) -> Error(BadDrawing("return value of draw is not a list"))
    Error(err) -> Error(err)
  }
}

fn to_path(v: Value) -> Result(Path, EvalError) {
  case v {
    VData("Path", [shape, VInt(start), VInt(end), VInt(thickness)]) -> {
      use s <- result.try(to_shape(shape))
      Ok(Path(
        s,
        int.to_float(start),
        int.to_float(end),
        int.to_float(thickness),
      ))
    }
    _ -> Error(BadDrawing("some element is not a well-formed path"))
  }
}

fn to_shape(v: Value) -> Result(Shape, EvalError) {
  case v {
    VData("Line", [start, end]) -> {
      use a <- result.try(to_point(start))
      use b <- result.try(to_point(end))
      Ok(Line(a, b))
    }
    VData("Circle", [center, VInt(radius)]) -> {
      use c <- result.try(to_point(center))
      case radius >= 0{
        True -> Ok(Circle(c, int.to_float(radius)))
        False -> Error(BadDrawing("Circle radius must be non-negative"))
      }
    }

    VData("Polygon", [center, VInt(radius), VInt(sides)]) -> {
      use c <- result.try(to_point(center))
      case radius >= 0 && sides >= 3{
        True -> Ok(Polygon(c, int.to_float(radius), sides))
        False -> Error(BadDrawing("Polygon needs non-negative radius and at least 3 sides",))
      }
    }

    VData("Curve", [start, control, end]) -> {
      use a <- result.try(to_point(start))
      use ctrl <- result.try(to_point(control))
      use b <- result.try(to_point(end))
      Ok(Curve(a, ctrl, b))
    }

    VData("ColorShape", [inner, VInt(color_code)]) -> {
      use s <- result.try(to_shape(inner))
      Ok(ColorShape(s, color_from_code(color_code)))
    }
    _ -> Error(BadDrawing("a Path's shape must be a recognized shape"))
  }
}

fn color_from_code(code: Int) -> String{
  case code{
    1 -> "#ef4444"
    2 -> "#f97316"
    3 -> "#eab308"
    4 -> "#22c55e"
    5 -> "#14b8a6"
    6 -> "#3b82f6"
    7 -> "#a855f7"
    8 -> "#ec4899"
    9 -> "#f9fafb"
    _ -> "#111827"
  }
}

fn to_point(v: Value) -> Result(Point, EvalError) {
  case v {
    VData("Point", [VInt(x), VInt(y)]) ->
      Ok(Point(int.to_float(x), int.to_float(y)))
    _ -> Error(BadDrawing("expected a Point"))
  }
}
