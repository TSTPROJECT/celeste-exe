# One-off patch: computer-style buttons + owner credit link.
import io, os
os.chdir(os.path.join(os.path.dirname(__file__), "..", "site"))

s = io.open("index.html", encoding="utf-8").read()
a = '        <div><dt>Character</dt><dd><span class="placeholder">[ชื่อเจ้าของตัวละคร]</span></dd></div>\n        <div><dt>Art</dt><dd><span class="placeholder">[ชื่อนักวาด]</span></dd></div>\n'
assert a in s
s = s.replace(a, '        <div><dt>Character</dt><dd><a href="https://www.facebook.com/pyt.vter" target="_blank" rel="noopener">facebook.com/pyt.vter</a></dd></div>\n')
io.open("index.html", "w", encoding="utf-8", newline="\n").write(s)

CSS = """
/* ================= computer buttons =================
   Raised system buttons: light edge top-left, dark edge bottom-right, a hard black frame.
   Pressing swaps the edges and nudges the label; keyboard focus draws the dotted inner box. */
.btn, .toggle {
  position: relative; border: 0; border-radius: 0; background: var(--deep); color: var(--ice);
  box-shadow: inset 2px 2px 0 var(--sky), inset -2px -2px 0 #050B33, inset 4px 4px 0 #1B3FA8, inset -4px -4px 0 #0A1C6E, 0 0 0 2px var(--void);
  transition: none; text-shadow: none;
}
.btn { padding: 13px 30px; min-height: 48px; font: 600 15px/1.5 var(--thai); }
.btn .mono { font: 500 13px/1.4 var(--mono); letter-spacing: .06em; color: var(--cyan); }
.btn--skip:hover, .toggle:hover { background: #1535A0; border-color: transparent; }
/* the default button of the dialog: classic putty face, heavier frame */
.btn--answer { background: var(--plaster); color: var(--void);
  box-shadow: inset 2px 2px 0 #FFF6EA, inset -2px -2px 0 #6F5A45, inset 4px 4px 0 #F3DEC6, inset -4px -4px 0 #B39878, 0 0 0 2px var(--void), 0 0 0 4px var(--ice); }
.btn--answer .mono { color: var(--void); }
.btn--answer:hover { background: #F1D6B8; }
.btn:active, .toggle:active, .toggle[aria-pressed="true"] {
  transform: none; padding-top: 15px; padding-bottom: 11px; background: #0C2270;
  box-shadow: inset 2px 2px 0 #050B33, inset -2px -2px 0 var(--sky), inset 4px 4px 0 #0A1C6E, inset -4px -4px 0 #1B3FA8, 0 0 0 2px var(--void);
}
.btn--answer:active { background: #D9B894;
  box-shadow: inset 2px 2px 0 #6F5A45, inset -2px -2px 0 #FFF6EA, inset 4px 4px 0 #B39878, inset -4px -4px 0 #F3DEC6, 0 0 0 2px var(--void), 0 0 0 4px var(--ice); }
.btn:focus-visible, .toggle:focus-visible { outline: 1px dotted currentColor; outline-offset: -8px; }
.toggle { min-height: 36px; padding: 7px 14px; gap: 10px; color: var(--ice); }
.toggle:active, .toggle[aria-pressed="true"] { padding-top: 9px; padding-bottom: 5px; color: var(--cyan); }
.toggle[aria-pressed="true"]::before { content: ''; width: 8px; height: 8px; background: var(--cyan); box-shadow: 0 0 0 2px var(--void); }
.toggle--sound[aria-pressed="true"]::before { content: none; }
.chrome__tools { gap: 8px; }
.boot__actions { gap: 26px; }

/* window title-bar controls: minimise, maximise, close as tiny raised keys */
.win__ctl { gap: 4px; }
.win__ctl i, .win__ctl i:last-child { width: 18px; height: 16px; border: 0; background-color: var(--deep);
  box-shadow: inset 1px 1px 0 var(--sky), inset -1px -1px 0 #050B33, 0 0 0 1px var(--void);
  background-repeat: no-repeat; }
.win__ctl i:nth-child(1) { background-image: linear-gradient(var(--ice), var(--ice)); background-size: 44% 2px; background-position: 30% 76%; }
.win__ctl i:nth-child(2) { background-image: linear-gradient(var(--ice), var(--ice)), linear-gradient(var(--ice), var(--ice)), linear-gradient(var(--ice), var(--ice)), linear-gradient(var(--ice), var(--ice));
  background-size: 56% 3px, 56% 1px, 1px 50%, 1px 50%; background-position: 50% 24%, 50% 74%, 22% 50%, 78% 50%; }
.win__ctl i:nth-child(3) { background-color: var(--electric);
  background-image: linear-gradient(45deg, transparent 44%, var(--ice) 44%, var(--ice) 56%, transparent 56%), linear-gradient(-45deg, transparent 44%, var(--ice) 44%, var(--ice) 56%, transparent 56%);
  background-size: 9px 9px; background-position: 50% 50%; }
.scene .win__ctl { gap: .45cqw; }
.scene .win__ctl i, .scene .win__ctl i:last-child { width: 1.9cqw; height: 1.7cqw; border-width: 0; }
.scene .win__ctl i:nth-child(3) { background-size: 1cqw 1cqw; }
.host.is-stacked .scene .win__ctl i, .host.is-stacked .scene .win__ctl i:last-child { width: 3.8cqw; height: 3.4cqw; }
.host.is-stacked .scene .win__ctl i:nth-child(3) { background-size: 2cqw 2cqw; }
/* the window frames get the same raised edge */
.win { box-shadow: inset 1px 1px 0 rgba(92, 155, 214, .55), inset -1px -1px 0 #050B33; }
/* host step list behaves like a selected row in a system list */
.host__steps button { padding-left: 10px; padding-right: 10px; }
.host__steps button:hover { background: rgba(16, 43, 130, .45); }
.host__steps button[aria-current="step"] { background: var(--deep); box-shadow: inset 0 0 0 1px var(--cyan); }
.credits a { word-break: break-all; }
@media (max-width: 599px) { .boot__actions { gap: 16px; } .boot__actions .btn { padding-block: 15px; } }
"""
with io.open("css/styles.css", "a", encoding="utf-8", newline="\n") as f:
    f.write(CSS)
print("patched")
