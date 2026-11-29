//// Animator -- an application for program-generated drawings.
import gleam/list
import data.{type Library}
import render
import gleam/float
import gleam/int
import builtins
import drawing
import editor
import errors
import gleam/result
import lustre
import lustre/attribute as attr
import lustre/effect.{type Effect}
import lustre/element.{type Element}
import lustre/element/html
import lustre/event
import parser
import shape.{type Path}

/// Your app's public address, once you've deployed it in Problem 13, such as
/// "https://your-username.github.io/animator/".
pub const public_url = "https://github.com/Lakshya-0910/animator.git"

/// Set to True if you would like your app's URL included in the course gallery.
pub const include_app_in_gallery = True

/// A link to your video from Problem 14, which anyone with the link can watch.
pub const video_url = ""

/// Set to True if you would like your video included in the course gallery.
pub const include_video_in_gallery = False

//const default_code = "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n"
const new_drawing_template = "fn draw(shape_slider: Int) -> List(Path) {\n [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n"
const stroke_color = "#111827"
// ── Model ──────────────────────────────────────────────────────────────────────

pub type Model {
  Model(
    // The code in the editor.
    source: String,
    // Whether the code editor is shown.
    code_open: Bool,
    error: String,
    shape_slider: Int,
    speed: Int,
    library: Library,
  )
}

pub type Msg {
  SetCode(String)
  SelectDrawing(String)
  SetShapeSlider(Int)
  SetSpeed(Int)

  // Layout controls
  ToggleCode
}

// ── Init ───────────────────────────────────────────────────────────────────────

pub fn init(_flags: Nil) -> #(Model, Effect(Msg)) {
  let initial_shape = 10
  let initial_speed = 10
  let lib = data.load_library()
  let initial_source = data.get_source(lib, lib.current)
  #(
    Model(source: initial_source, code_open: True, error: "", shape_slider: initial_shape, speed: initial_speed, library: lib),
    // Effects that happen automatically at the start go here.
    effect.batch([
      speed_effect(initial_speed),
      editor.mount(initial_source, SetCode),
      effect.from(fn(dispatch) { dispatch(SetCode(initial_source)) }),
    ]),
  )
}

// Parse and evaluate a draw function at the given shape-slider value, returning
// the rendered paths on success, or a human-readable message on failure.
fn run_source(shape_slider: Int, source: String) -> Result(List(Path), String) {
  case parser.parse_program(source, builtins.global_frame()) {
    Error(msg) -> Error(msg)
    Ok(program) ->
      drawing.try_draw(shape_slider, program)
      // Convert Error(EvalError) to Error(String) with a useful error message.
      |> result.map_error(errors.error_message)
  }
}
fn animate_paths(paths:  List(Path)) -> Effect(Msg){
  let rendered = list.map(paths, fn(p) {render.render_path(p, stroke_color)})
  effect.from(fn(_dispatch) {render.set_drawing(rendered)})
}

fn speed_effect(speed_tenths: Int) -> Effect(Msg){
  let rate = int.to_float(speed_tenths) /. 10.0
  effect.from(fn(_dispatch) {render.set_speed(rate)})
}

fn eval_and_animate(
  model: Model,
  source: String,
  shape_slider: Int,
) -> #(Model, Effect(Msg)){
  case run_source(shape_slider, source){
    Ok(paths) -> #(
      Model(..model, source: source, shape_slider: shape_slider, error: ""),
      animate_paths(paths),
    )
    Error(msg) -> #(
      Model(..model, source: source, shape_slider: shape_slider, error: msg),
      effect.none()
    )
  }
}

fn parse_int_or(s: String, fallback: Int) -> Int{
  result.unwrap(int.parse(s), fallback)
}

// ── Update ─────────────────────────────────────────────────────────────────────

fn open_drawing_source(
  model: Model,
  updated_lib: Library,
  src: String,
) -> #(Model, Effect(Msg)){
  let base_model = Model(..model, library: updated_lib)
  let #(next_model, anim_eff) =
    eval_and_animate(base_model, src, model.shape_slider)
  #(
    next_model,
    effect.batch([
      editor.mount(src, SetCode),
      anim_eff,
    ]),
  )
}

