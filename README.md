# MDCEG Human Validation

> **Human validation interface for MDCEG-v1.2: Multimodal Discrepancy and Counterfactual Evidence Grounding**

This repository hosts the web interface used for the **human benchmark validation study** of MDCEG-v1.2.  
Annotators are shown an **image + claim** and make a three-way decision:

- **Conflict** — visible evidence clearly contradicts the claim.
- **No Conflict** — visible evidence supports or is consistent with the claim.
- **Insufficient Information (II)** — the image does not provide enough evidence to determine whether the claim is true or false.

## Interface

![MDCEG Human Validation Interface](assets/human_validation_interface.png)

The interface supports keyboard-based annotation for fast and consistent labeling:

| Key | Action |
|---|---|
| `1` | Conflict |
| `2` | No Conflict |
| `3` | Insufficient Information |
| `H` | High confidence |
| `M` | Medium confidence |
| `L` | Low confidence |
| `Enter` | Save & Next |
| `←` | Previous |

## Human Validation Subset

The study uses a **fixed stratified subset of 245 samples** from the frozen MDCEG-v1.2 test set.

| Family | Samples |
|---|---:|
| Attribute | 35 |
| Count | 35 |
| Object Existence | 35 |
| Spatial | 35 |
| Action | 35 |
| OCR | 35 |
| Knowledge | 35 |
| **Total** | **245** |

The subset contains:

- **93 Conflict**
- **93 No Conflict**
- **59 Insufficient Information**
- **245 unique canonical image groups**
- **245 unique images**

The sampling seed is fixed to `20260830`.

## Annotation Protocol

Each annotator independently labels the same 245 samples.

Only the following information is shown during annotation:

1. image,
2. claim,
3. dataset-provided target/evidence box when available.

Gold labels, task family, source dataset, model predictions, and other privileged metadata are hidden from annotators.

> **Important:** because target/evidence boxes are displayed, this interface should be described as an **evidence-assisted human evaluation** rather than a fully unassisted human ceiling.

Annotators must not use search engines, AI assistants, or discuss answers with other annotators during formal annotation.

## Target / Evidence Boxes

When the source benchmark provides an evidence region, the interface overlays the corresponding bounding box on the displayed image.

The box is intended only to identify the relevant visual region. It does **not** reveal whether the claim is Conflict, No Conflict, or Insufficient Information.

## Output

Each annotator exports a CSV containing:

```text
annotator_id
sample_id
decision
confidence
comment
order_index
```

The final analysis reports:

- individual Human–Gold agreement,
- majority-vote Human–Gold agreement,
- Fleiss' κ,
- unanimous agreement rate,
- model accuracy on the exact same subset,
- matched Human–Model performance gap,
- family-wise and decision-wise breakdowns.

## Repository Structure

```text
.
├── index.html
├── app.js
├── style.css
├── data/
│   └── samples.json
├── images/
│   ├── H0001.jpg
│   ├── H0002.jpg
│   └── ...
├── assets/
│   └── human_validation_interface.png
├── robots.txt
└── .nojekyll
```

## Privacy and Blinding

The public site does **not** include the internal experiment master file containing gold labels and source metadata.

Private files such as the following must never be committed to this repository:

```text
human_eval_master.csv
image_manifest.csv
sampling_audit.json
private/
```

## MDCEG-v1.2

MDCEG studies reliable multimodal claim verification under three outcomes:

**Conflict / No Conflict / Insufficient Information**

The benchmark combines multiple visual reasoning families and same-image counterfactual pairs to evaluate whether multimodal models respond consistently to minimal factual changes while respecting the boundary between contradiction and missing evidence.

---

**Research use only.**
