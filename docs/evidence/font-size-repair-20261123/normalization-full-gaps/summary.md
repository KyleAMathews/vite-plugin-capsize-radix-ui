# Oracle check report

Run dede6002ed41. Inputs: 1 source files, 2 oracle files, 0 ordinary test files, 0 authored mutants, seed 20261123, pool threads.

80 mutants (0 authored). 36 killed by a law on a reproducible route, 0 crashed production, **2 gaps**. 42 mutants are in functions no oracle owns (warnings).

## Baseline

```text
oracle-gaps: baseline pass oracles/font-normalization.oracle.test.ts: 60 tests
oracle-gaps: baseline pass oracles/normalization-premise.oracle.test.ts: 83 tests
oracle-gaps: baseline all 2 oracle files pass
```

## How to use this report

A gap is evidence that the oracle cannot see some difference in production. It does not say which model rule to add. For each gap:

1. State the law it reveals: one that is missing, misstated, or not enforced. Several gaps often reveal one law.
2. Name the law's authority: a contract document and section, or a maintainer decision.
3. Re-plan the oracle around that law: its grammar or domain, model, observations, or comparison. Do not patch the line, except dead code, whose gap says to remove the code.
4. Run the check again.

Rerun one mutant with `--only <id>`.

## Gaps

### fn physicalFontSize (src/typography/font-normalization.ts)

- **not-distinguished**, line 31: ` && ` → ` || `
  - Key: ` src/typography/font-normalization.ts#physicalFontSize:binary-swap:return Number . isFinite ( physical ) && physical > 0 ? physical : size `; rerun: `--only typography/font-normalization.ts:M20`
  - Add an owner history where one operand of `&&` on line 31 is falsy and the other is truthy, so `&&` and `||` give different results, and assert on the result.
  - Owners: /Users/kyle.mathews/programs/typography-next/oracles/normalization-premise.oracle.test.ts
- **not-infected**, line 31: ` > ` → ` >= `
  - Key: ` src/typography/font-normalization.ts#physicalFontSize:binary-swap:return Number . isFinite ( physical ) && physical > 0 ? physical : size~2 `; rerun: `--only typography/font-normalization.ts:M22`
  - Add a history whose operands are equal, where `>` and `>=` disagree. Operands seen: ` 59.29678805785003 ` and ` 0 `; ` 0.011939805471517857 ` and ` 0 `; ` 94.938858695652 ` and ` 0 `.
  - Owners: /Users/kyle.mathews/programs/typography-next/oracles/normalization-premise.oracle.test.ts

## Unowned (warnings)

No oracle's `owns` call tree contains these functions, so no test judges them.

### fn fontSizeAdjustment (src/typography/font-normalization.ts): 3 mutants

- Unowned: ` src/typography/font-normalization.ts#fontSizeAdjustment:value-undefined:const ratio = exactFontRatio ( font ) `
- Unowned: `` src/typography/font-normalization.ts#fontSizeAdjustment:return-undefined:return ratio === undefined ? `ex-height ${ interXRatio } `
    : ` cap - height $ { ratio } ` ``
- Unowned: `` src/typography/font-normalization.ts#fontSizeAdjustment:binary-swap:return ratio === undefined ? `ex-height ${ interXRatio } `
    : ` cap - height $ { ratio } ` ``

### fn fontSourceStyle (src/typography/font-normalization.ts): 24 mutants

- Unowned: ` src/typography/font-normalization.ts#fontSourceStyle:field-drop:const weights = { normal : weight , bold : boldWeight , regular : regularWeight , light : 300 , medium : 500 , input : 400 , } `
- Unowned: ` src/typography/font-normalization.ts#fontSourceStyle:field-drop:const weights = { normal : weight , bold : boldWeight , regular : regularWeight , light : 300 , medium : 500 , input : 400 , }~2 `
- Unowned: ` src/typography/font-normalization.ts#fontSourceStyle:field-drop:const weights = { normal : weight , bold : boldWeight , regular : regularWeight , light : 300 , medium : 500 , input : 400 , }~3 `
- Unowned: ` src/typography/font-normalization.ts#fontSourceStyle:field-drop:const weights = { normal : weight , bold : boldWeight , regular : regularWeight , light : 300 , medium : 500 , input : 400 , }~4 `
- Unowned: ` src/typography/font-normalization.ts#fontSourceStyle:field-drop:const weights = { normal : weight , bold : boldWeight , regular : regularWeight , light : 300 , medium : 500 , input : 400 , }~5 `
- Unowned: ` src/typography/font-normalization.ts#fontSourceStyle:field-drop:const weights = { normal : weight , bold : boldWeight , regular : regularWeight , light : 300 , medium : 500 , input : 400 , }~6 `
- Unowned: `` src/typography/font-normalization.ts#fontSourceStyle:value-undefined:const requests = Object . entries ( weights ) . flatMap ( ( [ name , w ] ) => [ { name , weight : w , style : `normal` as const } , { name : name === `normal` ? `italic` : `${ name } - italic `,
      weight: w,
      style: ` italic ` as const,
    },
  ]) ``