pub fn update(model: Model, msg: Msg) -> #(Model, Effect(Msg)) {
  case msg {
    ToggleCode -> #(Model(..model, code_open: !model.code_open), effect.none())
    SetCode(text) -> {
      let updated_lib = 
        data.update_source(model.library, model.library.current, text)
      data.save_library(updated_lib)
      let updated_model = Model(..model, library: updated_lib)
      eval_and_animate(updated_model, text, model.shape_slider)
    }
    SelectDrawing("") -> {
      let name = data.prompt_drawing_name()
      case name{
        "" -> #(model, effect.none())
        _ -> {
          let updated_lib =
            data.add_or_select(model.library, name, new_drawing_template)
          data.save_library(updated_lib)
          let src = data.get_source(updated_lib, name)
          open_drawing_source(model, updated_lib, src)
        }
      }
    }
    SelectDrawing(name) -> {
      let updated_lib = data.Library(..model.library, current: name)
      data.save_library(updated_lib)
      let src = data.get_source(updated_lib, name)
      open_drawing_source(model, updated_lib, src)
    }

    SetShapeSlider(val) -> eval_and_animate(model, model.source, val)
    SetSpeed(val) -> #(Model(..model, speed:val), speed_effect(val))

    // After each keystroke in the editor, evaluate user code and report errors.
  }
}

// ── View ──────────────────────────────────────────────────────────────────
//
// Two side-by-side panes: the code editor on the left and its rendered output on
// the right. The code column can be hidden to expand the right pane.

pub fn view(model: Model) -> Element(Msg) {
  let app_class = case model.code_open {
    True -> "app"
    False -> "app code-hidden"
  }
  // The code column still exists even when hidden (CSS collapses it) so the
  // mounted CodeMirror editor keeps its state across show/hide.
  html.div([attr.class(app_class)], [
    html.div([attr.class("code-col")], [
      editor.view_panel(ToggleCode),
    ]),
    view_anim(model),
  ])
}

fn view_controls(model: Model) -> Element(Msg) {
  let speed_display = float.to_string(int.to_float(model.speed)/. 10.0)
  html.div([attr.class("controls")], [
    html.label([], [
      html.text("Shape: " <> int.to_string(model.shape_slider)),
      html.input([
        attr.attribute("data-test-id", "shape-slider"),
        attr.type_("range"),
        attr.min("0"),
        attr.max("100"),
        attr.value(int.to_string(model.shape_slider)),
        event.on_input(fn(v){
          SetShapeSlider(parse_int_or(v, model.shape_slider))
        }),
      ]),
    ]),
    html.label([], [
      html.text("Speed: " <> speed_display <> "x"),
      html.input([
        attr.attribute("data-test-id", "speed-slider"),
        attr.type_("range"),
        attr.min("-30"),
        attr.max("30"),
        attr.value(int.to_string(model.speed)),
        event.on_input(fn(v) {SetSpeed(parse_int_or(v, model.speed))}),
      ]),
    ]),
  ])
}

fn view_drawing_select(model: Model) -> Element(Msg){
  let drawing_options =
    list.map(model.library.drawings, fn(d: data.DrawingEntry){
      html.option(
        [
          attr.value(d.name),
          attr.selected(d.name == model.library.current),
        ],
        d.name,
      )
    })
  let new_option = html.option([attr.value("")], "+ New drawing...")
  html.select(
    [
      attr.attribute("data-test-id", "drawing-select"),
      event.on_change(SelectDrawing),
    ],
    list.append(drawing_options, [new_option]),
  )
}

fn view_anim(model: Model) -> Element(Msg) {
  html.div([attr.class("canvas-area")], [
    view_reveal_code(model),
    view_drawing_select(model),
    html.canvas([attr.id("animation-canvas"), attr.class("canvas")]),
    view_controls(model),
    view_error(model),
  ])
}

fn view_error(model: Model) -> Element(Msg){
  case model.error{
    "" -> element.none()
    msg -> html.pre([attr.class("output")], [html.text(msg)])
  }
}

// The button that brings the code column back, overlaid on the top-left of the
// right pane. Nothing is rendered while the column is already showing (its own
// header holds the button that hides it).
fn view_reveal_code(model: Model) -> Element(Msg) {
  case model.code_open {
    True -> element.none()
    False ->
      html.button(
        [
          attr.class("icon-btn reveal-code"),
          attr.attribute("title", "Show code"),
          event.on_click(ToggleCode),
        ],
        [html.text("⟩")],
      )
  }
}

// ── Main ───────────────────────────────────────────────────────────────────────

pub fn main() -> Nil {
  let app = lustre.application(init, update, view)
  let assert Ok(_) = lustre.start(app, "#app", Nil)
  Nil
}
