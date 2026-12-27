import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const css = readFileSync(join(root, 'styles.css'), 'utf8');

function overlayIdleBlock(source) {
  const match = source.match(/id="overlay-idle"[\s\S]*?<\/div>/);
  assert.ok(match, 'index.html 应包含 #overlay-idle');
  return match[0];
}

function shortcutHintRule(source) {
  const match = source.match(/\.overlay-shortcut-hint\s*\{[^}]+\}/);
  assert.ok(match, 'styles.css 应包含 .overlay-shortcut-hint 规则');
  return match[0];
}

describe('开始界面快捷键提示 (R-07 / D-01 D-02 D-03)', () => {
  it('说明文字下方、开始按钮之前展示完整快捷键提示，且不改既有 id', () => {
    const overlay = overlayIdleBlock(html);
    const descIdx = overlay.indexOf('标准 10×20 棋盘');
    const hintIdx = overlay.indexOf('overlay-shortcut-hint');
    const startIdx = overlay.indexOf('id="btn-start"');

    assert.ok(descIdx >= 0, '开始遮罩应保留原说明文字');
    assert.ok(hintIdx > descIdx, '快捷键提示应位于说明文字下方');
    assert.ok(startIdx > hintIdx, '快捷键提示应位于开始按钮之前');

    assert.match(overlay, /P/);
    assert.match(overlay, /暂停\/继续/);
    assert.match(overlay, /R/);
    assert.match(overlay, /重开/);
    assert.match(overlay, /空格/);
    assert.match(overlay, /硬降/);

    assert.match(html, /id="overlay-idle"/);
    assert.match(html, /id="btn-start"/);
    assert.match(html, /id="overlay-paused"/);
    assert.match(html, /id="btn-resume"/);
  });

  it('提示样式居中、限制最大宽度并可换行，窄屏规则保持同样约束且不绝对定位', () => {
    const rule = shortcutHintRule(css);
    assert.match(rule, /text-align:\s*center/);
    assert.match(rule, /max-width:\s*100%/);
    assert.match(rule, /overflow-wrap:\s*anywhere/);
    assert.doesNotMatch(rule, /position:\s*absolute/);
    assert.doesNotMatch(rule, /white-space:\s*nowrap/);

    const fontSize = rule.match(/font-size:\s*(\d+)px/);
    if (fontSize) {
      assert.ok(Number(fontSize[1]) <= 13, '提示字号不得大于 .overlay p 的 13px');
    }

    const narrow = css.match(/@media\s*\(max-width:\s*640px\)\s*\{[\s\S]*\}\s*$/);
    assert.ok(narrow, '应保留 max-width: 640px 窄屏规则');
    assert.match(narrow[0], /\.overlay-shortcut-hint/);
    assert.match(narrow[0], /max-width:\s*100%/);
    assert.match(narrow[0], /overflow-wrap:\s*anywhere/);
    assert.match(narrow[0], /text-align:\s*center/);
  });
});
