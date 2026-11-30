The first SSR receiver's heading-to-body baseline model omitted the different
cap-center offsets. The adopted reference layout reserves each line around
Inter cap center: below heading baseline=(headingLine-headingCap)/2;
above body baseline=(bodyLine+bodyCap)/2. Therefore structural baseline distance
is their sum plus the structural block gap. This correction follows the
existing reference-layout contract; no production output supplies the formula.
It changes only the erroneous new model before any production fix for those
structural observations. The original observed discrepancy was5.82px at B16/H32,
which is exactly the omitted cap difference(32-16)*1490/2048/2.
