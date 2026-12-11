Feature: lift

  The lift applied to model/first.js, plain JavaScript written for this
  repository: every admitted function becomes a LexLean definition, held to
  Node's answers by Lean's kernel.

  @UJ-09 @build
  Scenario: Every function of model/first.js that the lift admits is a LexLean definition over the JsNum and JsStr models that answers, on every sampled input, what Node answered
    Given the definitions node src/uorj/cli.mjs model writes into app/src/Lifted.lex.tex
    When prism-code check has Lean's kernel prove every v_ theorem of Lifted
    Then each lifted function answers each sampled input as Node did
    And frontier.toml records every other function with the construct that stops it
