# Figures and demonstrations

Pick the representation that serves the reader's question (prose for conclusions, diagrams for structure, interactive examples for conditions, animation/video for timing) only when it clarifies or tests understanding (a research request alone does not require building an app or producing a video). Keep facts, failure paths, and uncertainty consistent across formats; interactive results must follow a supported model or explicitly labeled assumptions, not decorative controls.

Every element must earn its place by answering a question the user has.

## Numeric columns in number-dense tables

- Number density: many numbers on screen at once is not a problem. Crowding without alignment is. Use `font-variant-numeric: tabular-nums` for all numeric columns. Right-align numbers. Left-align labels.

## Fixed space and shorter labels

Use the length guidance for constrained slots with a previously accepted example. Check meaning whenever you shorten a label.

- **Shorter than the first draft wants to be**: match previously accepted length and derive budgets from physical limits (fold lines, single-line slots) up front.

- **Meaning lost in a copy cut:** Judge what the remaining text implies, not just whether words repeat a heading. Keep guarantees, scope and limits when removing them changes that implication; clearer wording can be the right edit without shortening.

## Illustrated Chinese articles

### 图片节奏

带图技术长文里，图片放哪儿决定整段读起来顺不顺。三条经验：

**图当 TL;DR，列表/表格当详情**。图片放在「intro 一句话 + 图 + 列表」这个位置最舒服。把图丢在列表/表格末尾、紧贴下一个 `---` 的位置看着空，上面是序号 + 加粗也很丑。

**图片 alt 要和正文 prose 对齐**。如果 alt 列了 6 项保号清单、prose 改成 5 项，要么改 alt、要么重画图，不能让两者错位。读者扫到的是图视觉 + 正文文字，alt 给搜索引擎和无障碍。

**段末"为了平衡而加图"是 AI 模板**。图不是装饰节奏的工具。如果某段没自然想到画什么，就别凑图，文字密就让它密。

## English captions

**Meta figure and diagram explanations:**
> NO: "This diagram lists the sensor stack of a humanoid robot. With it in view, the previous problems become easier to place."
> OK: The image or timeline itself. Let the surrounding judgment or personal project anchor carry the weight. Keep creation-process details only if they are themselves part of the story.