- Unowned: `` src/typography/font-normalization.ts#fontSourceStyle:field-drop:const requests = Object . entries ( weights ) . flatMap ( ( [ name , w ] ) => [ { name , weight : w , style : `normal` as const } , { name : name === `normal` ? `italic` : `${ name } - italic `,
      weight: w,
      style: ` italic ` as const,
    },
  ]) ``
- Unowned: `` src/typography/font-normalization.ts#fontSourceStyle:field-drop:const requests = Object . entries ( weights ) . flatMap ( ( [ name , w ] ) => [ { name , weight : w , style : `normal` as const } , { name : name === `normal` ? `italic` : `${ name } - italic `,
      weight: w,
      style: ` italic ` as const,
    },
  ])~2 ``
- Unowned: `` src/typography/font-normalization.ts#fontSourceStyle:field-drop:const requests = Object . entries ( weights ) . flatMap ( ( [ name , w ] ) => [ { name , weight : w , style : `normal` as const } , { name : name === `normal` ? `italic` : `${ name } - italic `,
      weight: w,
      style: ` italic ` as const,
    },
  ])~3 ``
- Unowned: `` src/typography/font-normalization.ts#fontSourceStyle:field-drop:const requests = Object . entries ( weights ) . flatMap ( ( [ name , w ] ) => [ { name , weight : w , style : `normal` as const } , { name : name === `normal` ? `italic` : `${ name } - italic `,
      weight: w,
      style: ` italic ` as const,
    },
  ])~4 ``
- Unowned: `` src/typography/font-normalization.ts#fontSourceStyle:binary-swap:const requests = Object . entries ( weights ) . flatMap ( ( [ name , w ] ) => [ { name , weight : w , style : `normal` as const } , { name : name === `normal` ? `italic` : `${ name } - italic `,
      weight: w,
      style: ` italic ` as const,
    },
  ]) ``
- Unowned: `` src/typography/font-normalization.ts#fontSourceStyle:field-drop:const requests = Object . entries ( weights ) . flatMap ( ( [ name , w ] ) => [ { name , weight : w , style : `normal` as const } , { name : name === `normal` ? `italic` : `${ name } - italic `,
      weight: w,
      style: ` italic ` as const,
    },
  ])~5 ``
- Unowned: `` src/typography/font-normalization.ts#fontSourceStyle:field-drop:const requests = Object . entries ( weights ) . flatMap ( ( [ name , w ] ) => [ { name , weight : w , style : `normal` as const } , { name : name === `normal` ? `italic` : `${ name } - italic `,
      weight: w,
      style: ` italic ` as const,
    },
  ])~6 ``
- Unowned: ` src/typography/font-normalization.ts#fontSourceStyle:value-undefined:const anchors = requests . map ( ( request ) => selectFontAnchor ( fonts , family , request . weight , request . style ) ) `
- Unowned: ` src/typography/font-normalization.ts#fontSourceStyle:value-undefined:const anchors = requests . map ( ( request ) => selectFontAnchor ( fonts , family , request . weight , request . style ) )~2 `
- Unowned: ` src/typography/font-normalization.ts#fontSourceStyle:value-undefined:const known = anchors . some ( Boolean ) `
- Unowned: `` src/typography/font-normalization.ts#fontSourceStyle:field-drop:const result : Record < string , string > = { "--type-font-is-bold" : `0` , "--type-font-metric" : known ? `cap-height` : `ex-height` , "font-size-adjust" : activeFontAdjustment , } ``
- Unowned: `` src/typography/font-normalization.ts#fontSourceStyle:field-drop:const result : Record < string , string > = { "--type-font-is-bold" : `0` , "--type-font-metric" : known ? `cap-height` : `ex-height` , "font-size-adjust" : activeFontAdjustment , }~2 ``
- Unowned: `` src/typography/font-normalization.ts#fontSourceStyle:field-drop:const result : Record < string , string > = { "--type-font-is-bold" : `0` , "--type-font-metric" : known ? `cap-height` : `ex-height` , "font-size-adjust" : activeFontAdjustment , }~3 ``
- Unowned: `` src/typography/font-normalization.ts#fontSourceStyle:delete-call:requests . forEach ( ( request , index ) => { const anchor = anchors [ index ] result [ `--type-font-${ request . name } - ratio `] = String(
      known ? (anchor ? exactFontRatio(anchor)! : 1490 / 2048) : interXRatio
    )
  }) ``
