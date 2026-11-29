//# sourceMappingURL=app.mjs.map
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $lustre from "../lustre/lustre.mjs";
import * as $attr from "../lustre/lustre/attribute.mjs";
import * as $effect from "../lustre/lustre/effect.mjs";
import * as $element from "../lustre/lustre/element.mjs";
import * as $html from "../lustre/lustre/element/html.mjs";
import * as $event from "../lustre/lustre/event.mjs";
import * as $builtins from "./builtins.mjs";
import * as $data from "./data.mjs";
import * as $drawing from "./drawing.mjs";
import * as $editor from "./editor.mjs";
import * as $errors from "./errors.mjs";
import {
  Ok,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  makeError,
} from "./gleam.mjs";
import * as $parser from "./parser.mjs";
import * as $render from "./render.mjs";
import * as $shape from "./shape.mjs";

const FILEPATH = "src/app.gleam";

export class Model extends $CustomType {
  constructor(source, code_open, error, shape_slider, speed, library) {
    super();
    this.source = source;
    this.code_open = code_open;
    this.error = error;
    this.shape_slider = shape_slider;
    this.speed = speed;
    this.library = library;
  }
}
export const Model$Model = (source, code_open, error, shape_slider, speed, library) =>
  new Model(source, code_open, error, shape_slider, speed, library);
export const Model$isModel = (value) => value instanceof Model;
export const Model$Model$source = (value) => value.source;
export const Model$Model$0 = (value) => value.source;
export const Model$Model$code_open = (value) => value.code_open;
export const Model$Model$1 = (value) => value.code_open;
export const Model$Model$error = (value) => value.error;
export const Model$Model$2 = (value) => value.error;
export const Model$Model$shape_slider = (value) => value.shape_slider;
export const Model$Model$3 = (value) => value.shape_slider;
export const Model$Model$speed = (value) => value.speed;
export const Model$Model$4 = (value) => value.speed;
export const Model$Model$library = (value) => value.library;
export const Model$Model$5 = (value) => value.library;

export class SetCode extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetCode = ($0) => new SetCode($0);
export const Msg$isSetCode = (value) => value instanceof SetCode;
export const Msg$SetCode$0 = (value) => value[0];

export class SelectDrawing extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SelectDrawing = ($0) => new SelectDrawing($0);
export const Msg$isSelectDrawing = (value) => value instanceof SelectDrawing;
export const Msg$SelectDrawing$0 = (value) => value[0];

export class SetShapeSlider extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetShapeSlider = ($0) => new SetShapeSlider($0);
export const Msg$isSetShapeSlider = (value) => value instanceof SetShapeSlider;
export const Msg$SetShapeSlider$0 = (value) => value[0];

export class SetSpeed extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetSpeed = ($0) => new SetSpeed($0);
export const Msg$isSetSpeed = (value) => value instanceof SetSpeed;
export const Msg$SetSpeed$0 = (value) => value[0];

export class ToggleCode extends $CustomType {}
export const Msg$ToggleCode$const = new ToggleCode();
export const Msg$ToggleCode = () => Msg$ToggleCode$const;
export const Msg$isToggleCode = (value) => value instanceof ToggleCode;

const stroke_color = "#f9fafb";

const new_drawing_template = "fn draw(shape_slider: Int) -> List(Path) {\n [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n";

/**
 * Your app's public address, once you've deployed it in Problem 13, such as
 * "https://your-username.github.io/animator/".
 */
export const public_url = "https://lakshya-0910.github.io/animator/";

/**
 * Set to True if you would like your app's URL included in the course gallery.
 */
export const include_app_in_gallery = true;

/**
 * A link to your video from Problem 14, which anyone with the link can watch.
 */
export const video_url = "";

/**
 * Set to True if you would like your video included in the course gallery.
 */
export const include_video_in_gallery = false;

function speed_effect(speed_tenths) {
  let rate = $int.to_float(speed_tenths) / 10.0;
  return $effect.from((_) => { return $render.set_speed(rate); });
}

export function init(_) {
  let initial_shape = 10;
  let initial_speed = 10;
  let lib = $data.load_library();
  let initial_source = $data.get_source(lib, lib.current);
  return [
    new Model(initial_source, true, "", initial_shape, initial_speed, lib),
    $effect.batch(
      listPrepend(
        speed_effect(initial_speed),
        listPrepend(
          $editor.mount(initial_source, (var0) => { return new SetCode(var0); }),
          listPrepend(
            $effect.from(
              (dispatch) => { return dispatch(new SetCode(initial_source)); },
            ),
            $List$Empty$const,
          ),
        ),
      ),
    ),
  ];
}

