#!/usr/bin/env python3
"""Prove each seam has a failing-if-broken test.

Breaks one seam at a time, runs the full suite, restores the file, and reports
KILLED (a test went red) or SURVIVED (no test noticed). Exits 1 on a survivor
or a seam whose source text no longer matches.

Usage, from the repo root with a clean git tree:
    python3 scripts/seam-mutation.py [text to filter seam names]

Add a row to SEAMS for every new component behaviour. If the run is killed
midway, `git status` shows the one file left broken: restore that file.
"""
import json, os, subprocess, sys

# (seam, file, exact source text, broken replacement); first match is replaced
SEAMS = [
    ("Button click/loading guard","src/Button.svelte","if (isLoading) {","if (false) {"),
    ("Button link mode","src/Button.svelte","{#if href && !disabled}","{#if false}"),
    ("Button native forwarding","src/Button.svelte","  {...rest}\n>",">"),
    ("IconButton accessible name","src/IconButton.svelte","aria-label={label}",""),
    ("IconButton loading guard","src/IconButton.svelte","if (isLoading) {","if (false) {"),
    ("TextInput bind:value","src/TextInput.svelte","value = $bindable('')","value = ''"),
    ("TextInput IME-safe Enter","src/TextInput.svelte","if (e.isComposing || e.keyCode === 229) return;",""),
    ("TextInput clear","src/TextInput.svelte","onchange?.('');",""),
    ("TextInput error/description ARIA","src/TextInput.svelte","aria-describedby={describedBy}",""),
    ("TextArea bind:value","src/TextArea.svelte","value = $bindable('')","value = ''"),
    ("TextArea grapheme counter","src/TextArea.svelte","return [...seg.segment(s)].length;","return s.length;"),
    ("Switch bind:checked","src/Switch.svelte","checked = $bindable(false)","checked = false"),
    ("CheckboxInput bind:checked","src/CheckboxInput.svelte","checked = $bindable(false)","checked = false"),
    ("CheckboxInput read-only/loading guard","src/CheckboxInput.svelte","if (isReadOnly || isLoading) {","if (false) {"),
    ("RadioList bind:value","src/RadioList.svelte","value = $bindable('')","value = ''"),
    ("RadioList unique group name","src/RadioList.svelte","name ?? `${uid}-name`","name ?? 'radio'"),
    ("Selector bind:value","src/Selector.svelte","value = $bindable(null)","value = null"),
    ("Selector keyboard nav","src/Selector.svelte","(i + dir + enabled.length)","(i + enabled.length)"),
    ("Selector search filter","src/Selector.svelte","if (!hasSearch || !query) return flat;","return flat;"),
    ("Selector form value","src/Selector.svelte","{#if name}<input","{#if false}<input"),
    ("Selector disabled option click","src/Selector.svelte","if (!item.opt.disabled) select","select"),
    ("Selector read-only/disabled guard","src/Selector.svelte","if (isDisabled || isReadOnly) return;",""),
    ("Tabs bind:value","src/Tabs.svelte","value = $bindable('')","value = ''"),
    ("Tabs keyboard nav","src/Tabs.svelte","(currentIdx + 1)","(currentIdx + 0)"),
    ("Tabs disabled guard","src/Tabs.svelte","if (!tab || tab.disabled) return;","if (!tab) return;"),
    ("Dialog bind:open","src/Dialog.svelte","open = $bindable(false)","open = false"),
    ("Dialog native open (showModal)","src/Dialog.svelte","dlg.showModal();",";"),
    ("Dialog Esc/native close sync","src/Dialog.svelte","onclose={handleClose}",""),
    ("Dialog backdrop close","src/Dialog.svelte","if (!inside) setOpen(false);",""),
    ("Dialog no-showModal fallback","src/Dialog.svelte","else dlg.setAttribute('open', '');",""),
    ("Toast bind:open","src/Toast.svelte","open = $bindable(true)","open = true"),
    ("Toast auto-hide","src/Toast.svelte","if (!open || !autoHide) return;","return;"),
    ("Toast role by type","src/Toast.svelte","type === 'error' ? 'alert' : 'status'","'status'"),
    ("Tooltip delay/show","src/Tooltip.svelte","setOpen(true), delay","setOpen(true), 0"),
    ("Tooltip focus trigger","src/Tooltip.svelte","onfocusin={scheduleShow}",""),
    ("Tooltip Escape","src/Tooltip.svelte","if (e.key === 'Escape')","if (false)"),
    ("Tooltip placement/alignment","src/Tooltip.svelte","--align-{alignment}","--align-center"),
    ("Field label association","src/Field.svelte","for={inputId}",""),
    ("Field id overrides","src/Field.svelte","descriptionID ?? ",""),
    ("FormLayout layout/gap","src/FormLayout.svelte","gap * 0.25","gap * 0.5"),
    ("Card padding scale","src/Card.svelte","padding * 0.25","padding * 0.5"),
    ("Badge variant","src/Badge.svelte","ax-badge--{variant}","ax-badge--neutral"),
    ("Theme scope attribute","src/Theme.svelte","data-astryx-theme={theme}",'data-astryx-theme="dawn"'),
    ("Config defaults","src/options.ts","autoHideDuration: 5000","autoHideDuration: 4000"),
    ("CSS input precedence","src/options.ts","explicit !== undefined && explicit !== ''","false"),
    ("Package exports","src/index.ts","export { default as Badge } from './Badge.svelte';\n",""),
    ("dist freshness","dist/Toast.svelte","'manual')}","'auto')}"),
    ("Theme CSS generation","scripts/build-themes.mjs","provenance + readFileSync(src, 'utf8')","provenance"),
    ("SSR hook / server render","scripts/svelte-node-hooks.mjs","filename, generate: 'server' }","filename, generate: 'client' }"),
    ("SSR-safe dist","dist/Card.svelte","<script lang=\"ts\">","<script lang=\"ts\">\n  window.name;"),
    ("Visually-hidden class","src/TextInput.svelte","class:ax-visually-hidden={isLabelHidden}",""),
    ("Reduced motion (Dialog)","src/Dialog.svelte","@media (prefers-reduced-motion: reduce)","@media (min-width: 99999px)"),
    ("Reduced motion (Button)","src/Button.svelte","@media (prefers-reduced-motion: reduce)","@media (min-width: 99999px)"),
    ("Focus ring (Dialog close)","src/Dialog.svelte",".ax-dialog__close:focus-visible",".ax-dialog__close:target"),
    ("Focus ring (Selector)","src/Selector.svelte",".ax-selector__trigger:focus-visible { outline: 2px solid",".ax-selector__trigger:focus-visible { outline: 0 none"),
    ("Class passthrough (Card)","src/Card.svelte","{className}",""),
]


