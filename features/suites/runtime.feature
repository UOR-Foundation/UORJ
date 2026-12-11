Feature: runtime

  The runtime models the lift translates into: JsNum and JsStr, held to Node's
  own answers.

  @UJ-10 @build
  Scenario: JsNum and JsStr, the models of JavaScript's safe integers and strings, answer as Node does on the sign of a remainder, negative zero, the edge of the safe integers, length in UTF-16 code units, order by code unit, trim over ECMAScript's white space, and the text of a negative number
    Given the models in app/src/JsNum.lex.tex and app/src/JsStr.lex.tex
    When prism-code check has Lean's kernel prove JsNum.remainder_takes_the_sign_of_the_dividend
    Then -7 % 3 is -1 and 7 % -3 is 1, as Node answers
    And every other UJ-10 theorem states Node's answer for its case
