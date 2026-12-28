// @ts-check
// Colors the indentation at the start of each line, one color per level.

baton.editor.decorate("indent", (file) => {
  if (!baton.settings.get("on")) return null;
  // The last two digits of a color are how much it covers what is behind it.
  const cover = Math.round((baton.settings.get("strength") / 100) * 255).toString(16).padStart(2, "0");
  const colors = ["color1", "color2", "color3", "color4"].map((id) => /** @type {DecorationColor} */ (baton.settings.get(id) + cover));
  const size = Math.max(1, file.tabSize);
  /** @type {Decoration[]} */
  const found = [];
  const lines = file.text.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const text = lines[i];
    let level = 0;
    let start = 0;
    // Columns since the level began: a tab goes to its end, a space is one of them.
    let columns = 0;
    for (let at = 0; at < text.length; at++) {
      if (text[at] === "\t") columns = size;
      else if (text[at] === " ") columns += 1;
      else break;
      if (columns === size) {
        found.push({ line: i + 1, start, end: at + 1, color: colors[level % colors.length] });
        level += 1;
        start = at + 1;
        columns = 0;
      }
    }
  }
  return found;
});

baton.commands.on("toggle", () => baton.settings.set("on", !baton.settings.get("on")));
