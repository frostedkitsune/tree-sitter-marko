/**
 * @file Marko grammar for tree-sitter
 * @author frostedkitsune <frostedkitsune@protonmail.com>
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

module.exports = grammar({
  name: "marko",

  extras: _ => [/\s/],

  rules: {
    source_file: $ => repeat($._node),

    // https://markojs.com/docs/reference/language
    _node: $ => choice(
      $._statement,
      $._tag,
      $.comment,
    ),

    // https://markojs.com/docs/reference/language#statements
    _statement: $ => choice(
      $.import,
      $.export,
      $.static,
      $.server,
      $.client
    ),
    
    import: $ => seq("import", optional("{"), $.import_name, optional("}"),
      "from", '"', $.module_name, '"', optional(";")),
    export: $ => seq("export", $._js_expr),
    static: $ => seq("static", choice($.import, $._js_expr)),
    server: $ => seq("server", choice($.import, $._js_expr)),
    client: $ => seq("client", choice($.import, $._js_expr)),
    
    import_name: _ => /[a-zA-Z_][0-9a-zA-Z_]*/,
    module_name: _ => /[0-9a-zA-Z_\-\.\\\/]+/,
    
    // ---- end statements ---


    // https://markojs.com/docs/reference/language#tags
    _tag: $ => choice(
      seq(
        $.start_tag,
        optional(choice(repeat($._tag), repeat($.comment), $.raw_text)),
        $.end_tag,
      ), // normal tag
      seq("<", $.tag_name, "...", "/>"),      // self-closing tag
      seq("<", $.tag_name, "...", ">"),       // void tag
      seq("<", $.tag_name, "...", "/>"),      // attribute tag
      // dynamic tag
    ),


    start_tag: $ => seq("<", $._tag_props, ">"),
    end_tag: $ => seq("</", optional($.tag_name), ">"),

    _tag_props: $ => seq(
      $.tag_name,
      optional(repeat($.attribute)),
      optional(repeat($._spread)),
    ),

    attribute: $ => seq(choice(
      seq($.attribute_name, "=", $._js_expr),
      $.attribute_name, // for boolean attribute
    )),

    _spread: $ => seq("...", $._ident),

    tag_name: $ => /[a-zA-Z\-]+/,

    // not implemented correctly
    raw_text: $ => /[a-z]*/,
    _js_expr: $ => /[a-z]+/,
    attribute_name: $ => /[a-zA-Z-]+/,
    _ident: $ => /[a-zA-Z\-][0-9a-zA-Z\-]*/,
    
    // ---- end of tags ---


    // https://markojs.com/docs/reference/language#comments
    comment: _ => choice(
      token(new RustRegex("<!--(?s).*(?-s)-->")),      // html comments
      token(new RustRegex("/\\*(?s).*(?-s)\\*/")),     // js block comments
      token(/\/\/.*\n/),                               // js line comments
    ),
    
    // ---- end of comments ---
  },
});
