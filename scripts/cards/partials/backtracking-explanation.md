#### How Backtracking Works

Backtracking builds an answer one decision at a time. At each step you choose an option, explore where it leads by recursing, then unchoose it so you can try the next option from a clean slate. Think of it as a pencil and eraser: write a choice, follow it as far as it goes, then erase it and try something else.

The "erase" step depends on how you store your in-progress answer. If you modify a shared structure in place (like an array or grid), you must explicitly undo each change (`pop()` or unmark) before trying the next branch, or later branches will inherit leftovers. If each recursive call gets its own immutable copy (like `s + '0'`), that unchoose step happens automatically when the call returns.

```decision-tree
{
  "trees": [
    {
      "title": "Decision Tree: `binaryStrings(2)`",
      "root": {
        "label": "\"\"",
        "state": "root",
        "children": [
          {
            "label": "\"0\"",
            "edgeLabel": "+'0'",
            "state": "branch",
            "children": [
              { "label": "\"00\"", "edgeLabel": "+'0'", "state": "solution" },
              { "label": "\"01\"", "edgeLabel": "+'1'", "state": "solution" }
            ]
          },
          {
            "label": "\"1\"",
            "edgeLabel": "+'1'",
            "state": "branch",
            "children": [
              { "label": "\"10\"", "edgeLabel": "+'0'", "state": "solution" },
              { "label": "\"11\"", "edgeLabel": "+'1'", "state": "solution" }
            ]
          }
        ]
      },
      "traceTitle": "**Trace for `binaryStrings(2)`** (the path starts empty):",
      "trace": [
        "Choose `'0'` → path is `\"0\"`",
        "Choose `'0'` → path is `\"00\"`, complete, save",
        "Unchoose → path is `\"0\"`",
        "Choose `'1'` → path is `\"01\"`, complete, save",
        "Unchoose → path is `\"0\"`",
        "Unchoose → path is `\"\"` (both options under `'0'` are done)",
        "Choose `'1'` → path is `\"1\"`",
        "Choose `'0'` → path is `\"10\"`, complete, save",
        "Unchoose → path is `\"1\"`",
        "Choose `'1'` → path is `\"11\"`, complete, save",
        "Unchoose → path is `\"1\"`",
        "Unchoose → path is `\"\"` (all options tried, so the whole thing ends)"
      ],
      "traceNote": "*In code, unchoosing is sometimes an explicit line and sometimes just what happens when a call returns.*"
    },
    {
      "title": "Decision Tree: `combine(4, 2)` (basic search)",
      "root": {
        "label": "[]",
        "state": "root",
        "children": [
          {
            "label": "[1]",
            "edgeLabel": "+1",
            "state": "branch",
            "children": [
              { "label": "[1,2]", "edgeLabel": "+2", "state": "solution" },
              { "label": "[1,3]", "edgeLabel": "+3", "state": "solution" },
              { "label": "[1,4]", "edgeLabel": "+4", "state": "solution" }
            ]
          },
          {
            "label": "[2]",
            "edgeLabel": "+2",
            "state": "branch",
            "children": [
              { "label": "[2,3]", "edgeLabel": "+3", "state": "solution" },
              { "label": "[2,4]", "edgeLabel": "+4", "state": "solution" }
            ]
          },
          {
            "label": "[3]",
            "edgeLabel": "+3",
            "state": "branch",
            "children": [
              { "label": "[3,4]", "edgeLabel": "+4", "state": "solution" }
            ]
          },
          {
            "label": "[4]",
            "edgeLabel": "+4",
            "state": "deadend"
          }
        ]
      },
      "traceTitle": "**Trace for `combine(4, 2)`** (the path starts empty):",
      "trace": [
        "Choose `1` → path is `[1]`",
        "Choose `2` → path is `[1, 2]`, complete, save",
        "Unchoose → path is `[1]`",
        "Choose `3` → path is `[1, 3]`, complete, save",
        "Unchoose → path is `[1]`",
        "Choose `4` → path is `[1, 4]`, complete, save",
        "Unchoose → path is `[1]`",
        "Unchoose → path is `[]` (everything starting with `1` is done)",
        "The `2` branch plays out the same way and saves `[2, 3]` and `[2, 4]`",
        "The `3` branch saves `[3, 4]`",
        "Choose `4` → path is `[4]`, but there's nothing left to add. Dead end, nothing to save",
        "Unchoose → path is `[]`, all options tried, so the whole thing ends"
      ]
    }
  ]
}
```
