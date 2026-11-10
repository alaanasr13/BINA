# BINA — Features Documentation

Source: the team's Notion page "Features Documentation". This file is the functional spec. `CLAUDE.md` maps it to backend modules and APIs.

Pipeline across features:

```
Upload & Preprocess (1) → AI Analysis + Human Clarification (2) → Verified Semantic Model
  → Quantity Takeoff / BOQ (3) → Cost (4) → Sustainability (5)
  → Tile Waste Optimization (6, uses room geometry from 2)
  → What-If Scenarios (7, re-runs 3–6 for an alternative material)
  → Calculation Transparency (8, a trace for every computed value in 3–7)
  → Reports & Export (9)
```

---

## 1. Drawing Upload & Preprocessing

**Problem.** Securely ingest architectural drawings in different digital formats, validate file integrity, enhance the image/vector, and convert it to a standardized format ready for AI analysis.

**Input**
- Uploaded file: PDF (vector/raster), PNG, JPG, TIFF, DWG, DXF. Maximum 50 MB; resolution checks.
- Optional engineer notes/context: floor level, measurement unit (m/cm), areas to focus on or ignore.
- Example: `Ground_Floor_Plan.pdf` (vector, 12 MB) — "Measurement unit in Meters. Focus on ground floor layout and ignore side notes table."

**Pipeline.** Receive file & notes → validate format & integrity → image enhancement / noise reduction → standardize DPI & vector scale → generate processed canvas → trigger AI analysis.

**Algorithm**
1. Read the uploaded file buffer and the optional notes.
2. Validate: format not in `[PDF, PNG, JPG, DWG, DXF]` → `Invalid Format Error`; size > 50 MB → `File Size Exceeded Error`. *(Note: the Input section also lists TIFF; decide whether TIFF is accepted.)*
3. Preprocess: auto-rotate & deskew; noise reduction & contrast binarization (for line/OCR visibility); DPI standardization (e.g., 300 DPI).
4. Generate the processed canvas: the standardized image/vector plus the attached user notes.
5. Emit an event: send the payload to the AI Drawing Analysis engine.

**Output**
- Internal: a normalized drawing canvas plus metadata, ready for detection.
- User: upload/processing status; a high-resolution interactive preview; file metadata (name, size, page count, detected scaling); transition to AI analysis.

---

## 2. AI Drawing Analysis & Semantic Extraction

**Problem.** Parse preprocessed plans, identify structural elements, extract geometry, dimensions and labels, detect low-confidence ambiguities, and build an editable **Semantic Building Model** through Human-in-the-Loop clarification.

**Input**
- The standardized drawing canvas (from feature 1).
- Optional engineer instructions as text or **voice** (transcribed), e.g. "Scale is 1:100, ignore the right-side garage area."

**Pipeline.** Canvas & context → object detection & OCR → draft semantic model → confidence scores → if low confidence, query the user → update the model → editable semantic model.

**Algorithm**
1. Multi-task detection: segmentation of walls, openings (doors/windows) and rooms; OCR of labels, room names and dimensions; context fusion (notes set boundary rules/scale).
2. Build the initial semantic model: geometric primitives with computed lengths and areas.
3. Uncertainty: a confidence `C_i` per element; `C_i < threshold (e.g., 85%)` → flag as ambiguous.
4. Clarification loop: generate targeted questions ("Is this a window or an opening?", "Unclear dimension for Bedroom 1 wall, please confirm"), apply the answers, repeat until the critical ambiguities are resolved.
5. Finalize: verified data in an editable structured format (JSON/BIM-like).

| Element | Value | Confidence | Action | Resolution |
|---|---|---|---|---|
| Wall_01 Length | 4.50 m | 98% | Validated | Auto-accepted |
| Symbol_04 | Door / Window? | 62% | Prompt user | "Sliding Door" |
| Room_03 Label | "K?tchen" | 75% | Prompt user | "Kitchen" |