function run_source(shape_slider, source) {
  let $ = $parser.parse_program(source, $builtins.global_frame());
  if ($ instanceof Ok) {
    let program = $[0];
    let _pipe = $drawing.try_draw(shape_slider, program);
    return $result.map_error(_pipe, $errors.error_message);
  } else {
    return $;
  }
}

function animate_paths(paths) {
  let rendered = $list.map(
    paths,
    (p) => { return $render.render_path(p, stroke_color); },
  );
  return $effect.from((_) => { return $render.set_drawing(rendered); });
}

function eval_and_animate(model, source, shape_slider) {
  let $ = run_source(shape_slider, source);
  if ($ instanceof Ok) {
    let paths = $[0];
    return [
      new Model(
        source,
        model.code_open,
        "",
        shape_slider,
        model.speed,
        model.library,
      ),
      animate_paths(paths),
    ];
  } else {
    let msg = $[0];
    return [
      new Model(
        source,
        model.code_open,
        msg,
        shape_slider,
        model.speed,
        model.library,
      ),
      $effect.none(),
    ];
  }
}

function parse_int_or(s, fallback) {
  return $result.unwrap($int.parse(s), fallback);
}

function open_drawing_source(model, updated_lib, src) {
  let base_model = new Model(
    model.source,
    model.code_open,
    model.error,
    model.shape_slider,
    model.speed,
    updated_lib,
  );
  let $ = eval_and_animate(base_model, src, model.shape_slider);
  let next_model = $[0];
  let anim_eff = $[1];
  return [
    next_model,
    $effect.batch(
      listPrepend(
        $editor.mount(src, (var0) => { return new SetCode(var0); }),
        listPrepend(anim_eff, $List$Empty$const),
      ),
    ),
  ];
}

export function update(model, msg) {
  if (msg instanceof SetCode) {
    let text = msg[0];
    let updated_lib = $data.update_source(
      model.library,
      model.library.current,
      text,
    );
    $data.save_library(updated_lib);
    let updated_model = new Model(
      model.source,
      model.code_open,
      model.error,
      model.shape_slider,
      model.speed,
      updated_lib,
    );
    return eval_and_animate(updated_model, text, model.shape_slider);
  } else if (msg instanceof SelectDrawing) {
    let $ = msg[0];
    if ($ === "") {
      let name = $data.prompt_drawing_name();
      if (name === "") {
        return [model, $effect.none()];
      } else {
        let updated_lib = $data.add_or_select(
          model.library,
          name,
          new_drawing_template,
        );
        $data.save_library(updated_lib);
        let src = $data.get_source(updated_lib, name);
        return open_drawing_source(model, updated_lib, src);
      }
    } else {
      let name = $;
      let _block;
      let _record = model.library;
      _block = new $data.Library(name, _record.drawings);
      let updated_lib = _block;
      $data.save_library(updated_lib);
      let src = $data.get_source(updated_lib, name);
      return open_drawing_source(model, updated_lib, src);
    }
  } else if (msg instanceof SetShapeSlider) {
    let val = msg[0];
    return eval_and_animate(model, model.source, val);
  } else if (msg instanceof SetSpeed) {
    let val = msg[0];
    return [
      new Model(
        model.source,
        model.code_open,
        model.error,
        model.shape_slider,
        val,
        model.library,
      ),
      speed_effect(val),
    ];
  } else {
    return [
      new Model(
        model.source,
        !model.code_open,
        model.error,
        model.shape_slider,
        model.speed,
        model.library,
      ),
      $effect.none(),
    ];
  }
}

function view_error(model) {
  let $ = model.error;
  if ($ === "") {
    return $element.none();
  } else {
    let msg = $;
    return $html.pre(
      listPrepend($attr.class$("output"), $List$Empty$const),
      listPrepend($html.text(msg), $List$Empty$const),
    );
  }
}

