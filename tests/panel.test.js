const test = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")

const panel = fs.readFileSync(path.join(__dirname, "..", "Panel.qml"), "utf8")

test("account selection is shared through the service", () => {
  assert.match(panel, /readonly property string accountFilter:\s*service\.accountFilter/)
  assert.match(panel, /function setAccountFilter\(value\)\s*{\s*service\.setAccountFilter\(value\)/)
})

test("account options expose unread counts as styled badges", () => {
  assert.match(panel, /label:\s*options\[i\]\.label,\s*badge:\s*count > 0 \? String\(count\) : ""/)
  assert.match(panel, /function accountUnreadCount\(accountId\)\s*{\s*return Model\.unreadCount\(service\.notifications, String\(accountId \|\| ""\)\)/)
  assert.match(panel, /id:\s*accountDropdown[\s\S]*?badgeColor:\s*root\.urgent/)
})

test("shared account changes reset each panel's filtered view", () => {
  assert.match(panel, /Connections\s*{\s*target:\s*root\.service\s*function onAccountFilterChanged\(\)\s*{\s*root\.resetFilteredView\(\)/)
})

test("bar tooltip stays hidden while HEY setup is needed", () => {
  assert.match(panel, /tooltipText:\s*root\.needsSetup\s*\?\s*""\s*:\s*service\.refreshing/)
})

test("setup panel keeps the HEY branding header visible", () => {
  assert.match(panel, /Column\s*{\s*id:\s*fixedContent\s*Layout\.fillWidth/)
  const header = panel.slice(panel.indexOf("id: fixedContent"), panel.indexOf("PanelSeparator", panel.indexOf("id: fixedContent")))
  assert.match(header, /HeyIcon\s*{/)
  assert.match(header, /text:\s*"HEY"/)
})

test("missing CLI state hides header actions", () => {
  assert.match(panel, /id:\s*settingsButton\s*visible:\s*!root\.missingCli/)
  assert.match(panel, /id:\s*refreshButton\s*visible:\s*!root\.missingCli/)
})

test("bar icon uses the bar's effective foreground when there is no unread mail", () => {
  const start = panel.indexOf("BarIconButton {")
  const end = panel.indexOf("\n  KeyboardPanel", start)
  const button = panel.slice(start, end)

  assert.match(button, /HeyIcon\s*\{[\s\S]*?color:\s*service\.unreadCount > 0 \? root\.urgent : button\.foreground/)
  assert.match(panel, /id:\s*heroIcon[\s\S]*?color:\s*root\.foreground/)
})

test("HEY icon tints via an alpha-masked Rectangle", () => {
  const icon = fs.readFileSync(path.join(__dirname, "..", "HeyIcon.qml"), "utf8")
  assert.doesNotMatch(icon, /\bcolorization\b/)
  assert.match(icon, /Rectangle\s*\{[\s\S]*?anchors\.fill:\s*sourceImage[\s\S]*?color:\s*root\.color[\s\S]*?layer\.enabled:\s*true[\s\S]*?layer\.effect:\s*MultiEffect\s*\{[\s\S]*?maskEnabled:\s*true[\s\S]*?maskSource:\s*sourceImage[\s\S]*?maskThresholdMin:\s*0\.5[\s\S]*?maskSpreadAtMin:\s*1\.0/)
})