- Unowned: `` src/typography/font-normalization.ts#fontSourceStyle:value-undefined:result [ `--type-font-${ request . name } - ratio `] = String(
      known ? (anchor ? exactFontRatio(anchor)! : 1490 / 2048) : interXRatio
    ) ``
- Unowned: `` src/typography/font-normalization.ts#fontSourceStyle:value-undefined:result [ `--type-font-${ request . name } - ratio `] = String(
      known ? (anchor ? exactFontRatio(anchor)! : 1490 / 2048) : interXRatio
    )~2 ``
- Unowned: ` src/typography/font-normalization.ts#fontSourceStyle:return-undefined:return result `

### fn fontNormalizationRules (src/typography/font-normalization.ts): 15 mutants

- Unowned: `` src/typography/font-normalization.ts#fontNormalizationRules:field-drop:const rules : Record < string , Record < string , string >> = { [ `${ scope } : is ( strong : not ( . MuiTypography - root ) , b : not ( . MuiTypography - root ) , . rt - Strong ) $ { bodyText } `]:
      { "--type-font-is-bold": ` 1 `, "font-size-adjust": activeFontAdjustment },
    [` $ { scope } : is ( em , i , . rt - Em ) $ { bodyText } `]: {
      "--type-font-is-italic": ` 1 `,
      "font-size-adjust": activeFontAdjustment,
    },
  } ``
- Unowned: `` src/typography/font-normalization.ts#fontNormalizationRules:field-drop:const rules : Record < string , Record < string , string >> = { [ `${ scope } : is ( strong : not ( . MuiTypography - root ) , b : not ( . MuiTypography - root ) , . rt - Strong ) $ { bodyText } `]:
      { "--type-font-is-bold": ` 1 `, "font-size-adjust": activeFontAdjustment },
    [` $ { scope } : is ( em , i , . rt - Em ) $ { bodyText } `]: {
      "--type-font-is-italic": ` 1 `,
      "font-size-adjust": activeFontAdjustment,
    },
  }~2 ``
- Unowned: `` src/typography/font-normalization.ts#fontNormalizationRules:field-drop:const rules : Record < string , Record < string , string >> = { [ `${ scope } : is ( strong : not ( . MuiTypography - root ) , b : not ( . MuiTypography - root ) , . rt - Strong ) $ { bodyText } `]:
      { "--type-font-is-bold": ` 1 `, "font-size-adjust": activeFontAdjustment },
    [` $ { scope } : is ( em , i , . rt - Em ) $ { bodyText } `]: {
      "--type-font-is-italic": ` 1 `,
      "font-size-adjust": activeFontAdjustment,
    },
  }~3 ``
- Unowned: `` src/typography/font-normalization.ts#fontNormalizationRules:field-drop:const rules : Record < string , Record < string , string >> = { [ `${ scope } : is ( strong : not ( . MuiTypography - root ) , b : not ( . MuiTypography - root ) , . rt - Strong ) $ { bodyText } `]:
      { "--type-font-is-bold": ` 1 `, "font-size-adjust": activeFontAdjustment },
    [` $ { scope } : is ( em , i , . rt - Em ) $ { bodyText } `]: {
      "--type-font-is-italic": ` 1 `,
      "font-size-adjust": activeFontAdjustment,
    },
  }~4 ``
- Unowned: `` src/typography/font-normalization.ts#fontNormalizationRules:field-drop:const rules : Record < string , Record < string , string >> = { [ `${ scope } : is ( strong : not ( . MuiTypography - root ) , b : not ( . MuiTypography - root ) , . rt - Strong ) $ { bodyText } `]:
      { "--type-font-is-bold": ` 1 `, "font-size-adjust": activeFontAdjustment },
    [` $ { scope } : is ( em , i , . rt - Em ) $ { bodyText } `]: {
      "--type-font-is-italic": ` 1 `,
      "font-size-adjust": activeFontAdjustment,
    },
  }~5 ``
