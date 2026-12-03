import { Fragment, useEffect, useRef } from 'react'
import { X, BookOpen, Keyboard } from 'lucide-react'
import { useStore } from '../state/store'
import { MOD } from '../state/actions'
import { useDialogFocus } from './controls'

// Inline markup: **bold** and [[key]] for a keyboard key.
function Rich({ text }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[\[[^\]]+\]\])/g)
  return parts.map((p, i) => {
    if (p.startsWith('**')) return <strong key={i}>{p.slice(2, -2)}</strong>
    if (p.startsWith('[[')) return <kbd key={i} className="kbd">{p.slice(2, -2)}</kbd>
    return <Fragment key={i}>{p}</Fragment>
  })
}

const GUIDE_SECTIONS = [
  {
    title: 'Stand & items',
    points: [
      'Click empty floor to set **stand size**, **type** (Island, Peninsula, Corner, Inline), colours, and grid snapping.',
      '**Drag** items from the catalogue onto the floor, or **click** to drop at the next free spot. Use **New custom item** for unlisted boxes.',
      'Select an item to move, rotate, resize lightboxes (1–4 m), or change finish colour.',
    ],
  },
  {
    title: 'Artwork',
    points: [
      'Upload in the inspector or **drop a file straight onto an item** in 3D (PNG, JPG, WebP, or PDF page 1).',
      'Sizes under each slot show the **visible print area in mm**; artwork is cropped to fill.',
      'Double-sided items include **Use front on back**; check progress in the **Materials** tab.',
    ],
  },
  {
    title: 'Views, export & files',
    points: [
      'Orbit with left-drag, pan with right-drag, zoom with scroll, or jump to views with [[1]]–[[5]]. Walls between camera and stand cut away automatically.',
      'Use **Export mockup** ([[MOD+E]]) for a client PDF (cover, views, floor plan, artwork checklist, BOM) or high-res PNGs.',
      'Your layout **autosaves** in this browser; save an **.exposcene** file ([[MOD+S]]) to archive or share.',
    ],
  },
]

const SHORTCUTS = [
  ['Camera', [
    ['Orbit / Pan / Zoom', 'Left-drag / Right-drag / Scroll'],
    ['Preset views', '[[1]] – [[5]]'],
  ]],
  ['Items', [
    ['Nudge', 'Arrow keys ([[Shift]] = 1 cm)'],
    ['Rotate 45°', '[[R]] / [[Shift+R]]'],
    ['Duplicate / Delete', `[[${MOD}+D]] / [[Delete]]`],
    ['Deselect / cancel', '[[Esc]]'],
  ]],
  ['Layout', [
    ['Undo / Redo', `[[${MOD}+Z]] / [[${MOD}+Shift+Z]]`],
    ['Save / Open', `[[${MOD}+S]] / [[${MOD}+O]]`],
    ['Export mockup', `[[${MOD}+E]]`],
    ['Shortcuts', '[[?]]'],
  ]],
]

export default function HelpDialog() {
  const open = useStore((s) => s.helpOpen)
  const topicKey = useStore((s) => s.helpTopic)
  const setHelpOpen = useStore((s) => s.setHelpOpen)
  const body = useRef()
  const close = () => setHelpOpen(false)
  const dialogRef = useDialogFocus(open, close)

  const tab = topicKey === 'shortcuts' ? 'shortcuts' : 'start'
  useEffect(() => { body.current?.scrollTo(0, 0) }, [tab, open])

  if (!open) return null

  return (
    <div className="modal-backdrop" onPointerDown={(e) => e.target === e.currentTarget && close()}>
      <div ref={dialogRef} className="modal help-modal" role="dialog" aria-modal="true" aria-labelledby="help-title" tabIndex={-1}>
        <div className="modal-head">
          <div>
            <h2 id="help-title">Help</h2>
            <p>Quick guide and keyboard shortcuts.</p>
          </div>
          <button type="button" className="icon-btn" onClick={close} aria-label="Close"><X size={18} /></button>
        </div>

        <div className="tabs help-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'start'} className={`tab${tab === 'start' ? ' on' : ''}`} onClick={() => setHelpOpen(true, 'start')}>
            <BookOpen size={14} /> Guide
          </button>
          <button type="button" role="tab" aria-selected={tab === 'shortcuts'} className={`tab${tab === 'shortcuts' ? ' on' : ''}`} onClick={() => setHelpOpen(true, 'shortcuts')}>
            <Keyboard size={14} /> Shortcuts
          </button>
        </div>

        <div className="help-body" ref={body}>
          {tab === 'start' ? (
            <div className="help-article">
              {GUIDE_SECTIONS.map((s) => (
                <section key={s.title} className="help-section">
                  <h3>{s.title}</h3>
                  <ul className="help-points">
                    {s.points.map((l) => <li key={l}><Rich text={l.replaceAll('MOD', MOD)} /></li>)}
                  </ul>
                </section>
              ))}
            </div>
          ) : (
            <div className="help-article">
              {SHORTCUTS.map(([group, rows]) => (
                <section key={group} className="help-section">
                  <h3>{group}</h3>
                  {rows.map(([what, how]) => (
                    <div className="bom-row" key={what}>
                      <span className="bom-sub">{what}</span>
                      <span className="help-keys"><Rich text={how} /></span>
                    </div>
                  ))}
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
