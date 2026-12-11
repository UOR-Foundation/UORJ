Feature: routes

  UORJ's route table: each kind of JavaScript fact to the one Prism record and
  facet it becomes, and every request it refuses, with the exact refusal.

  @UJ-01 @build
  Scenario: UORJ's application answers every JavaScript fact kind of model/routes.toml with its route, its Prism record and its facet
    Given the model in app/src/Routes.lex.tex, written from model/routes.toml
    When prism-code check has Lean's kernel prove Routes.answers_vector_1
    Then the request function-body is answered route UJ-R13, fact function-body, record LexLean.definition, facet behavior
    And prism-code build replays every fact kind's own request

  @UJ-02 @build
  Scenario: The route table is total and unambiguous: every fact kind routes to its own row, every row's index is its position, and any two kinds naming different routes are refused as ambiguous, over the whole table
    Given the 32 routes of model/routes.toml
    When prism-code check has Lean's kernel prove Routes.every_pair_of_routes_is_refused_as_ambiguous
    Then no fact kind is routed to another row, and no two kinds of different routes are admitted together

  @UJ-03 @build @rejects
  Scenario: An empty request is refused
    Given the empty request
    When prism-code check has Lean's kernel prove Routes.answers_vector_4
    Then the answer is error empty

  @UJ-04 @build @rejects
  Scenario: A request with a blank line is refused
    Given the request function-body followed by a line feed
    When prism-code check has Lean's kernel prove Routes.answers_vector_5
    Then the answer is error blank-fact

  @UJ-05 @build @rejects
  Scenario: A tag no route names is refused and echoed, wherever it stands in the request
    Given the request goroutine, alone and after module
    When prism-code check has Lean's kernel prove Routes.answers_vector_7
    Then the answer is refused unknown-fact, then fact goroutine

  @UJ-06 @build @rejects
  Scenario: Two known tags naming different routes are refused as ambiguous, naming both
    Given the request fs-use then net-use
    When prism-code check has Lean's kernel prove Routes.answers_vector_8
    Then the answer is refused ambiguous, then fact fs-use, then fact net-use

  @UJ-07 @build @rejects
  Scenario: A request that is not well-formed UTF-8 is refused
    Given the one-byte request 0xff
    When prism-code check has Lean's kernel prove Routes.answers_vector_9
    Then the answer is error invalid-utf8

  @UJ-08 @build @rejects
  Scenario: A request longer than the request naming every fact kind once is refused
    Given a request of 640 bytes, past the derived limit of 385
    When prism-code check has Lean's kernel prove Routes.answers_vector_10
    Then the answer is error too-large
