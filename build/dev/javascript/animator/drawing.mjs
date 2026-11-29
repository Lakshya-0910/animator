//# sourceMappingURL=drawing.mjs.map
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $errors from "./errors.mjs";
import { BadDrawing, EvalError$PathLimit$const } from "./errors.mjs";
import * as $evaluator from "./evaluator.mjs";
import { VData, VInt, VList } from "./evaluator.mjs";
import {
  Ok,
  Error,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
} from "./gleam.mjs";
import * as $limits from "./limits.mjs";
import * as $shape from "./shape.mjs";
import { Circle, ColorShape, Curve, Line, Path, Point, Polygon } from "./shape.mjs";

function color_from_code(code) {
  if (code === 1) {
    return "#ef4444";
  } else if (code === 2) {
    return "#f97316";
  } else if (code === 3) {
    return "#eab308";
  } else if (code === 4) {
    return "#22c55e";
  } else if (code === 5) {
    return "#14b8a6";
  } else if (code === 6) {
    return "#3b82f6";
  } else if (code === 7) {
    return "#a855f7";
  } else if (code === 8) {
    return "#ec4899";
  } else if (code === 9) {
    return "#f9fafb";
  } else {
    return "#111827";
  }
}

function to_point(v) {
  if (v instanceof VData) {
    let $ = v.fields;
    if ($ instanceof $Empty) {
      return new Error(new BadDrawing("expected a Point"));
    } else {
      let $1 = $.tail;
      if ($1 instanceof $Empty) {
        return new Error(new BadDrawing("expected a Point"));
      } else if ($1.tail instanceof $Empty) {
        let $2 = $.head;
        if ($2 instanceof VInt) {
          let $3 = $1.head;
          if ($3 instanceof VInt && v.tag === "Point") {
            let x = $2[0];
            let y = $3[0];
            return new Ok(new Point($int.to_float(x), $int.to_float(y)));
          } else {
            return new Error(new BadDrawing("expected a Point"));
          }
        } else {
          return new Error(new BadDrawing("expected a Point"));
        }
      } else {
        return new Error(new BadDrawing("expected a Point"));
      }
    }
  } else {
    return new Error(new BadDrawing("expected a Point"));
  }
}

function to_shape(v) {
  if (v instanceof VData) {
    let $ = v.fields;
    if ($ instanceof $Empty) {
      return new Error(
        new BadDrawing("a Path's shape must be a recognized shape"),
      );
    } else {
      let $1 = $.tail;
      if ($1 instanceof $Empty) {
        return new Error(
          new BadDrawing("a Path's shape must be a recognized shape"),
        );
      } else {
        let $2 = $1.tail;
        if ($2 instanceof $Empty) {
          let $3 = v.tag;
          if ($3 === "Line") {
            let start = $.head;
            let end = $1.head;
            return $result.try$(
              to_point(start),
              (a) => {
                return $result.try$(
                  to_point(end),
                  (b) => { return new Ok(new Line(a, b)); },
                );
              },
            );
          } else if ($3 === "Circle") {
            let $4 = $1.head;
            if ($4 instanceof VInt) {
              let center = $.head;
              let radius = $4[0];
              return $result.try$(
                to_point(center),
                (c) => {
                  let $5 = radius >= 0;
                  if ($5) {
                    return new Ok(new Circle(c, $int.to_float(radius)));
                  } else {
                    return new Error(
                      new BadDrawing("Circle radius must be non-negative"),
                    );
                  }
                },
              );
            } else {
              return new Error(
                new BadDrawing("a Path's shape must be a recognized shape"),
              );
            }
          } else if ($3 === "ColorShape") {
            let $4 = $1.head;
            if ($4 instanceof VInt) {
              let inner = $.head;
              let color_code = $4[0];
              return $result.try$(
                to_shape(inner),
                (s) => {
                  return new Ok(new ColorShape(s, color_from_code(color_code)));
                },
              );
            } else {
              return new Error(
                new BadDrawing("a Path's shape must be a recognized shape"),
              );
            }
          } else {
            return new Error(
              new BadDrawing("a Path's shape must be a recognized shape"),
            );
          }
        } else if ($2.tail instanceof $Empty) {
          let $3 = $1.head;
          if ($3 instanceof VInt) {
            let $4 = $2.head;
            if ($4 instanceof VInt) {
              let $5 = v.tag;
              if ($5 === "Polygon") {
                let center = $.head;
                let radius = $3[0];
                let sides = $4[0];
                return $result.try$(
                  to_point(center),
                  (c) => {
                    let $6 = (radius >= 0) && (sides >= 3);
                    if ($6) {
                      return new Ok(
                        new Polygon(c, $int.to_float(radius), sides),
                      );
                    } else {
                      return new Error(
                        new BadDrawing(
                          "Polygon needs non-negative radius and at least 3 sides",
                        ),
                      );
                    }
                  },
                );
              } else if ($5 === "Curve") {
                let start = $.head;
                let control = $3;
                let end = $4;
                return $result.try$(
                  to_point(start),
                  (a) => {
                    return $result.try$(
                      to_point(control),
                      (ctrl) => {
                        return $result.try$(
                          to_point(end),
                          (b) => { return new Ok(new Curve(a, ctrl, b)); },
                        );
                      },
                    );
                  },
                );
              } else {
                return new Error(
                  new BadDrawing("a Path's shape must be a recognized shape"),
                );
              }
            } else if (v.tag === "Curve") {
              let start = $.head;
              let control = $3;
              let end = $4;
              return $result.try$(
                to_point(start),
                (a) => {
                  return $result.try$(
                    to_point(control),
                    (ctrl) => {
                      return $result.try$(
                        to_point(end),
                        (b) => { return new Ok(new Curve(a, ctrl, b)); },
                      );
                    },
                  );
                },
              );
            } else {
              return new Error(
                new BadDrawing("a Path's shape must be a recognized shape"),
              );
            }
          } else if (v.tag === "Curve") {
            let start = $.head;
            let control = $3;
            let end = $2.head;
            return $result.try$(
              to_point(start),
              (a) => {
                return $result.try$(
                  to_point(control),
                  (ctrl) => {
                    return $result.try$(
                      to_point(end),
                      (b) => { return new Ok(new Curve(a, ctrl, b)); },
                    );
                  },
                );
              },
            );
          } else {
            return new Error(
              new BadDrawing("a Path's shape must be a recognized shape"),
            );
          }
        } else {
          return new Error(
            new BadDrawing("a Path's shape must be a recognized shape"),
          );
        }
      }
    }
  } else {
    return new Error(
      new BadDrawing("a Path's shape must be a recognized shape"),
    );
  }
}

