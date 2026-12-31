# Heatmap

**Best for:** cross-tabulated data where *which row × column combination stands out* is the story. Use when the reader needs to scan a full matrix at once — not compare individual bars or trace a trend line — and one cell (or a cluster of cells) is editorially distinct from the field. Common uses: CI failure rate by service and sprint, support ticket volume by team and week, confusion matrix for a classifier, correlation coefficients across many variables.

Use a common color scale for all cells. Label categories on the margins. Choose a sequential scale for magnitudes and a diverging scale around a meaningful reference.

**Example.** Compare defect rates across products and months. Show a missing month with a distinct mark.

**Check.** Check axis labels, denominator, domain and contrast. A missing cell is different from zero.

[Original example · CI failure rate by service and sprint · Heatmap](https://github.com/cathrynlavery/diagram-design/blob/0cf73c3fcc56667ad91a9a04c439ac6ccfabc9d1/skills/diagram-design/assets/example-heatmap.html)