def failures():
    p = subprocess.run(["npx", "vitest", "run", "--reporter=json"], capture_output=True, text=True)
    report = json.loads(p.stdout[p.stdout.index("{"):])
    out = []
    for suite in report["testResults"]:
        name = os.path.basename(suite["name"])
        red = [(name, a["fullName"]) for a in suite["assertionResults"] if a["status"] == "failed"]
        if suite["status"] == "failed" and not red:
            red = [(name, "(suite error)")]
        out += red
    return out


def main():
    if subprocess.run(["git", "status", "--porcelain"], capture_output=True, text=True).stdout.strip():
        sys.exit("git tree is not clean: commit first, this script edits files in place")
    if failures():
        sys.exit("baseline suite is red: fix that first")
    want = sys.argv[1].lower() if len(sys.argv) > 1 else ""
    bad = 0
    for seam, path, old, new in SEAMS:
        if want not in seam.lower():
            continue
        with open(path) as f:
            source = f.read()
        if old not in source:
            print(f"NO MATCH  {seam}: update its row", flush=True)
            bad += 1
            continue
        try:
            with open(path, "w") as f:
                f.write(source.replace(old, new, 1))
            red = failures()
        finally:
            with open(path, "w") as f:
                f.write(source)
            # tokens.test.ts regenerates these from the (broken) generator
            subprocess.run(["git", "checkout", "-q", "--", "dist/themes"], check=True)
        # Any src/ edit makes dist/ stale, so only a behaviour test counts.
        red = [r for r in red if not (path.startswith("src/") and r[0] == "dist-freshness.test.ts")]
        bad += not red
        print(f"{'KILLED  ' if red else 'SURVIVED'}  {seam}: {red[0] if red else '-'}", flush=True)
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
