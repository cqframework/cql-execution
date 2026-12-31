// @Test: IsSystemType
define FiveIsInteger: 5 is Integer
define FiveIsString: 5 is String
define StringFiveIsInteger: '5' is Integer
define StringFiveIsString: '5' is String
define EmptyListIsAny: {} is Any
define ListIsAny: { 'x', 'y' } is Any
define IntervalIsAny: Interval[1, 2] is Any
define IntegerIsDecimal: (5 as Any) is Decimal
define StringIsDecimal: ('a' as Any) is Decimal
define IntegerIsDate: (5 as Any) is Date
define IntegerIsQuantity: (5 as Any) is Quantity
define IntegerIsCode: (5 as Any) is Code
define IntegerIsConcept: (5 as Any) is Concept
define IntegerIsRatio: (5 as Any) is Ratio
define RatioIsRatio: (1:2 as Any) is Ratio
define TimeIsTime: (@T10:00 as Any) is Time
define TimeIsDateTime: (@T10:00 as Any) is DateTime
define DateTimeIsDateTime: (@2012-01-01T10:00 as Any) is DateTime
define DateTimeIsTime: (@2012-01-01T10:00 as Any) is Time

// @Test: IsCodeSystemType
codesystem "TestCodeSystem": 'urn:test:system'
valueset "TestValueSet": 'urn:test:valueset'
parameter Expansion Any
define CodeSystemIsCodeSystem: "TestCodeSystem" is CodeSystem
define ValueSetIsCodeSystem: "TestValueSet" is CodeSystem
define RatioIsCodeSystem: Ratio { numerator: 1 '1', denominator: 2 '1' } is CodeSystem
define TupleIsCodeSystem: Tuple { : } is CodeSystem
define StringIsCodeSystem: 'test' is CodeSystem
define IntegerIsCodeSystem: 1 is CodeSystem
define BooleanIsCodeSystem: false is CodeSystem
define ExpansionIsCodeSystem: Expansion is CodeSystem
define NullIsCodeSystem: null is CodeSystem
define CodeSystemIsAny: "TestCodeSystem" is Any

// @Test: IsValueSetType
codesystem "TestCodeSystem": 'urn:test:system'
valueset "TestValueSet": 'urn:test:valueset'
parameter Expansion Any
define CodeSystemIsValueSet: "TestCodeSystem" is ValueSet
define ValueSetIsValueSet: "TestValueSet" is ValueSet
define RatioIsValueSet: Ratio { numerator: 1 '1', denominator: 2 '1' } is ValueSet
define TupleIsValueSet: Tuple { : } is ValueSet
define StringIsValueSet: 'test' is ValueSet
define IntegerIsValueSet: 1 is ValueSet
define BooleanIsValueSet: false is ValueSet
define ExpansionIsValueSet: Expansion is ValueSet
define NullIsValueSet: null is ValueSet
define ValueSetIsAny: "TestValueSet" is Any

// @Test: IsRatioType
codesystem "TestCodeSystem": 'urn:test:system'
valueset "TestValueSet": 'urn:test:valueset'
parameter Expansion Any
define CodeSystemIsRatio: "TestCodeSystem" is Ratio
define ValueSetIsRatio: "TestValueSet" is Ratio
define RatioIsRatio: Ratio { numerator: 1 '1', denominator: 2 '1' } is Ratio
define TupleIsRatio: Tuple { : } is Ratio
define StringIsRatio: 'test' is Ratio
define IntegerIsRatio: 1 is Ratio
define BooleanIsRatio: false is Ratio
define ExpansionIsRatio: Expansion is Ratio
define NullIsRatio: null is Ratio
define RatioIsAny: Ratio { numerator: 1 '1', denominator: 2 '1' } is Any

// @Test: IsListType
define ListOfIntegersIsListOfIntegers: {1, 2, 3, 4, 5} is List<Integer>
define ListOfDecimalsIsListOfIntegers: {1.5, 2.5, 3.5, 4.5, 5.5} is List<Integer>

// @Test: IsIntervalType
define IntervalOfIntegersIsIntervalOfIntegers: Interval[1, 5] is Interval<Integer>
define IntervalOfDecimalsIsIntervalOfIntegers: Interval[1.5, 5.5] is Interval<Integer>
define IntervalOfIntegersIsIntervalOfTimes: Interval[1, 2] is Interval<Time>
define IntervalOfIntegersIsIntervalOfDecimals: Interval[1, 2] is Interval<Decimal>
define IntegerIsIntervalOfIntegers: (5 as Any) is Interval<Integer>