- Unowned: `` src/typography/font-normalization.ts#fontNormalizationRules:field-drop:const rules : Record < string , Record < string , string >> = { [ `${ scope } : is ( strong : not ( . MuiTypography - root ) , b : not ( . MuiTypography - root ) , . rt - Strong ) $ { bodyText } `]:
      { "--type-font-is-bold": ` 1 `, "font-size-adjust": activeFontAdjustment },
    [` $ { scope } : is ( em , i , . rt - Em ) $ { bodyText } `]: {
      "--type-font-is-italic": ` 1 `,
      "font-size-adjust": activeFontAdjustment,
    },
  }~6 ``
- Unowned: `` src/typography/font-normalization.ts#fontNormalizationRules:field-drop:rules [ `${ scope } : is ( . rt - Text , . rt - Heading ) . rt - r - weight - $ { name } $ { bodyText } `] =
      {
        "--type-font-is-bold": ` 0 `,
        "--type-font-normal-ratio": ` var ( -- type - font - $ { name } - ratio ) `,
        "--type-font-italic-ratio": ` var ( -- type - font - $ { name } - italic - ratio ) `,
        "font-size-adjust": activeFontAdjustment,
      } ``
- Unowned: `` src/typography/font-normalization.ts#fontNormalizationRules:field-drop:rules [ `${ scope } : is ( . rt - Text , . rt - Heading ) . rt - r - weight - $ { name } $ { bodyText } `] =
      {
        "--type-font-is-bold": ` 0 `,
        "--type-font-normal-ratio": ` var ( -- type - font - $ { name } - ratio ) `,
        "--type-font-italic-ratio": ` var ( -- type - font - $ { name } - italic - ratio ) `,
        "font-size-adjust": activeFontAdjustment,
      }~2 ``
- Unowned: `` src/typography/font-normalization.ts#fontNormalizationRules:field-drop:rules [ `${ scope } : is ( . rt - Text , . rt - Heading ) . rt - r - weight - $ { name } $ { bodyText } `] =
      {
        "--type-font-is-bold": ` 0 `,
        "--type-font-normal-ratio": ` var ( -- type - font - $ { name } - ratio ) `,
        "--type-font-italic-ratio": ` var ( -- type - font - $ { name } - italic - ratio ) `,
        "font-size-adjust": activeFontAdjustment,
      }~3 ``
- Unowned: `` src/typography/font-normalization.ts#fontNormalizationRules:field-drop:rules [ `${ scope } : is ( . rt - Text , . rt - Heading ) . rt - r - weight - $ { name } $ { bodyText } `] =
      {
        "--type-font-is-bold": ` 0 `,
        "--type-font-normal-ratio": ` var ( -- type - font - $ { name } - ratio ) `,
        "--type-font-italic-ratio": ` var ( -- type - font - $ { name } - italic - ratio ) `,
        "font-size-adjust": activeFontAdjustment,
      }~4 ``
- Unowned: `` src/typography/font-normalization.ts#fontNormalizationRules:field-drop:rules [ selector ] = { "--type-font-is-bold" : `0` , "--type-font-normal-ratio" : `var(--type-font-${ name } - ratio ) `,
      "--type-font-italic-ratio": ` var ( -- type - font - $ { name } - italic - ratio ) `,
      "font-size-adjust": activeFontAdjustment,
    } ``
- Unowned: `` src/typography/font-normalization.ts#fontNormalizationRules:field-drop:rules [ selector ] = { "--type-font-is-bold" : `0` , "--type-font-normal-ratio" : `var(--type-font-${ name } - ratio ) `,
      "--type-font-italic-ratio": ` var ( -- type - font - $ { name } - italic - ratio ) `,
      "font-size-adjust": activeFontAdjustment,
    }~2 ``
- Unowned: `` src/typography/font-normalization.ts#fontNormalizationRules:field-drop:rules [ selector ] = { "--type-font-is-bold" : `0` , "--type-font-normal-ratio" : `var(--type-font-${ name } - ratio ) `,
      "--type-font-italic-ratio": ` var ( -- type - font - $ { name } - italic - ratio ) `,
      "font-size-adjust": activeFontAdjustment,
    }~3 ``
- Unowned: `` src/typography/font-normalization.ts#fontNormalizationRules:field-drop:rules [ selector ] = { "--type-font-is-bold" : `0` , "--type-font-normal-ratio" : `var(--type-font-${ name } - ratio ) `,
      "--type-font-italic-ratio": ` var ( -- type - font - $ { name } - italic - ratio ) `,
      "font-size-adjust": activeFontAdjustment,
    }~4 ``
- Unowned: ` src/typography/font-normalization.ts#fontNormalizationRules:return-undefined:return rules `

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|
| exact face identity | 29 |
| measurement premise | 7 |