function view_controls(model) {
  let speed_display = $float.to_string($int.to_float(model.speed) / 10.0);
  return $html.div(
    listPrepend($attr.class$("controls"), $List$Empty$const),
    listPrepend(
      $html.label(
        $List$Empty$const,
        listPrepend(
          $html.text("Shape: " + $int.to_string(model.shape_slider)),
          listPrepend(
            $html.input(
              listPrepend(
                $attr.attribute("data-test-id", "shape-slider"),
                listPrepend(
                  $attr.type_("range"),
                  listPrepend(
                    $attr.min("0"),
                    listPrepend(
                      $attr.max("100"),
                      listPrepend(
                        $attr.value($int.to_string(model.shape_slider)),
                        listPrepend(
                          $event.on_input(
                            (v) => {
                              return new SetShapeSlider(
                                parse_int_or(v, model.shape_slider),
                              );
                            },
                          ),
                          $List$Empty$const,
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ),
            $List$Empty$const,
          ),
        ),
      ),
      listPrepend(
        $html.label(
          $List$Empty$const,
          listPrepend(
            $html.text(("Speed: " + speed_display) + "x"),
            listPrepend(
              $html.input(
                listPrepend(
                  $attr.attribute("data-test-id", "speed-slider"),
                  listPrepend(
                    $attr.type_("range"),
                    listPrepend(
                      $attr.min("-30"),
                      listPrepend(
                        $attr.max("30"),
                        listPrepend(
                          $attr.value($int.to_string(model.speed)),
                          listPrepend(
                            $event.on_input(
                              (v) => {
                                return new SetSpeed(
                                  parse_int_or(v, model.speed),
                                );
                              },
                            ),
                            $List$Empty$const,
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
              $List$Empty$const,
            ),
          ),
        ),
        $List$Empty$const,
      ),
    ),
  );
}

function view_drawing_select(model) {
  let drawing_options = $list.map(
    model.library.drawings,
    (d) => {
      return $html.option(
        listPrepend(
          $attr.value(d.name),
          listPrepend(
            $attr.selected(d.name === model.library.current),
            $List$Empty$const,
          ),
        ),
        d.name,
      );
    },
  );
  let new_option = $html.option(
    listPrepend($attr.value(""), $List$Empty$const),
    "+ New drawing...",
  );
  return $html.select(
    listPrepend(
      $attr.attribute("data-test-id", "drawing-select"),
      listPrepend(
        $event.on_change((var0) => { return new SelectDrawing(var0); }),
        $List$Empty$const,
      ),
    ),
    $list.append(drawing_options, listPrepend(new_option, $List$Empty$const)),
  );
}

function view_reveal_code(model) {
  let $ = model.code_open;
  if ($) {
    return $element.none();
  } else {
    return $html.button(
      listPrepend(
        $attr.class$("icon-btn reveal-code"),
        listPrepend(
          $attr.attribute("title", "Show code"),
          listPrepend($event.on_click(Msg$ToggleCode$const), $List$Empty$const),
        ),
      ),
      listPrepend($html.text("⟩"), $List$Empty$const),
    );
  }
}

function view_anim(model) {
  return $html.div(
    listPrepend($attr.class$("canvas-area"), $List$Empty$const),
    listPrepend(
      view_reveal_code(model),
      listPrepend(
        view_drawing_select(model),
        listPrepend(
          $html.canvas(
            listPrepend(
              $attr.id("animation-canvas"),
              listPrepend($attr.class$("canvas"), $List$Empty$const),
            ),
          ),
          listPrepend(
            view_controls(model),
            listPrepend(view_error(model), $List$Empty$const),
          ),
        ),
      ),
    ),
  );
}

export function view(model) {
  let _block;
  let $ = model.code_open;
  if ($) {
    _block = "app";
  } else {
    _block = "app code-hidden";
  }
  let app_class = _block;
  return $html.div(
    listPrepend($attr.class$(app_class), $List$Empty$const),
    listPrepend(
      $html.div(
        listPrepend($attr.class$("code-col"), $List$Empty$const),
        listPrepend($editor.view_panel(Msg$ToggleCode$const), $List$Empty$const),
      ),
      listPrepend(view_anim(model), $List$Empty$const),
    ),
  );
}

export function main() {
  let app = $lustre.application(init, update, view);
  let $ = $lustre.start(app, "#app", undefined);
  if (!($ instanceof Ok)) {
    throw makeError(
      "let_assert",
      FILEPATH,
      "app",
      288,
      "main",
      "Pattern match failed, no pattern matched the value.",
      {
        value: $,
        start: 9540,
        end: 9589,
        pattern_start: 9551,
        pattern_end: 9556
      }
    )
  }
  return undefined;
}