// @Test: IsTupleType
define TupleOfIntegersIsTupleOfIntegers: Tuple{ a: 1, b: 2 } is Tuple{a Integer, b Integer}
define TupleOfDecimalsIsTupleOfIntegers: Tuple{ a: 1.5, b: 2.5 } is Tuple{a Integer, b Integer}

// @Test: IsChoiceType
define IntegerIsChoiceOfIntegersAndDecimals: 5 is Choice<Integer, Decimal>
define DecimalIsChoiceOfIntegersAndDecimals: 5.5 is Choice<Integer, Decimal>
define StringIsChoiceOfIntegersAndDecimals: 'Foo' is Choice<Integer, Decimal>

// @Test: IsCustomDataModelType
define EncounterIsEncounter: First([Encounter]) is Simple.Encounter
define EncounterIsRecord: First([Encounter]) is Simple.Record
define EncounterIsAny: First([Encounter]) is System.Any
define EncounterIsCondition: First([Encounter]) is Simple.Condition
define EncounterIsString: First([Encounter]) is System.String

// @Test: AsSystemType
define function Echo(Val Any): Val // fool CQL-to-ELM into letting the casts compile
define FiveAsInteger: Echo(5) as Integer
define FiveAsString: Echo(5) as String
define StringFiveAsInteger: Echo('5') as Integer
define StringFiveAsString: Echo('5') as String
define ListAsInteger: Echo({5}) as Integer
define IntervalAsInteger: Echo(Interval[1, 5]) as Integer
define TupleAsInteger: Echo(Tuple{A: 5}) as Integer
define CastFiveAsInteger: cast Echo(5) as Integer
define CastFiveAsString: cast Echo(5) as String
define CastStringFiveAsInteger: cast Echo('5') as Integer
define CastStringFiveAsString: cast Echo('5') as String
define CastListAsInteger: cast Echo({5}) as Integer
define CastIntervalAsInteger: cast Echo(Interval[1, 5]) as Integer
define CastTupleAsInteger: cast Echo(Tuple{A: 5}) as Integer

// @Test: AsListType
define function Echo(Val Any): Val // fool CQL-to-ELM into letting the casts compile
define ListOfIntegersAsListOfIntegers: Echo({1, 2, 3, 4, 5}) as List<Integer>
define ListOfStringsAsListOfIntegers: Echo({'a', 'b', 'c', 'd'}) as List<Integer>
define IntegerAsListOfIntegers: Echo(5) as List<Integer>
define IntervalAsListOfIntegers: Echo(Interval[1, 5]) as List<Integer>
define TupleAsListOfIntegers: Echo(Tuple{A: 5}) as List<Integer>
define CastListOfIntegersAsListOfIntegers: cast Echo({1, 2, 3, 4, 5}) as List<Integer>
define CastListOfStringsAsListOfIntegers: cast Echo({'a', 'b', 'c', 'd'}) as List<Integer>
define CastIntegerAsListOfIntegers: cast Echo(5) as List<Integer>
define CastIntervalAsListOfIntegers: cast Echo(Interval[1, 5]) as List<Integer>
define CastTupleAsListOfIntegers: cast Echo(Tuple{A: 5}) as List<Integer>

// @Test: AsIntervalType
define function Echo(Val Any): Val // fool CQL-to-ELM into letting the casts compile
define IntervalOfIntegersAsIntervalOfIntegers: Echo(Interval[1, 5]) as Interval<Integer>
define UnboundedIntervalAsIntervalOfIntegers: Echo(Interval[null, null]) as Interval<Integer>
define IntervalOfDatesAsIntervalOfIntegers: Echo(Interval[@2000-01-01, @2000-12-31]) as Interval<Integer>
define IntegerAsIntervalOfIntegers: Echo(5) as Interval<Integer>
define ListAsIntervalOfIntegers: Echo({1, 2, 3, 4, 5}) as Interval<Integer>
define TupleAsIntervalOfIntegers: Echo(Tuple{A: 5}) as Interval<Integer>
define CastIntervalOfIntegersAsIntervalOfIntegers: cast Echo(Interval[1, 5]) as Interval<Integer>
define CastUnboundedIntervalAsIntervalOfIntegers: cast Echo(Interval[null, null]) as Interval<Integer>
define CastIntervalOfDatesAsIntervalOfIntegers: cast Echo(Interval[@2000-01-01, @2000-12-31]) as Interval<Integer>
define CastIntegerAsIntervalOfIntegers: cast Echo(5) as Interval<Integer>
define CastListAsIntervalOfIntegers: cast Echo({1, 2, 3, 4, 5}) as Interval<Integer>
define CastTupleAsIntervalOfIntegers: cast Echo(Tuple{A: 5}) as Interval<Integer>