**Output.** An editable list of elements (walls, rooms, doors, windows) with editable lengths, areas and quantities; visual overlays on the plan; clarification prompts; a **resolution history log** of human overrides.

---

## 3. Quantity Takeoff

**Problem.** Convert the **Verified Semantic Building Model** into construction material quantities using predefined rules, and produce a **Bill of Quantities (BOQ)**.

**Input**
- The verified semantic model: walls and dimensions, rooms and areas, doors/windows, element relationships, element/material classifications.
- **Internal construction & material rules:** material per element type, consumption rates, units, formulas, opening-deduction rules, other parameters.
- Example: wall 10 m × 3 m, brick wall, door opening 2.1 m²; rule: 35 bricks/m².

**Pipeline.** Model → identify elements → apply rules → geometric quantities → consumption rates → material quantities → aggregate by material → BOQ.

**Worked example.** 10 × 3 = 30 m² → minus door 2.1 = 27.9 m² → × 35 = 976.5 ≈ **977 bricks**.

**Algorithm.** Identify elements → match a rule → compute area/length/volume/count → deduct openings → `Material Qty = Geometric Qty × Consumption Rate` → repeat for all elements → aggregate the same material → BOQ.

**Output.** Quantity and unit per material; the aggregated BOQ; **element-level quantities**; calculation data for explainability (feature 8).

---

## 4. Cost Estimation

**Problem.** Estimate material cost from the BOQ × unit prices in the **Material Price Database**. The engineer can override a price.

**Input**
- BOQ lines (material, quantity, unit).
- Material price DB (material, unit price, price unit); an optional engineer override per material.
- An optional **additional cost %** (taxes/overhead).
- Example: cement 100 bags @ 250 EGP; bricks 5,000 @ 3.20 EGP (*edited*); sand 10 m³ @ 500 EGP; +5%.

**Algorithm**
1. Get the BOQ. 2. Get unit prices. 3. Use the override if one is set, otherwise the DB price.
4. `Material Cost = Qty × Unit Price` 5. `Subtotal = Σ costs`
6. `Additional = Subtotal × %` 7. `Total = Subtotal + Additional`
8. Store the calculation data (feature 8).

| Material | Qty | Unit Price (EGP) | Price Status | Cost (EGP) |
|---|---|---|---|---|
| Cement | 100 bags | 250 | Auto-Loaded | 25,000 |
| Bricks | 5,000 pcs | 3.20 | Edited by Engineer | 16,000 |
| Sand | 10 m³ | 500 | Auto-Loaded | 5,000 |

Subtotal 46,000 · Additional (5%) 2,300 · **Total 48,300 EGP**

**Output.** Cost per material; the unit price used and its source (auto/edited); quantity; subtotal; additional cost breakdown; total (EGP).

---

## 5. Sustainability Analysis

**Problem.** Estimate the **embodied carbon** of the project's materials from BOQ quantities × **carbon factors** in an internal database.

**Input.** Material quantities (BOQ); material/product type; a carbon factor DB (factor, unit, data source). Example: porcelain tiles 5 m² × 5 kg CO₂e/m².

**Algorithm**
1. Get the quantities. 2. Identify the material/product. 3. Look up the carbon factor by material and a compatible unit.
4. **Validate unit compatibility.** If the units mismatch, **flag the material for review**; never calculate with mismatched units.
5. `Embodied Carbon = Qty × Factor` (5 m² × 5 = 25 kg CO₂e). 6. Repeat. 7. `Total = Σ`. 8. Store the calculation data.

**Output.** Embodied carbon per material; total project embodied carbon (plus any flagged materials).

---

## 6. Tile Waste Optimization

**Problem.** Minimize tile waste and cutting loss by evaluating layout arrangements for each room's geometry and the selected tile size.

