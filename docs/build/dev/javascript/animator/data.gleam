//// The library of saved drawings. A drawing is a name and the source of its draw
//// function.
import examples
import gleam/list
import gleam/string
// ── localStorage (data_ffi.mjs) ───────────────────────────────────────────────

/// The string stored in localStorage under key, or an Error if there isn't one.
@external(javascript, "./data_ffi.mjs", "storageGet")
pub fn storage_get(key: String) -> Result(String, Nil)

/// Store value in localStorage under key, replacing anything already there. If that
/// isn't possible, this logs the reason to the browser console.
@external(javascript, "./data_ffi.mjs", "storageSet")
pub fn storage_set(key: String, value: String) -> Nil

// ── The new-drawing prompt (data_ffi.mjs) ─────────────────────────────────────

/// Prompt the user to name a new drawing; "" (empty string) means they
/// cancelled or left it blank.
@external(javascript, "./data_ffi.mjs", "promptDrawingName")
pub fn prompt_drawing_name() -> String

pub type DrawingEntry{
    DrawingEntry(name: String, source: String)
}

pub type Library{
    Library(current: String, drawings: List(DrawingEntry))
}

const storage_key = "animator_library_v1"
const sep_record = "\u{001E}"
const sep_field = "\u{001F}"

pub fn default_library() -> Library{
    let drawings =
        list.map(examples.all, fn(pair){
            let #(name, src) = pair
            DrawingEntry(name: name, source: src)
        })
    let first_name = case drawings {
        [first, ..] -> first.name
        [] -> "untitled"
    }
    Library(current: first_name, drawings: drawings)
}

pub fn load_library() -> Library{
    case storage_get(storage_key){
        Error(Nil) -> default_library()
        Ok(raw) -> decode_library(raw)
    }
}

pub fn save_library(lib: Library) -> Nil{
    storage_set(storage_key, encode_library(lib))
}

pub fn get_source(lib: Library, name: String) -> String{
    case list.find(lib.drawings, fn(d) {d.name == name}){
        Ok(entry) -> entry.source
        Error(Nil) -> ""
    }
}

pub fn update_source(lib: Library, name: String, new_source: String) -> Library{
    let drawings =
        list.map(lib.drawings, fn(d){
            case d.name==name{
                True -> DrawingEntry(name: d.name, source: new_source)
                False -> d
            }
        })
    Library(current: name, drawings: drawings)

}

pub fn add_or_select(lib: Library, name: String, initial_source: String) -> Library{
    let exists = list.any(lib.drawings, fn(d) {d.name == name})
    let drawings = case exists{
        True -> lib.drawings
        False -> 
            list.append(lib.drawings, [DrawingEntry(name: name, source: initial_source)])
    }
    Library(current: name, drawings: drawings)
}

fn encode_library(lib: Library) -> String{
    let header = lib.current
    let rows = 
        list.map(lib.drawings, fn(d){
            d.name <> sep_field <> d.source
        })
    string.join([header, ..rows], sep_record)
}

fn decode_library(raw: String) -> Library{
    case string.split(raw, sep_record){

        [] -> default_library()
        [current, ..rows] -> {
            let drawings =
                list.filter_map(rows, fn(row){
                    case string.split_once(row, sep_field){
                        Ok(#(name, source)) -> Ok(DrawingEntry(name: name, source: source))
                        Error(Nil) -> Error(Nil)
                    }
                })
            case drawings{
                [] -> default_library()
                _ -> Library(current: current, drawings: drawings)
            }
        }
    }
}