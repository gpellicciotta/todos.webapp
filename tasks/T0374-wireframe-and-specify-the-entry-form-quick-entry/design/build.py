import sys, re
src, js, css, out = sys.argv[1:5]
s = open(src, encoding='utf-8').read()
pjs = open(js, encoding='utf-8').read()
pcss = open(css, encoding='utf-8').read()
def sub(old, new, count=1):
    global s
    assert s.count(old) >= 1, old[:80]
    s = s.replace(old, new, count)
sub("<title>ToDo's UI Wireframes</title>", "<title>Entry proposal</title>")
sub("<h1>ToDo's UI wireframes</h1>", "<h1>Entry proposal · DESIGN.local.md</h1>")
nav = '''<ol>
      <li id="row-clicks"><a href="#row-clicks">Row clicks</a></li>
      <li id="quick-entry"><a href="#quick-entry">Quick entry</a></li>
      <li id="status-entries"><a href="#status-entries">Status: entries of any period</a></li>
      <li id="history-edit"><a href="#history-edit">History: Edit entries</a></li>
    </ol>'''
s = re.sub(r'(<nav class="wf-nav" aria-label="Screens">\s*)<ol>.*?</ol>', lambda m: m.group(1) + nav, s, count=1, flags=re.S)
sub('</svg></template>\n<!-- icons:end -->', '''  <symbol id="app-chevron-right" viewBox="0 0 24 24">
    <path d="m9 6 6 6-6 6"/>
  </symbol>
  <symbol id="app-edit" viewBox="0 0 24 24">
    <path d="M4 20h4L19 9l-4-4L4 16Z"/>
    <path d="m13.5 6.5 4 4"/>
  </symbol>
</svg></template>
<!-- icons:end -->''')
screens = '''const SCREENS = [
  { id: 'row-clicks', caption: 'The status button acts by measure: Times logs one at once (and unchecks a done to-do); the other measures open quick entry. Purple notes explain each example row.',
    states: [state('list', 'One row per measure'), state('logged', 'Run logged'), state('unchecked', 'To-do unchecked')], render: rowClicks },
  { id: 'quick-entry', caption: "Quick entry under the row holds only what most entries need: the measure's value (time spent on Times tasks) and a comment, or for food only Food and Quantity; Log; then the period's entries. Other dates and time-only entries go to the Status tab.",
    states: [state('times', 'Times: Run'), state('time', 'Time spent'), state('amount', 'Amount'), state('food', 'Food'), state('food-search', 'Food: searching'), state('food-amount', 'Food: plain kcal'), state('reading', 'Reading'), state('edit-inline', 'Editing an entry')], render: quickEntryScreen },
  { id: 'status-entries', caption: 'Status moves between periods with ‹ ›; each period shows its progress and its entries. Add entry and editing use the quick entry form, with When, the Times check box, and Time spent added.',
    states: [state('today', 'Today'), state('adding', 'Adding an entry'), state('editing', 'Editing an entry'), state('yesterday', 'Yesterday'), state('verdict', 'Edit changes a verdict'), state('select', 'Select several'), state('week', 'Last week: time goal'), state('time-only', 'Time without checking off'), state('edit-run', 'Editing a run'), state('edit-gone', 'Food left the catalogue'), state('edit-legacy', 'Old merged food entry'), state('actions', 'Actions: no-goal one-off')], render: statusScreen },
  { id: 'history-edit', caption: 'History stays the overview; each occurrence offers Edit entries, which opens Status at that period.', states: [state('daily', 'Daily goal')], render: historyScreen },
];
'''
s = re.sub(r'const SCREENS = \[\n.*?\n\];\n(?=for \(const screen of SCREENS\))', lambda m: screens, s, count=1, flags=re.S)
sub('const state = (id, label) => ({ id, label });', pjs + '\nconst state = (id, label) => ({ id, label });')
s = re.sub(r'(function screenOf\(route\) \{\n  const rules = \[).*?(\];)', lambda m: m.group(1) + "[/^#\/tasks\/./, 'status-entries'], [/^#\/tasks/, 'row-clicks']" + m.group(2), s, count=1, flags=re.S)
old = """frame.srcdoc = '<!doctype html><html lang="en" data-shell="ready"><head><meta charset="utf-8"><title>Preview</title><link rel="stylesheet" href="../../src/css/style.css"></head><body></body></html>';"""
sub(old, """frame.srcdoc = `<!doctype html><html lang="en" data-shell="ready"><head><meta charset="utf-8"><title>Preview</title><link rel="stylesheet" href="../../src/css/style.css"><style>${PROPOSAL_CSS}</style></head><body></body></html>`;""")
sub("'use strict';", "'use strict';\n\nconst PROPOSAL_CSS = `" + pcss + "`;")
sub('<p>Example data. The previews use the app\'s stylesheet; links and tabs in them switch screens.</p>', '<p>Example data; today is Tue 17 Nov 2026. A local proposal for the entry redesign, not the spec.</p>')
open(out, 'w', encoding='utf-8', newline='').write(s)
print('ok', len(s))
