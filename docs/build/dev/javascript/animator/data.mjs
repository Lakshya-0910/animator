//# sourceMappingURL=data.mjs.map
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $string from "../gleam_stdlib/gleam/string.mjs";
import {
  storageGet as storage_get,
  storageSet as storage_set,
  promptDrawingName as prompt_drawing_name,
} from "./data_ffi.mjs";
import * as $examples from "./examples.mjs";
import {
  Ok,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
} from "./gleam.mjs";

export { prompt_drawing_name, storage_get, storage_set };

export class DrawingEntry extends $CustomType {
  constructor(name, source) {
    super();
    this.name = name;
    this.source = source;
  }
}
export const DrawingEntry$DrawingEntry = (name, source) =>
  new DrawingEntry(name, source);
export const DrawingEntry$isDrawingEntry = (value) =>
  value instanceof DrawingEntry;
export const DrawingEntry$DrawingEntry$name = (value) => value.name;
export const DrawingEntry$DrawingEntry$0 = (value) => value.name;
export const DrawingEntry$DrawingEntry$source = (value) => value.source;
export const DrawingEntry$DrawingEntry$1 = (value) => value.source;

export class Library extends $CustomType {
  constructor(current, drawings) {
    super();
    this.current = current;
    this.drawings = drawings;
  }
}
export const Library$Library = (current, drawings) =>
  new Library(current, drawings);
export const Library$isLibrary = (value) => value instanceof Library;
export const Library$Library$current = (value) => value.current;
export const Library$Library$0 = (value) => value.current;
export const Library$Library$drawings = (value) => value.drawings;
export const Library$Library$1 = (value) => value.drawings;

const sep_field = "\u{001F}";

const sep_record = "\u{001E}";

const storage_key = "animator_library_v1";

export function default_library() {
  let drawings = $list.map(
    $examples.all,
    (pair) => {
      let name = pair[0];
      let src = pair[1];
      return new DrawingEntry(name, src);
    },
  );
  let _block;
  if (drawings instanceof $Empty) {
    _block = "untitled";
  } else {
    let first = drawings.head;
    _block = first.name;
  }
  let first_name = _block;
  return new Library(first_name, drawings);
}

function decode_library(raw) {
  let $ = $string.split(raw, sep_record);
  if ($ instanceof $Empty) {
    return default_library();
  } else {
    let current = $.head;
    let rows = $.tail;
    let drawings = $list.filter_map(
      rows,
      (row) => {
        let $1 = $string.split_once(row, sep_field);
        if ($1 instanceof Ok) {
          let name = $1[0][0];
          let source = $1[0][1];
          return new Ok(new DrawingEntry(name, source));
        } else {
          return $1;
        }
      },
    );
    if (drawings instanceof $Empty) {
      return default_library();
    } else {
      return new Library(current, drawings);
    }
  }
}

export function load_library() {
  let $ = storage_get(storage_key);
  if ($ instanceof Ok) {
    let raw = $[0];
    return decode_library(raw);
  } else {
    return default_library();
  }
}

function encode_library(lib) {
  let header = lib.current;
  let rows = $list.map(
    lib.drawings,
    (d) => { return (d.name + sep_field) + d.source; },
  );
  return $string.join(listPrepend(header, rows), sep_record);
}

export function save_library(lib) {
  return storage_set(storage_key, encode_library(lib));
}

export function get_source(lib, name) {
  let $ = $list.find(lib.drawings, (d) => { return d.name === name; });
  if ($ instanceof Ok) {
    let entry = $[0];
    return entry.source;
  } else {
    return "";
  }
}

export function update_source(lib, name, new_source) {
  let drawings = $list.map(
    lib.drawings,
    (d) => {
      let $ = d.name === name;
      if ($) {
        return new DrawingEntry(d.name, new_source);
      } else {
        return d;
      }
    },
  );
  return new Library(name, drawings);
}

export function add_or_select(lib, name, initial_source) {
  let exists = $list.any(lib.drawings, (d) => { return d.name === name; });
  let _block;
  if (exists) {
    _block = lib.drawings;
  } else {
    _block = $list.append(
      lib.drawings,
      listPrepend(new DrawingEntry(name, initial_source), $List$Empty$const),
    );
  }
  let drawings = _block;
  return new Library(name, drawings);
}
