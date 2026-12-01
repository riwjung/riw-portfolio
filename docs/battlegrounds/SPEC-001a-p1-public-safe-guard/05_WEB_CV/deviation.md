# Web CV metadata deviation

## Reproduction

Node 26.14.0 and qpdf 12.4.2 reproduced task 05 in a temporary directory outside the repository. Both qpdf rewrites and `qpdf --check` succeeded, and the page count matched the approved source. The first rewrite retained an `/Info` entry in the trailer. The second removed it. The final qpdf object listing had zero `/Metadata` keys, `/Type /Metadata` entries and `/Subtype /XML` entries.

The existing guard returned `pdf-metadata`. The final raw bytes had zero metadata signature matches. The decoded `/ObjStm` had exactly two `/Title` name matches. One is a name-valued key in the indirect `/RoleMap` dictionary reached from the document's `/StructTreeRoot`. The other is the `/S` value of a `/Type /StructElem` dictionary. Both are tagged-PDF structure. The guard's bare-name pattern classified them as document information. [ISO 32000 reference](https://pdfa.org/resource/pdf-specification-archive/)

Disabling object streams moved both names into regular objects. The guard still returned `pdf-metadata` with disabled object streams alone, with uncompressed stream data, and with Flate recompression.

## Resolution

Update only `pdfMetadata` in task 02. Keep unconditional `/Info` detection, the remaining Info-field signals, the XMP signals and the current stream validation. For `/Title`, flag literal strings, hex strings and possible indirect values, including after PDF whitespace or comments. Continue checking all decoded stream data with the same predicate. A genuine referenced Info dictionary triggers the `/Info` signal regardless of how it stores its values.

The qpdf options tested preserve the structural names, so further compression normalization leaves the detection error in place. Removing the role map or structure elements would change the tagged document and retain the false positive for other tagged PDFs. Classifying `/Title` by its value shape keeps the existing CI dependencies and confines the change to the affected PDF rule.

## Verification and retry

The temporary probe used the exact task 02 detector and test code. The original detector failed both clean tagged-PDF checks. The revised predicate passed all 19 metadata checks with scratch assertions. qpdf validated all four tagged fixtures, covering compressed and uncompressed structure with and without a referenced, title-only Info dictionary. Additional checks cover the escaped `/Title` name in an unreferenced compressed dictionary with each supported value form, the existing XMP controls and a malformed Flate stream.

Task 05's module ran with its guard import and output redirected to the scratch directory. The approved CV passed qpdf, the page-count comparison and the revised guard. Its input hash matched before and after. The public destination remains absent. The probe emitted rule names, structural token roles and boolean results. Recursive cleanup checked each resolved scratch path against its temporary parent first.

Retry [task 02](../../../plans/SPEC-001a-p1-public-safe-guard/02_BINARY_METADATA.md) with its regression tests, then [task 05](../../../plans/SPEC-001a-p1-public-safe-guard/05_WEB_CV.md) with its approved input and contracted destination.