function to_path(v) {
  if (v instanceof VData) {
    let $ = v.fields;
    if ($ instanceof $Empty) {
      return new Error(new BadDrawing("some element is not a well-formed path"));
    } else {
      let $1 = $.tail;
      if ($1 instanceof $Empty) {
        return new Error(
          new BadDrawing("some element is not a well-formed path"),
        );
      } else {
        let $2 = $1.tail;
        if ($2 instanceof $Empty) {
          return new Error(
            new BadDrawing("some element is not a well-formed path"),
          );
        } else {
          let $3 = $2.tail;
          if ($3 instanceof $Empty) {
            return new Error(
              new BadDrawing("some element is not a well-formed path"),
            );
          } else if ($3.tail instanceof $Empty) {
            let $4 = $1.head;
            if ($4 instanceof VInt) {
              let $5 = $2.head;
              if ($5 instanceof VInt) {
                let $6 = $3.head;
                if ($6 instanceof VInt && v.tag === "Path") {
                  let shape = $.head;
                  let start = $4[0];
                  let end = $5[0];
                  let thickness = $6[0];
                  return $result.try$(
                    to_shape(shape),
                    (s) => {
                      return new Ok(
                        new Path(
                          s,
                          $int.to_float(start),
                          $int.to_float(end),
                          $int.to_float(thickness),
                        ),
                      );
                    },
                  );
                } else {
                  return new Error(
                    new BadDrawing("some element is not a well-formed path"),
                  );
                }
              } else {
                return new Error(
                  new BadDrawing("some element is not a well-formed path"),
                );
              }
            } else {
              return new Error(
                new BadDrawing("some element is not a well-formed path"),
              );
            }
          } else {
            return new Error(
              new BadDrawing("some element is not a well-formed path"),
            );
          }
        }
      }
    }
  } else {
    return new Error(new BadDrawing("some element is not a well-formed path"));
  }
}

/**
 * Call the program's draw function on shape_slider, returning its list of
 * paths or the evaluation error, so the app can show failures.
 */
export function try_draw(shape_slider, global) {
  let $ = $evaluator.run(
    "draw",
    listPrepend(new VInt(shape_slider), $List$Empty$const),
    global,
  );
  if ($ instanceof Ok) {
    let $1 = $[0];
    if ($1 instanceof VList) {
      let items = $1[0];
      let $2 = $list.length(items) > $limits.path_limit;
      if ($2) {
        return new Error(EvalError$PathLimit$const);
      } else {
        return $list.try_map(items, to_path);
      }
    } else {
      return new Error(new BadDrawing("return value of draw is not a list"));
    }
  } else {
    return $;
  }
}
