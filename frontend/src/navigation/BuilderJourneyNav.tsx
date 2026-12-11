/** Workflow milestones supplied by BuilderDemo, not assessment outcomes. */
export type BuilderJourneyCompletion = Readonly<{
  propertySelected?: boolean
  propertyFirst?: boolean
  choosingModel?: boolean
  comparingDetached?: boolean
  walkthroughActive?: boolean
  checksAvailable?: boolean
  reviewReadiness?: { total: number; addressed: number; busy: boolean; ready: boolean; targetId?: string }
  model: boolean
  property: boolean
  placement: boolean
  enquiry: boolean
  streets?: boolean
  boundaries?: boolean
  details?: boolean
  purpose?: boolean
  checks?: boolean
  handoff?: 'website' | 'email'
  email?: boolean
  current?: JourneyStep
  mapAvailable?: boolean
}>
export type JourneyStep = 'model' | 'property' | 'scan' | 'placement' | 'streets' | 'boundaries' | 'details' | 'purpose' | 'checks' | 'budget' | 'enquiry' | 'email'

export const emptyBuilderJourneyCompletion: BuilderJourneyCompletion = {
  model: false,
  property: false,
  placement: false,
  enquiry: false,
}

type Step = { key: JourneyStep; label: string; anchor: string }

const steps: readonly Step[] = [
  { key: 'model', label: 'Model', anchor: 'builder-model' },
  { key: 'property', label: 'Property', anchor: 'builder-property' },
  { key: 'scan', label: 'Preliminary property scan', anchor: 'property-scan' },
  { key: 'placement', label: 'Placement', anchor: 'builder-placement' },
  { key: 'streets', label: 'Street edges', anchor: 'placement-action-front' },
  { key: 'boundaries', label: 'Boundaries', anchor: 'placement-action-rear' },
  { key: 'details', label: 'Property details', anchor: 'builder-property-details' },
  { key: 'purpose', label: 'Intended purpose', anchor: 'builder-purpose' },
  { key: 'checks', label: 'Placement checks', anchor: 'builder-quick-checks' },
  { key: 'budget', label: 'Costs & timeline', anchor: 'builder-budget-stage' },
  { key: 'enquiry', label: 'Prepare enquiry', anchor: 'builder-next' },
  { key: 'email', label: 'Contact provider', anchor: 'builder-email' },
]

/** Keep this inside the builder workspace's hidden-but-mounted wrapper. */
export function BuilderJourneyNav({ completion }: { completion: BuilderJourneyCompletion }) {
  if (completion.walkthroughActive) return null
  const stages: { title: string; keys: JourneyStep[] }[] = [
    { title: 'Property', keys: ['property', 'scan'] },
    { title: 'Model', keys: ['model'] },
    { title: 'Placement', keys: ['placement', 'streets', 'boundaries', 'details', 'purpose'] },
    { title: 'Findings', keys: ['checks', 'budget'] },
    { title: 'Enquiry', keys: ['enquiry', 'email'] },
  ]
  if (!completion.propertyFirst) [stages[0], stages[1]] = [stages[1], stages[0]]
  const picking = completion.choosingModel || completion.comparingDetached
  const earlyScan = completion.propertySelected && <a href="#property-scan" aria-current={completion.current === 'scan' ? 'step' : undefined}>Preliminary property scan</a>

  return <aside className="sr-workspace-rail builder-journey-rail">
    <nav aria-label="Prefab model steps">
      <p>{completion.propertyFirst ? 'Property assessment' : 'Prefab model journey'}</p>
      {completion.propertyFirst && !completion.property && <div className="builder-entry-stages">
        <a href="#builder-property" aria-current={completion.current === 'property' || !completion.current && !picking ? 'step' : undefined}>1 · Find property and explore options</a>
        {earlyScan}
        {picking
          ? <a href="#builder-model" aria-current={completion.current === 'model' ? 'step' : undefined}>2 · {completion.comparingDetached ? 'Compare detached plans' : 'Choose a model'}</a>
          : <span>2 · Choose a model</span>}
        {!completion.comparingDetached && <><span>3 · Try a placement</span><span>4 · Findings</span><span>5 · Enquiry</span></>}
      </div>}
      {!completion.propertyFirst && !completion.property && <div className="builder-entry-stages">
        <a href="#builder-model">1 · Change model</a>
        <a href="#builder-property" aria-current={completion.current === 'scan' ? undefined : 'step'}>2 · Find property</a>
        {earlyScan}
        <span>3 · Place unit</span><span>4 · Findings</span><span>5 · Enquiry</span>
      </div>}
      {completion.property && stages.map(({ title, keys }, index) => {
        const active = keys.includes(completion.current ?? 'property')
        const links = steps.filter(step => keys.includes(step.key)).map(({ key, label, anchor }) => {
          const done = key === 'budget' || key === 'scan' ? false : completion[key]
          const current = completion.current === key
          const unavailable = completion.mapAvailable === false && (key === 'streets' || key === 'boundaries' || key === 'checks' || key === 'details')
          return <a key={key} href={`#${anchor}`} aria-current={current ? 'step' : undefined} aria-disabled={unavailable || undefined} onClick={event => { if (unavailable) event.preventDefault() }}>
            {keys.length === 1 && <span className="builder-journey-number" aria-hidden="true">{index + 1}</span>}
            <span className="builder-journey-label">{label}</span>
            <span className={`builder-journey-state${done ? ' is-complete' : ''}`}>
              {done && <span className="builder-journey-check" aria-hidden="true">✓</span>}
              {unavailable ? 'Map unavailable' : done ? key === 'email' ? completion.handoff === 'website' ? 'Website requested' : 'Draft requested' : key === 'checks' || key === 'boundaries' || key === 'details' || key === 'purpose' ? 'Reviewed' : 'Complete' : current ? 'Current step' : key === 'budget' || key === 'scan' ? 'Optional' : 'To do'}
            </span>
          </a>
        })
        return keys.length === 1 ? links : <details key={title} open={active} className="journey-group">
          <summary>{index + 1} · {title}</summary>
          {links}
        </details>
      })}
      <small>Ticks show workflow progress, not passing checks. You submit the provider form or send the email yourself.</small>
      {completion.mapAvailable === false && <small>Map steps need a captured parcel. You can prepare an enquiry with the facts you know.</small>}
      {completion.checksAvailable !== false && completion.reviewReadiness && <section className={`builder-review-readiness${completion.reviewReadiness.ready ? ' is-ready' : ''}`} key={completion.reviewReadiness.ready ? 'ready' : 'pending'} aria-label="Review readiness">
        {completion.reviewReadiness.ready ? <>
          <strong>✓ Review complete</strong>
          <p role="status">You’ve addressed all {completion.reviewReadiness.total} items. Your questions and acknowledged risks are included.</p>
          <a className="builder-readiness-continue" href="#builder-next">Prepare your enquiry →</a>
          <p>Next: review your draft before sending.</p>
          <small>Review complete means ready for discussion; unresolved findings remain.</small>
        </> : <>
          <strong>Review readiness · {completion.reviewReadiness.addressed} of {completion.reviewReadiness.total} addressed</strong>
          <p role="status">{completion.reviewReadiness.busy ? 'Checks updating…' : `${completion.reviewReadiness.total - completion.reviewReadiness.addressed} items still need your attention`}</p>
          {completion.reviewReadiness.targetId && <a href={`#${completion.reviewReadiness.targetId}`}>Review outstanding items →</a>}
          <small>Review completion only. Findings and open questions stay in your enquiry; unresolved conflicts remain conflicts.</small>
        </>}

      </section>}
    </nav>
  </aside>
}