// @Test: AsTupleType
define function Echo(Val Any): Val // fool CQL-to-ELM into letting the casts compile
define TupleOfAIntegerBStringAsTupleOfAIntegerBString: Echo(Tuple{ A: 1, B: '2' }) as Tuple{A Integer, B String}
define TupleOfAStringBIntegerAsTupleOfAIntegerBString: Echo(Tuple{ A: '1', B: 2 }) as Tuple{A Integer, B String}
define IntegerAsTupleOfInteger: Echo(5) as Tuple{A Integer}
define ListAsTupleOfInteger: Echo({5}) as Tuple{A Integer}
define IntervalAsTupleOfInteger: Echo(Interval[1, 5]) as Tuple{A Integer}
define CastTupleOfAIntegerBStringAsTupleOfAIntegerBString: cast Echo(Tuple{ A: 1, B: '2' }) as Tuple{A Integer, B String}
define CastTupleOfAStringBIntegerAsTupleOfAIntegerBString: cast Echo(Tuple{ A: '1', B: 2 }) as Tuple{A Integer, B String}
define CastIntegerAsTupleOfInteger: cast Echo(5) as Tuple{A Integer}
define CastListAsTupleOfInteger: cast Echo({5}) as Tuple{A Integer}
define CastIntervalAsTupleOfInteger: cast Echo(Interval[1, 5]) as Tuple{A Integer}

// @Test: AsChoiceType
define function Echo(Val Any): Val // fool CQL-to-ELM into letting the casts compile
define IntegerAsChoiceOfIntegersAndStrings: Echo(5) as Choice<Integer, String>
define StringAsChoiceOfIntegersAndStrings: Echo('Foo') as Choice<Integer, String>
define DecimalAsChoiceOfIntegersAndStrings: Echo(5.5) as Choice<Integer, String>
define ListAsChoiceOfIntegersAndStrings: Echo({5, 'a'}) as Choice<Integer, String>
define IntervalAsChoiceOfIntegersAndStrings: Echo(Interval[1, 5]) as Choice<Integer, String>
define TupleAsChoiceOfIntegersAndStrings: Echo(Tuple{A: 1, B: '2'}) as Choice<Integer, String>
define CastIntegerAsChoiceOfIntegersAndStrings: cast Echo(5) as Choice<Integer, String>
define CastStringAsChoiceOfIntegersAndStrings: cast Echo('Foo') as Choice<Integer, String>
define CastDecimalAsChoiceOfIntegersAndStrings: cast Echo(5.5) as Choice<Integer, String>
define CastListAsChoiceOfIntegersAndStrings: cast Echo({5, 'a'}) as Choice<Integer, String>
define CastIntervalAsChoiceOfIntegersAndStrings: cast Echo(Interval[1, 5]) as Choice<Integer, String>
define CastTupleAsChoiceOfIntegersAndStrings: cast Echo(Tuple{A: 1, B: '2'}) as Choice<Integer, String>

// @Test: AsCustomDataModelType
define function Echo(Val Any): Val // fool CQL-to-ELM into letting the casts compile
define EncounterAsEncounter: Echo(First([Encounter])) as Simple.Encounter
define EncounterAsRecord: Echo(First([Encounter])) as Simple.Record
define EncounterAsAny: Echo(First([Encounter])) as System.Any
define EncounterAsCondition: Echo(First([Encounter])) as Simple.Condition
define EncounterAsString: Echo(First([Encounter])) as System.String
define ListAsEncounter: Echo([Encounter]) as Simple.Encounter
define IntervalAsEncounter: Echo(Interval[1, 5]) as Simple.Encounter
define TupleAsEncounter: Echo({id: '1'}) as Simple.Encounter
define NamedTupleAsEncounter: Echo(Encounter {id: '1'}) as Simple.Encounter
define CastEncounterAsEncounter: cast Echo(First([Encounter])) as Simple.Encounter
define CastEncounterAsRecord: cast Echo(First([Encounter])) as Simple.Record
define CastEncounterAsAny: cast Echo(First([Encounter])) as System.Any
define CastEncounterAsCondition: cast Echo(First([Encounter])) as Simple.Condition
define CastEncounterAsString: cast Echo(First([Encounter])) as System.String
define CastListAsEncounter: cast Echo([Encounter]) as Simple.Encounter
define CastIntervalAsEncounter: cast Echo(Interval[1, 5]) as Simple.Encounter
define CastTupleAsEncounter: cast Echo({id: '1'}) as Simple.Encounter
define CastNamedTupleAsEncounter: Echo(Encounter {id: '1'}) as Simple.Encounter