**Input**
- Room geometry, auto-fetched from the verified model: length, width, area, boundary.
- Tile specs: dimensions (60×60, 120×60 cm, …) and a tile type from the supported materials.
- Grout/joint width: a system default, adjustable.
- Example: room 4.0 × 3.5 m, tile 60 × 60 cm, grout 3 mm.

**Algorithm**
1. Fetch the room geometry. 2. Get the tile specs and grout.
3. Generate variants: **corner-start**, **center-aligned**, **rotated orientation** (where applicable).
4. Simulate: full tiles, border tiles needing cuts, cut-piece dimensions; **off-cut reuse**: if an off-cut can fill another border area (including grout), reuse it and reduce the number of purchased tiles.
5. Waste: `Purchased Area = Tiles × Tile Area`; `Waste Area = Purchased − Net Covered`; `Waste % = Waste / Purchased × 100`.
6. Compare the variants. 7. Recommend the layout with the least waste. 8. Provide a visual representation of the recommended layout.

| Variant | Tiles | Waste Area | Waste % | Status |
|---|---|---|---|---|
| Corner-Start | 45 | 1.18 m² | 8.4% | Evaluated |
| Center-Aligned | 43 | 0.82 m² | 5.9% | **Recommended** |
| Rotated 90° | 44 | 0.99 m² | 7.1% | Evaluated |

**Output.** Recommended layout; required tiles; cut tiles; waste area (m²) and %; layout visualization data; calculation details (feature 8).

---

## 7. What-If Scenario Comparison

**Problem.** Let the engineer evaluate how swapping a material for a compatible alternative affects quantity, cost, waste and embodied carbon, **without modifying the original project**.

**Input.** An existing material in the project results; an alternative chosen from a **predefined list of compatible alternatives**; the existing project data as the baseline; the alternative's data from the internal DBs. UI: a "Compare Alternative" option next to a material. Example: Ceramic Tiles → Porcelain Tiles / Marble.

**Algorithm**
1. Identify the selected material. 2. Get its compatible alternatives. 3. The engineer picks one.
4. **Create a separate scenario** (the original is untouched).
5. Get the alternative's properties, unit price, consumption rate and carbon factor.
6. Recalculate quantity, cost, waste and carbon under the same project conditions.
7. Compare. 8. Show the differences and calculation details.

**Output.** Original vs. alternative results (quantity, cost, waste amount/%, embodied carbon); the differences; a **saved scenario** for later review.

---

## 8. Calculation Transparency & Explainability

**Problem.** Every calculated value must be explainable. The engineer can see exactly how it was obtained.

**Input.** None from the user; it uses the inputs, formulas, parameters and intermediate results of the other features.

**Algorithm.** On every calculation, record the input values, formula, parameters/rates/factors and intermediate results → store the trace with the result → expose an "ⓘ" on the value → on click, show the full breakdown.

**Example.** Required bricks 1,103 ⓘ → Wall Area = 10 × 3 = 30 m² → Bricks = 30 × 35 = 1,050 → With Waste = 1,050 × 1.05 = 1,103.

Applies to: Quantity Takeoff, Cost Estimation, Tile Waste Optimization, Sustainability (and scenarios).

**Output.** Formula, input values, intermediate results, final result, units, data sources/parameters.

---

## 9. Reports & Export

**Problem.** Collect the system's results into a professional, **company-branded** report to review, share, print or save.

**Input**
- Project results: BOQ/takeoff, cost, tile waste, sustainability, what-if comparisons (and tracking info).
- Report content selection: which sections to include.
- Export format: **PDF** or **Excel**.
- **Company/organization profile**: logo, brand colors, company name.
- Example: sections BOQ, Cost, Waste, Sustainability; PDF; "ABC Construction" branding.

**Algorithm.** Get the selected results → filter to the selected sections → choose the format → get the branding → arrange the predefined sections → apply the branding → generate → **preview** → export.

**Output.** Project summary; BOQ/takeoff; cost breakdown; waste analysis; sustainability; what-if comparisons; tracking info; branding; preview; exported PDF/Excel.
