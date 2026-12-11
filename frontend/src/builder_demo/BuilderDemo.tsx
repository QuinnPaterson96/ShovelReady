import { calculateRental, defaultMarket, rentalForProperty, rentalEvidence, withRentalReport, type RentalDraft } from '../rental_scenario/model'
import { ProjectTimelineSummary, ProjectTimelineDetail } from '../project_timeline/ProjectTimeline'
import { calculateTimeline, emptyTimeline, firstYearIncome, timelineContextKey, withTimelineReport, type TimelineContext, type TimelineDraft } from '../project_timeline/model'
import { focusAssessmentField, type AssessmentEntry, type AssessmentLanding } from '../navigation/assessmentEntry'
import { buildingClearanceMove } from './buildingMove'
import { useWalkthrough, walkthroughProgress } from './walkthrough'
import { FloatingNext, PlaybackLayout } from '../FloatingNext'
import { findingAcknowledgementKey } from './journeyState'
import { housePlanNote, enquiryUseQualification, manufacturerDocument, placementConcerns, boundaryObservations, additionalObservation, conditionalObservation, assumptionsDescription, type EnquiryInput } from './manufacturer'
import { EvidenceAtFooter } from '../EvidenceAtFooter'
import { EnquiryRecovery } from './EnquiryRecovery'
import { TitleReferenceEditor, titleReferenceSection, titleReferenceTarget, titleParcelMatch, type TitleReference } from './TitleReference'
import { projectionPilotModel } from '../plan_projections/PlanProjections'
import { PropertyScan, usePropertyScan, type PropertyScanResult } from '../conditional_screening/PropertyScan'
import { suggestedSewerQuestion, sewerReport } from '../conditional_screening/SewerService'
import { StepInfo } from '../StepInfo'
import { AdditionalInputs } from '../conditional_screening/AdditionalInputs'
import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { SiteDiscovery } from '../site_discovery/SiteDiscovery'
import { MunicipalityCoverage } from '../municipality_coverage/MunicipalityCoverage'
import { useWaterfrontPrefill, answerWaterfront, toggleWaterfront } from '../zoning_site_assumptions/useWaterfrontPrefill'
import type { WaterfrontSelection } from '../zoning_site_assumptions/model'
import { useStreetPrefill } from '../zoning_site_assumptions/useStreetPrefill'
import { hasVictoriaCoverage, ruleProfile, municipalityFromProperty, municipalitySummary, savedExampleMunicipality, type MunicipalityContext } from '../municipality_coverage/model'
import { MunicipalInputs } from '../municipal_rules/MunicipalInputs'
import { invalidMunicipalInput, municipalInputs, municipalRequest, municipalSummary, parseMunicipalResult, supports, withMunicipalReport, type MunicipalDraft, type MunicipalResult } from '../municipal_rules/model'
import type { Confirmed } from '../site_discovery/flow'
import { SelectedProperty } from '../site_discovery/SelectedProperty'
import { parcelRecord } from '../site_discovery/parcelComparison'
import { ReplacementPlans } from '../replacement/ReplacementPlans'
import { PropertyOptions, type HousePlan } from './PropertyOptions'
import { usePropertyOpportunity } from '../municipal_rules/propertyOpportunity'
import { placementCase } from '../site_discovery/placement'
import { ManualSiteInput } from '../manual_site/ManualSiteInput'
import type { ManualSiteOutput } from '../manual_site/model'
import { measurementWithUnit } from '../measurements'
import type { CatalogueModel } from '../model_catalogue/model'
import { defaultJourneyModel, historicalModel300, historicalModelNote, journeyCatalogue, modelSnapshot, modelContact, modelProjectSettings, modelMeasure } from '../model_catalogue/demo'
import { PriceTiming, priceSummary, priceTimingParagraphs } from '../model_catalogue/PriceTiming'
import { CopyableRecord, publicSourceUrl, readableDate, TechnicalDetails } from '../ReadableProvenance'
import { SitePreparation } from '../site_preparations/SitePreparation'
import { emptySiteInput, type SiteInputDraft, type SitePreparationSelection } from '../site_preparations/types'
import OccupiedLots, { type OccupiedMeasurement } from '../occupied_lots/OccupiedLots'
import type { SuggestionContext } from '../placement_suggestion/usePlacementSuggestion'
import { setbackGuideKey } from '../setback_overlays/geometry'
import { overlapFinding } from '../occupied_lots/observations'
import { HeightView } from './height_view/HeightView'
import { ModelImage } from './model_image/ModelImage'
import { ExampleProperty } from './ExampleProperty'
import { IntendedUseControl, applyIntendedUse } from './intendedUse'
import { useRetainedResult } from '../conditional_screening/resultRetention'
import { demoEnquiryAnswers, movedExamplePosition, initialExamplePosition, exampleCase, exampleSourcePage } from './example'
import { SiteAssumptionsEditor } from '../zoning_site_assumptions/SiteAssumptions'
import { ordinaryFourEdgeBoundary, type StreetAdjacency, type BoundaryMapMode, type SiteAssumptions } from '../zoning_site_assumptions/model'
import type { BoundaryMapInteraction } from '../zoning_site_assumptions/BoundaryMapTools'
import { ConditionalScreen } from '../conditional_screening/ConditionalScreen'
import { ProjectDetails } from '../conditional_screening/ProjectDetails'
import { applyMappedZoning, resetMunicipalProjectSettings, withFloorAreaBasis } from '../conditional_screening/projectSettings'
import type { ProjectSettings } from '../conditional_screening/projectSettings'
import { parseZoningLookup, selectedParcelRef, zoningProjection, type ZoningLookup } from '../conditional_screening/victoriaZoning'
import { PlacementScenarios } from '../conditional_screening/PlacementScenarios'
import { FindingResolutions, HomeownerSummary, statusLabels, summaryFindings } from '../conditional_screening/HomeownerSummary'
import { homeownerSummary } from '../conditional_screening/victoriaSummaryAdapter'
import { geometryFinding } from '../conditional_screening/geometrySummary'
import { focusSummaryTarget } from '../conditional_screening/summaryNavigation'
import { parseScenarioResult, type ScenarioRequest, type ScenarioResult } from '../conditional_screening/scenarios'
import { currentPlacementRevision, expectedPropertyRevision, propertyGeometryRevision, type Pathway, type ScreeningRequest, type ScreeningResult } from '../conditional_screening/model'
import { EnquiryPreview, withPlacementSketch, emailDraftUrl, enquiryEmailBody, enquiryMarkdown, enquiryPlainText, exportFailureMessage,  validRecipient, type EnquiryDocument } from './enquiry'
import { preparationChecklist } from './manufacturer'
import { EnquirySaveOptions } from './EnquirySaveOptions'
import type { AlternativeDraft, RetainedPlacementDraft } from './retainedAlternatives'
import { AlternativeComparison, type ComparisonAlternative } from './AlternativeComparison'
import { ProjectEconomicsDetail, ProjectEconomicsSummary, type RentalInterest } from '../project_budget/ProjectEconomics'
import { calculateEconomics, economicsBudget, economicsBudgetChange, emptyEconomicsBudget, paybackText } from '../project_budget/economics'
import type { BudgetDraft, Context as BudgetContext } from '../project_budget/contract'
import { budgetEvidence, budgetSummary, calculateBudget, reconcile } from '../project_budget/pipeline'
import { victoriaBuildingPermitReference } from '../project_budget/victoriaFee'
import { placementDrawing, renderDrawing, renderEnquiryPdf, downloadFile, attachedEmail, enquiryPackageFiles, type DrawingAssets } from './placementExport'

const economicsHash = '#builder-economics-estimate'
const timelineHash = '#builder-timeline-estimate'
type TimelineReturnPoint = { trigger: HTMLElement; scroll: number; fromEconomics: boolean }
// Preserve the legacy export field for clients of the enquiry contract.
const budget = ''

const modelValues = (model: CatalogueModel) => {
  const measurement = (name: string) => modelMeasure(model, name)
  const original = (name: string) => measurement(name)?.quantity?.original_text ?? 'unknown'
  const metres = (name: string) => measurement(name)?.quantity?.unit === 'm' ? measurementWithUnit(measurement(name)!.quantity!.value, 'length') : 'unknown'
  return { measurement, original, metres }
}
function ModelFootprint({ model }: { model: CatalogueModel }) {
  const { measurement, original } = modelValues(model)
  const dimension = (name: string) => {
    const quantity = measurement(name)?.quantity
    return quantity?.unit === 'm' ? Number(quantity.value) : 0
  }
  const width = dimension('nominal_exterior_width')
  const depth = dimension('nominal_exterior_depth')
  const price = model.prices?.find(item => item.scope !== 'provider' && item.amount)
  return <div className="model-footprint" aria-live="polite">
    {width > 0 && depth > 0 && <svg viewBox="0 0 160 112" aria-hidden="true">
      <defs><pattern id="metre-grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="var(--border)" /></pattern></defs>
      <rect width="160" height="112" fill="url(#metre-grid)" />
      <rect x={80 - width * 5} y={56 - depth * 5} width={width * 10} height={depth * 10} fill="var(--copper)" fillOpacity=".25" stroke="var(--copper)" strokeWidth="2" />
    </svg>}
    <div><h3>{model.name}</h3>
      <p>{original('nominal_exterior_width')} × {original('nominal_exterior_depth')} exterior{width > 0 && depth > 0 && ' · 1 m grid'}</p>
      <strong>{price ? priceSummary(price) : 'Ask the provider for pricing'}</strong>
      {price?.configuration && <p>{price.configuration}</p>}
      <p className="metadata">Unreviewed · check what the price includes</p>
      <a href={model.model_id === historicalModel300.model_id ? 'https://www.auxbox.ca/model-overview' : model.provider_url} target="_blank" rel="noreferrer">View {model.provider} photos ↗</a>
    </div>
  </div>
}
const fact = (value: string | number | null) => value === null || value === '' ? 'unknown' : String(value)
const field = (value: string) => value.trim() || 'unknown'

export function screeningDocument(selection: SitePreparationSelection | null, input: EnquiryInput, measured: OccupiedMeasurement | null, exampleImported = false, live: Confirmed | null = null, manual: ManualSiteOutput | null = null, savedExample = false, foundationAllowanceM: string | null = null,
  conditional: ScreeningResult | null = null, siteAssumptions: SiteAssumptions | null = null, pathway: Pathway | null = null, scenarios: ScenarioResult | null = null, settings: ProjectSettings | null = null, scan: PropertyScanResult | null = null, model: CatalogueModel = historicalModel300) {
  // Human-facing report uses applicable scope; complete hypothetical responses
  // remain in the separate technical evidence, never current planning findings.
  if (pathway && pathway.proposed_use !== 'garden_suite') { conditional = null; scenarios = null }
  const { original, metres } = modelValues(model)
  const houseNote = housePlanNote(input.housePlan)
  const source = model.sources[0]
  const candidate = selection?.candidate
  const p = measured?.result.input.placement
  const checks = measured?.result.checks ?? []
  const containment = checks.find(check => check.kind === 'containment')
  const overlaps = checks.filter(check => check.kind === 'building_overlap')
  const boundary = checks.find(check => check.kind === 'parcel_boundary_distance')
  const observed = (check: typeof containment) => check?.status === 'observed'
  const complete = measured ? overlapFinding(measured.site, measured.result).complete : false
  const overlapText = complete && overlaps.length && overlaps.every(observed)
    ? overlaps.some(check => check.relation === 'positive_area_overlap' || check.relation === 'touches')
      ? 'A captured roofline intersects or touches this nominal rectangle.'
      : 'No overlap with the captured rooflines was observed; other obstructions remain unknown.'
    : 'Captured roofline overlap remains unresolved.'
  const clearanceText = checks.filter(check => check.kind === 'requirement').map(check => {
    const label = check.id === 'requirement:user-parcel-minimum' ? 'Parcel boundary' : check.id === 'requirement:user-roofline-minimum' || check.id === 'requirement:user-building-minimum' ? 'Nearest captured roofline' : 'Clearance target'
    const outcome = check.comparison === 'shortfall' && check.margin_m !== null ? `shortfall ${measurementWithUnit(Math.abs(check.margin_m), 'length')}` : check.comparison === 'meets' ? 'meets the supplied target' : 'comparison unresolved'
    return `${label}: ${outcome}; measured ${measurementWithUnit(check.distance_m, 'length')}. ${check.id.startsWith('requirement:user-') ? 'User assumption, not a legal setback.' : 'Source-derived comparison; applicability requires review.'}`
  }).join(' ')
  const subsetCount = (status: import('../conditional_screening/model').ScreeningStatus) => conditional?.checks.filter(check => check.status === status).length ?? 0
  const conditionalSummary = input.municipalResult ? input.municipalResult.scope + ' Current findings and sources are in Local planning comparisons below.' : input.localComparisonsAvailable === false ? 'No municipal rules were evaluated for this site.' : pathway && pathway.proposed_use !== 'garden_suite'
    ? 'Garden-suite applicability is unresolved for the selected use. The retained candidate-rule details below are hypothetical investigation prompts, not applicable passes or an overall result. Use the overall placement summary for physical concerns and open questions.'
    : conditional
    ? `Candidate Victoria garden-suite comparison for this supplied placement: ${subsetCount('meets_under_assumptions')} checks meet under stated assumptions; ${subsetCount('apparent_conflict_under_assumptions') ? `${subsetCount('apparent_conflict_under_assumptions')} concern${subsetCount('apparent_conflict_under_assumptions') === 1 ? '' : 's'} in this subset;` : `no concerns identified in the supplied-facts comparisons;`} ${subsetCount('needs_information')} need information; ${subsetCount('unsupported')} outside scope. Candidate source/currentness and site facts remain unreviewed; no approval or complete bylaw review.`
    : 'Conditional zoning findings are not current for these inputs. No legal compatibility conclusion is available.'
  const scenarioSummary = scenarios
    ? `Side, rear and street-side boundary comparison: ${scenarios.status === 'bounded_pass' ? 'mapped gaps meet the candidate distances' : scenarios.status === 'apparent_conflict' ? 'candidate distance concerns remain' : scenarios.status === 'clarify' ? 'the result depends on boundary classification' : 'not assessed'}. This subset excludes front distance, rear-yard location/share and height/area; those results are listed separately. Source: ${[...new Set(scenarios.sources.map(item => `${item.provider}, ${item.record_label}, captured ${readableDate(item.capture_date)}, ${item.review_status}; ${item.url}`))].join(' ')}`
    : 'No current approximate boundary comparison for this placement.'
  const conditionalCheckDetails = conditional?.checks.map(check => conditionalObservation(check)) ?? []
  const sourceCaveat = conditional?.checks[0]?.rule.source.currentness_limitations.join(' ') ?? ''
  const mappedSource = settings?.evidence.confirmed_zone.source
  const settingSourceSummary = mappedSource ? ` Mapped zoning observation: ${mappedSource.provider}, ${mappedSource.record_label}, ${mappedSource.locator}, captured ${readableDate(mappedSource.capture_date)}, ${mappedSource.review_status}; ${mappedSource.url}.` : ''
  const planningSummary = boundaryObservations(scenarios, siteAssumptions)
  const assumptionsSummary = input.localComparisonsAvailable === false ? 'Physical observations and entered project facts remain available separately.' : assumptionsDescription(input, siteAssumptions, pathway, settings) + settingSourceSummary
  const lines = [
    `UNSENT DRAFT · ${model.name} enquiry for preliminary investigation`,
    `Prepared independently with ShovelReady; no affiliation with or contact to ${model.provider}.`,
    `Design: ${model.provider} ${model.name}; public page captured ${readableDate(source?.captured_at)}; unreviewed; manufacturer revision ${model.source_revision ?? 'unknown'}. Nominal exterior ${original('nominal_exterior_width')} × ${original('nominal_exterior_depth')} (${metres('nominal_exterior_width')} × ${metres('nominal_exterior_depth')}). Advertised exterior height ${original('advertised_overall_height')}; regulatory installed height and datum unknown. Source: ${model.provider_url}.${model.model_id === historicalModel300.model_id ? ` ${historicalModelNote}` : ''}`,
    savedExample ? `Example property / saved data: ${exampleCase.label}; City of Victoria ${exampleCase.site.parcel.source.record_label}; captured ${readableDate(exampleCase.site.parcel.source.capture_date)}; ${exampleCase.site.parcel.source.review_status}. Parcel source: ${exampleSourcePage(exampleCase.site.parcel.source.reference)} (${exampleCase.site.parcel.source.record_label}). Roofline source: ${exampleSourcePage(exampleCase.site.buildings[0]?.source.reference ?? null)} (${exampleCase.site.buildings[0]?.source.record_label ?? 'record unavailable'}). Contains information licensed under the Open Government Licence – City of Victoria: https://opendata.victoria.ca/pages/open-data-licence. Full source record links are in the technical evidence export. This is not the sender's property or a verified address.` :
    live ? `Site lead: ${live.address.label}; ${live.parcel.label}. ${live.schema_version === 'site-discovery.selected.v1' ? 'Source-selected municipal observation; identity, ownership and legal boundaries are not confirmed' : 'User-confirmed municipal observation'}; source join and parcel identity remain unreviewed. ${live.observation.source.provider}, captured ${readableDate(live.observation.source.capturedAt)}. Source: ${publicSourceUrl(live.observation.source.url) ?? 'source link unavailable'}. ${live.observation.issues.join(' ')}` :
      manual ? `User-supplied site: ${field(manual.facts.address)}; stated area ${measurementWithUnit(manual.facts.statedAreaM2, 'area')}; notes ${field(manual.facts.notes)}. Approximate local sketch only, with no verified address, survey position or orientation.` :
      `Site lead: ${candidate ? 'City of Victoria retained parcel observation' : 'manual facts without a matched parcel'}. Source address ${candidate ? fact(candidate.address.value) : 'unknown'}; manual address ${fact(selection?.manual.address.value ?? null)}; manual approximate area ${measurementWithUnit(selection?.manual.lot_area_m2.value, 'area')}. Manual notes: ${fact(selection?.manual.notes.value ?? null)}. Manual entries are unverified and separate from source observations. Exact parcel identifiers remain in technical evidence.`,
    ...(candidate ? [`Parcel source: City of Victoria; captured ${readableDate(candidate.pid.evidence.captured_at)}; ${candidate.pid.evidence.review_status}; ${publicSourceUrl(candidate.pid.evidence.source_url) ?? 'source link unavailable'}.`] : []),
    `${houseNote ? `${houseNote} ` : ''}Use: ${field(input.intendedUse)}.${input.useNote?.trim() ? ` Project note: ${input.useNote.trim()}` : ''} Timing: ${field(input.timing)}. Budget, if shared: ${field(input.budget)}.`,
    `Access and crane questions/known facts: ${field(input.access)}. Utility/services questions/known facts: ${field(input.services)}.`,
    measured && p ? `${savedExample ? `Illustrative placement on the saved example ${measured.site.label}` : live ? `Placement on the selected source property ${measured.site.label}` : `Optional, separately imported retained example ${measured.site.label} (not linked to the site lead)`}: nominal rectangle ${measurementWithUnit(p.width_m, 'length')} × ${measurementWithUnit(p.depth_m, 'length')} (width ${measured.widthOrigin === 'catalogue' ? 'catalogue nominal' : 'user edited'}; depth ${measured.depthOrigin === 'catalogue' ? 'catalogue nominal' : 'user edited'}), rotation ${Number(p.angle_degrees.toFixed(2))}°. ${observed(containment) ? containment?.relation === 'contained' ? 'The rectangle lies inside the mapped parcel.' : containment?.relation === 'outside' ? 'Part of the rectangle lies outside the mapped parcel.' : 'The rectangle touches the mapped parcel boundary.' : 'Parcel containment unresolved.'} ${overlapText} ${observed(boundary) && boundary?.distance_m != null ? `Observed parcel boundary distance ${measurementWithUnit(boundary.distance_m, 'length')}.` : 'Parcel boundary distance unresolved.'} Captured ${readableDate(measured.site.site.parcel.source.capture_date)}; ${measured.site.site.parcel.source.review_status}; approximate captured geometry only.`
      : manual?.assessment ? `Measured user sketch: tested user-supplied rectangle ${measurementWithUnit(manual.assessment.input.placement.width_m, 'length')} × ${measurementWithUnit(manual.assessment.input.placement.depth_m, 'length')}; edits may differ from the model dimensions above. ${manual.assessment.checks.filter(c => c.status === 'observed').map(c => `${c.kind.replace(/_/g, ' ')}: ${c.relation?.replace(/_/g, ' ') ?? measurementWithUnit(c.distance_m, 'length')}`).join('; ')}. Obstruction coverage remains partial or unknown; no zoning or site fit assessed.`
      : savedExample ? 'Saved example placement has no current measurement; measure again after edits. Zoning remains unassessed.'
      : live || manual?.site ? 'No current placement measurement. Position the footprint and measure again after edits. Zoning remains unassessed.'
      : `${exampleImported ? 'Imported example has no current measurement; remeasure after edits. ' : ''}Geometry and zoning unassessed for this site. An address or area does not define a usable parcel shape.`,
    `Foundation scenario allowance: ${foundationAllowanceM === null ? 'not supplied' : measurementWithUnit(foundationAllowanceM, 'length') + ' planning assumption (default or edited)'}. This allowance is used only in the labelled preliminary height estimate; installed height remains unverified.`,
    `Provider service/installation: ${model.service_area_note} ${model.installation_note}`,
    `Questions: Please confirm the current controlled ${model.name} drawing/revision, installed envelope and height datum; roof projections and site clearances; local delivery/crane access, foundation and utility requirements; and what site information you need before discussing this property.`,
    'Legal lot lines, building walls and roles, other obstructions, zoning and setbacks, installed height and datum, current controlled provider dimensions, access and services remain unresolved.',
    'Planning feasibility remains unconfirmed. Manufacturer drawings, property confirmation and City or professional review are separate next steps.',
  ]
  const offset = candidate ? 1 : 0
  return {
    kind: 'screening',
    title: `${model.name} supporting screening report`,
    question: ['Preliminary supplied-placement screening; source observations and candidate rules remain unreviewed.', enquiryUseQualification(input.intendedUse, pathway?.proposed_use, input.localComparisonsAvailable), 'Exact values and complete identifiers are retained in the accompanying technical evidence.'].filter(Boolean).join(' '),
    example: savedExample,
    sections: [
      { heading: 'Overall account', paragraphs: [placementConcerns(measured, conditional, scenarios).length ? 'Unresolved concerns are present across the included checks; see the concerns below. Passing a narrower subset does not resolve them.' : !measured && !conditional && !scenarios ? 'No current geometry or screening results supplied; no placement conclusion is available.' : 'No concerns identified in the included checks; missing information and unsupported conditions remain unresolved.', ...placementConcerns(measured, conditional, scenarios), 'Mapped estimates and supplied measurements have different bases. None establishes legal feasibility.'], emailSummary: '' },
      ...(planningSummary.length ? [{ heading: 'Boundary planning assumptions', paragraphs: planningSummary, emailSummary: planningSummary.join(' ') }] : []),
      ...(scenarios?.additional_checks?.length ? [{ heading: 'Additional scouting checks', paragraphs: scenarios.additional_checks.map(check => `${additionalObservation(check)} Source: ${check.source.provider}, ${check.source.record_label}, ${check.source.review_status}; ${check.source.url} (${check.source.locator}).`), emailSummary: scenarios.additional_checks.map(check => `${check.label}: ${statusLabels[check.status]}. ${check.detail}`).join(' ') }] : []),
      ...(scan ? [{ heading: 'Preliminary property scan', paragraphs: [...scan.findings.map(row => `${row.label}: ${row.status === 'probably_clear' ? 'no matching records found in this searched dataset' : row.status === 'review' ? 'records need review' : 'unknown'}. ${row.status === 'probably_clear' ? 'This does not establish absence of restrictions.' : row.detail}${row.source ? ` Source: ${row.source.provider}, ${row.source.record_label}, captured ${row.source.captured_at_utc.slice(0, 10)}, unreviewed; ${row.source.source_url.split('?')[0]}.` : ''}`), ...scan.limitations], emailSummary: scan.findings.map(row => `${row.label}: ${row.status === 'probably_clear' ? 'Likely fine in searched scope' : row.status === 'review' ? 'Needs review' : 'Unknown'}.`).join(' ') + ' Permit documents, title, projections and utility capacity still need review.' }] : []),
      ...(scan?.sewer !== undefined || input.sewerScanFailed ? [sewerReport(scan?.sewer ?? null)] : []),

      { heading: 'Price & timing', paragraphs: priceTimingParagraphs(model), emailSummary: priceTimingParagraphs(model).join(' ') },
      ...(input.budgetDraft ? [{ heading: 'Project cost draft', paragraphs: budgetSummary(input.budgetDraft.draft, calculateBudget(input.budgetDraft.draft, input.budgetDraft.context, input.budgetDraft.today)), emailSummary: '' }] : []),
      { heading: 'Model', paragraphs: [lines[1], lines[2], lines[8 + offset]], emailSummary: `${model.provider} ${model.name}; nominal exterior ${original('nominal_exterior_width')} × ${original('nominal_exterior_depth')}; source ${model.provider_url}; current controlled revision and installed height unknown.` },
      { heading: 'Property', paragraphs: [lines[3], ...(candidate ? [lines[4]] : []), lines[4 + offset], lines[5 + offset], ...(input.propertyConcern ? [input.propertyConcern] : [])], emailSummary: savedExample ? 'Saved City of Victoria example only; this is not my property.' : live ? `Selected municipal source lead: ${live.address.label}. Identity, ownership and legal boundaries remain unverified.` : manual ? `User-supplied site: ${field(manual.facts.address)}; facts and sketch unverified.` : `Site lead: ${candidate ? fact(candidate.address.value) : fact(selection?.manual.address.value ?? null)}; identity and dimensions unverified.` },
      { heading: 'Placement', paragraphs: [lines[6 + offset], lines[7 + offset], ...(clearanceText ? [clearanceText] : [])], emailSummary: measured ? `Approximate measured rectangle ${measurementWithUnit(p?.width_m, 'length')} × ${measurementWithUnit(p?.depth_m, 'length')}; ${measured.widthOrigin === 'user' || measured.depthOrigin === 'user' ? 'custom size, provider availability unknown; ' : ''}geometry observations recorded; ${conditional ? 'see separate conditional zoning checks' : 'zoning comparison unresolved'}. ${clearanceText}` : manual?.assessment ? `User sketch measured at ${measurementWithUnit(manual.assessment.input.placement.width_m, 'length')} × ${measurementWithUnit(manual.assessment.input.placement.depth_m, 'length')}; unverified geometry; zoning unassessed.` : 'No current placement measurement; geometry and zoning unassessed.' },
      { heading: 'Approximate setbacks', paragraphs: [scenarioSummary], emailSummary: scenarioSummary },
      { heading: 'Conditional zoning', paragraphs: [assumptionsSummary, conditionalSummary, ...(sourceCaveat ? [sourceCaveat] : []), ...conditionalCheckDetails, ...new Set(conditional?.checks.map(check => `Candidate source: ${check.rule.source.provider}, ${check.rule.source.record_label}, captured ${readableDate(check.rule.source.capture_date)}, ${check.rule.source.review_status}; ${check.rule.source.url}. Clause references: ${[...new Set(conditional?.checks.map(c => c.rule.source.locator))].join('; ')}.`) ?? [])], emailSummary: conditional ? `${conditionalSummary} ${sourceCaveat} ${conditionalCheckDetails.join(' ')}` : 'No current conditional zoning findings.' },
      { heading: 'Still to confirm', paragraphs: [lines[9 + offset], lines[10 + offset]], emailSummary: `Current drawing and revision, installed envelope and height, site access, foundations, utilities, legal boundaries and zoning. Timing: ${field(input.timing)}. Budget: ${field(input.budget)}. Access: ${field(input.access)}. Services: ${field(input.services)}.` },
    ],
    closing: lines[11 + offset],
  } satisfies EnquiryDocument
}

export function enquiryDocument(...args: Parameters<typeof screeningDocument>) {
  const [selection, input, measured, , live, manual, savedExample, , conditional, , pathway, scenarios, , scan] = args
  const address = savedExample ? exampleCase.label : live?.address.label || manual?.facts.address || selection?.candidate?.address.value || selection?.manual.address.value || null
  return manufacturerDocument(input, address === null ? null : String(address), !!savedExample, measured, conditional ?? null, scenarios ?? null, scan ?? null, !!(savedExample || live || manual?.assessment), false, pathway?.proposed_use, args[14] ?? historicalModel300)
}

export function enquiry(...args: Parameters<typeof enquiryDocument>) { return enquiryPlainText(enquiryDocument(...args)) }

export type BuilderProgress = import('../navigation/BuilderJourneyNav').BuilderJourneyCompletion
type JourneyStep = import('../navigation/BuilderJourneyNav').JourneyStep

export default function BuilderDemo({ onProgressChange, presetRequest = 0, entryRequest, visible = true, landing }: { visible?: boolean; entryRequest?: AssessmentEntry | null; presetRequest?: number; onProgressChange?: (progress: BuilderProgress) => void; landing?: AssessmentLanding } = {}) {
  const [modelId, setModelId] = useState(defaultJourneyModel.model_id)
  const model = journeyCatalogue.models.find(item => item.model_id === modelId)!
  const MODEL_ID = model.model_id
  const { measurement, original, metres } = modelValues(model)
  const suggestedQuestion = `Could ${model.name} be suitable for this property?`
  const [expanded, setExpanded] = useState({ property: true, placement: false, next: false, email: false })
  const playbackLayoutRef = useRef(false)
  const builder = useRef<HTMLDivElement>(null)
  const playbackControls = useRef<HTMLElement>(null)
  const takeoverFocus = useRef<{ target: string; trigger: HTMLButtonElement } | null>(null)
  const projectionFocusPending = useRef(false)
  const journeyVisible = useRef(visible)
  journeyVisible.current = visible
  const [journeyStep, setJourneyStep] = useState<JourneyStep>('property')
  const [boundaryEditorOverride, setBoundaryEditorOverride] = useState(false)
  const [reviewedBoundariesFor, setReviewedBoundariesFor] = useState<string | null>(null)
  const [reviewedPurposeFor, setReviewedPurposeFor] = useState<string | null>(null)
  const [reviewedDetailsFor, setReviewedDetailsFor] = useState<string | null>(null)
  const [checksRevealed, setChecksRevealed] = useState(false)
  const [reviewedChecksFor, setReviewedChecksFor] = useState<string | null>(null)
  const [websiteRequestedFor, setWebsiteRequestedFor] = useState<string | null>(null)
  const [emailRequestedFor, setEmailRequestedFor] = useState<string | null>(null)
  const toggleStep = (step: keyof typeof expanded) => setExpanded(value => ({ ...value, [step]: !value[step] }))
  const [foundationAllowanceM, setFoundationAllowanceM] = useState<string | null>('0.30')
  const [estimateBuffers, setEstimateBuffers] = useState({ area: 10, height: 10 })
  const [heightRevision, setHeightRevision] = useState(0)
  const [mode, setMode] = useState<'live' | 'manual' | 'retained' | 'example'>('live')
  const addressQuery = useRef('')
  const manualMunicipality = useRef<MunicipalityContext | null>(null)
  const [manualOpened, setManualOpened] = useState(false)
  const [propertyFocusRequest, setPropertyFocusRequest] = useState(0)
  const focusedPropertyRequest = useRef(0)
  const [propertyReset, setPropertyReset] = useState(0)
  const [propertyInspect, setPropertyInspect] = useState(0)
  const [live, setLive] = useState<Confirmed | null>(null)
  const [titleReference, setTitleReference] = useState<TitleReference | null>(null)
  const currentTitleReference = mode === 'live' && live ? titleReference : null
  const [propertyStage, setPropertyStage] = useState<'options' | 'model' | 'replacement' | 'assessment'>('options')
  const [openedReplacement, setOpenedReplacement] = useState(false)
  const [housePlan, setHousePlan] = useState<HousePlan | null>(null)
  const enteredAtModel = useRef(landing === 'model')
  const modelLinked = !entryRequest?.example && (!!entryRequest?.modelId || enteredAtModel.current)
  const propertyFirst = mode === 'live' && !modelLinked
  const choosingModel = propertyFirst && !!live && propertyStage === 'model'
  const comparingDetached = propertyFirst && !!live && propertyStage === 'replacement'
  const modelReady = !propertyFirst || propertyStage === 'assessment'
  const [municipality, setMunicipality] = useState<MunicipalityContext | null>(null)
  const observedMunicipality = mode === 'example' ? savedExampleMunicipality() : live ? municipalityFromProperty(live) : null
  const routedMunicipality = municipality ?? observedMunicipality
  const currentMunicipality = observedMunicipality && routedMunicipality?.origin === 'user' && ruleProfile(routedMunicipality)
    && routedMunicipality.jurisdiction_id !== observedMunicipality.jurisdiction_id
    ? { ...routedMunicipality, rule_coverage: 'unresolved' as const } : routedMunicipality
  const victoriaCoverage = hasVictoriaCoverage(currentMunicipality)
  const localProfile = ruleProfile(currentMunicipality)
  const localComparisonsAvailable = supports(localProfile, 'screening') && (mode === 'example' || mode === 'live')
  const showPropertyOptions = propertyFirst && !!live && (!modelReady || expanded.property)
  const opportunity = usePropertyOpportunity(showPropertyOptions && localProfile?.jurisdiction_id === 'ca-bc-saanich' ? live : null)
  const municipalityKey = JSON.stringify([currentMunicipality?.name, currentMunicipality?.rule_coverage])
  const [manual, setManual] = useState<ManualSiteOutput | null>(null)
  const liveCase = useMemo(() => live ? placementCase(live) : undefined, [live])
  const [draft, setDraft] = useState<SiteInputDraft>({ ...emptySiteInput, kind: 'address' })
  const [selection, setSelection] = useState<SitePreparationSelection | null>(null)
  const [imported, setImported] = useState(false)
  const [measurementResult, setMeasurementResult] = useState<OccupiedMeasurement | null>(null)
  const [geometryFailure, setGeometryFailure] = useState(false)
  const [geometryPending, setGeometryPending] = useState(false)
  const [buffersPending, setBuffersPending] = useState(false)
  const [siteAssumptions, setSiteAssumptions] = useState<SiteAssumptions | null>(null)
  const [projectSettings, setProjectSettings] = useState(() => applyIntendedUse(modelProjectSettings(model), ''))
  const [zoningState, setZoningState] = useState<{ key: string; result: ZoningLookup } | null>(null)
  const [zoningError, setZoningError] = useState<{ key: string; message: string } | null>(null)
  const [zoningBusy, setZoningBusy] = useState(false)
  const [zoningRetry, setZoningRetry] = useState(0)
  const [conditionalState, setConditionalState] = useState<{ key: string; result: MunicipalResult } | null>(null)
  const [municipalDraft, setMunicipalDraft] = useState<{ key: string; values: MunicipalDraft } | null>(null)
  const [conditionalError, setConditionalError] = useState<{ key: string; message: string } | null>(null)
  const [conditionalBusy, setConditionalBusy] = useState(false)
  const [conditionalRetry, setConditionalRetry] = useState(0)
  const [streetDecisionFor, setStreetDecisionFor] = useState<string | null>(null)
  const [streetSkipTarget, setStreetSkipTarget] = useState<JourneyStep | null>(null)
  const streetDialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = streetDialog.current
    if (!dialog) return
    if (streetSkipTarget) { if (!dialog.open) { if (dialog.showModal) dialog.showModal(); else dialog.setAttribute('open', '') } }
    else if (dialog.open) { if (dialog.close) dialog.close(); else dialog.removeAttribute('open') }
  }, [streetSkipTarget])
  const [streetMarks, setStreetMarks] = useState<{ revision: string | null; data: StreetAdjacency }>({ revision: null, data: { edge_ids: [], all_marked: false, origin: 'user' } })
  const [markingRole, setMarkingRole] = useState<import('../zoning_site_assumptions/model').EdgeRole | null>(null)
  const [boundaryMark, setBoundaryMark] = useState<{ id: string; role: import('../zoning_site_assumptions/model').EdgeRole } | null>(null)
  const [selectedBoundary, setSelectedBoundary] = useState<string | null>(null)
  const [rearEdge, setRearEdge] = useState<string | null>(null)
  const [waterfrontMarks, setWaterfrontMarks] = useState<{ key: string; data: WaterfrontSelection } | null>(null)
  const [bufferSuggestion, setBufferSuggestion] = useState<{ edgeId: string; value: number; token: number; geometryRevision: string; placementRevision: string }>()
  const [moveSuggestion, setMoveSuggestion] = useState<{ dx: number; dy: number; token: number; geometryRevision: string }>()
  const suggestionSequence = useRef(0)
  const [acknowledgedConflicts, setAcknowledgedConflicts] = useState<string[]>([])
  const [boundaryMode, setBoundaryMode] = useState<BoundaryMapMode>('place')
  const [scenarioState, setScenarioState] = useState<{ key: string; result: ScenarioResult } | null>(null)
  const [scenarioError, setScenarioError] = useState<{ key: string; message: string } | null>(null)
  const [scenarioBusy, setScenarioBusy] = useState(false)
  const [scenarioRetry, setScenarioRetry] = useState(0)
  const [scoutingHeight, setScoutingHeight] = useState<{ key: string; value: number | null } | null>(null)
  const [revision, setRevision] = useState(0)
  const [use, setUse] = useState('')
  const [propertyPurpose, setPropertyPurpose] = useState<'captured' | 'edited' | null>(null)
  const [editingPurpose, setEditingPurpose] = useState(false)
  const showCapturedPurpose = propertyPurpose === 'captured' && !editingPurpose
  const [rentalInterest, setRentalInterest] = useState<RentalInterest>(null)
  const [economicsOpen, setEconomicsOpen] = useState(false)
  const [timelineOpen, setTimelineOpen] = useState(false)
  const timelineReturn = useRef<TimelineReturnPoint | null>(null)
  const timelineVisits = useRef(new Map<number, TimelineReturnPoint>())
  const timelineVisitSequence = useRef(0)
  const timelineRestoreFrame = useRef<number | null>(null)
  const [estimatePlacementLocks, setEstimatePlacementLocks] = useState<string[]>([])
  const economicsReturn = useRef<{ trigger: HTMLElement; scroll: number } | null>(null)
  const economicsWasOpen = useRef(false)
  function openEconomics(trigger: HTMLElement, targetModel = modelId) {
    // An automatic starting suggestion can arrive after opening the editor.
    // Hold the position being priced. The placement's manual suggest action stays available.
    setEstimatePlacementLocks(previous => previous.includes(targetModel) ? previous : [...previous, targetModel])
    economicsReturn.current = { trigger, scroll: window.scrollY }
    if (window.location.hash !== economicsHash) window.history.pushState({ shovelReadyEconomics: true }, '', economicsHash)
    setEconomicsOpen(true)
  }
  function closeEconomics() {
    setEconomicsOpen(false)
    if (window.location.hash === economicsHash && window.history.state?.shovelReadyEconomics) window.history.back()
  }
  useEffect(() => {
    const followEconomics = (event: Event) => {
      // Keep the financial editor mounted while its timeline child is open so
      // its draft controls, return trigger and scroll position remain intact.
      if (window.location.hash === timelineHash) {
        timelineReturn.current = timelineVisits.current.get(window.history.state?.timelineVisit) ?? null
        setEconomicsOpen(!!timelineReturn.current?.fromEconomics)
      } else setEconomicsOpen(!!economicsReturn.current && window.location.hash === economicsHash)
      setTimelineOpen(!!timelineReturn.current && window.location.hash === timelineHash)
      // Native history traversals can restore the fragment's focus/scroll after
      // React's layout effects. Restore our launch point after that traversal.
      if (event.type === 'hashchange' && new URL((event as HashChangeEvent).oldURL).hash === timelineHash) restoreTimelineReturn()
    }
    window.addEventListener('popstate', followEconomics)
    window.addEventListener('hashchange', followEconomics)
    return () => {
      window.removeEventListener('popstate', followEconomics); window.removeEventListener('hashchange', followEconomics)
      if (timelineRestoreFrame.current !== null) cancelAnimationFrame(timelineRestoreFrame.current)
    }
  }, [])
  useLayoutEffect(() => {
    if (economicsOpen && visible && !timelineOpen) {
      document.getElementById('economics-detail-title')?.focus({ preventScroll: true })
      window.scrollTo({ top: 0, behavior: 'instant' })
    } else if (economicsWasOpen.current && economicsReturn.current && visible && !timelineOpen) {
      const { trigger, scroll } = economicsReturn.current
      trigger.focus({ preventScroll: true })
      window.scrollTo({ top: scroll, behavior: 'instant' })
    }
    economicsWasOpen.current = economicsOpen
  }, [economicsOpen, visible])
  function openTimeline(trigger: HTMLAnchorElement) {
    if (timelineRestoreFrame.current !== null) cancelAnimationFrame(timelineRestoreFrame.current)
    timelineReturn.current = { trigger, scroll: window.scrollY, fromEconomics: economicsOpen }
    const visit = ++timelineVisitSequence.current
    timelineVisits.current.set(visit, timelineReturn.current)
    window.history.pushState({ shovelReadyTimeline: true, timelineVisit: visit }, '', timelineHash)
    setTimelineOpen(true)
  }
  function closeTimeline() {
    if (window.location.hash === timelineHash && window.history.state?.shovelReadyTimeline) window.history.back()
    else { setTimelineOpen(false); restoreTimelineReturn() }
  }
  function restoreTimelineReturn() {
    if (timelineRestoreFrame.current !== null) cancelAnimationFrame(timelineRestoreFrame.current)
    timelineRestoreFrame.current = requestAnimationFrame(() => {
      timelineRestoreFrame.current = null
      if (!timelineReturn.current || window.location.hash === timelineHash) return
      const { trigger, scroll, fromEconomics } = timelineReturn.current
      if (fromEconomics === (window.location.hash === economicsHash)) {
        // A history jump may remount the financial page. Restore its equivalent
        // link when the original DOM node no longer exists.
        const returnTarget = trigger.isConnected ? trigger : document.querySelector<HTMLElement>(`${fromEconomics ? '#builder-economics-estimate' : '.project-economics'} a[href="${timelineHash}"]`)
        if (!returnTarget?.getClientRects().length) return
        returnTarget.focus({ preventScroll: true })
        window.scrollTo({ top: scroll, behavior: 'instant' })
      }
    })
  }
  useLayoutEffect(() => {
    if (timelineOpen && visible) {
      document.getElementById('timeline-detail-title')?.focus({ preventScroll: true })
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
  }, [timelineOpen, visible])
  const [rentalDrafts, setRentalDrafts] = useState<Record<string, RentalDraft>>({})
  const [timing, setTiming] = useState('')
  const [budgetDraft, setBudgetDraft] = useState<BudgetDraft>(emptyEconomicsBudget)
  const [access, setAccess] = useState('')
  const [services, setServices] = useState('')
  const [projectContext, setProjectContext] = useState({ useNote: '', relationship: '', stage: '', configuration: '', nextStep: '', contact: '' })
  const [drawingExport, setDrawingExport] = useState<{ key: string; assets: DrawingAssets } | null>(null)
  const [exportBusy, setExportBusy] = useState(false)
  const [exportMessage, setExportMessage] = useState('')
  const drawingRevision = useRef('')
  const [editedSewerQuestion, setEditedSewerQuestion] = useState<string | null>(null)
  const [question, setQuestion] = useState(suggestedQuestion)
  const [readyFor, setReadyFor] = useState<string | null>(null)
  const [manualConfirmedFor, setManualConfirmedFor] = useState<string | null>(null)
  const [recipient, setRecipient] = useState('')
  const [includeSiteDetails, setIncludeSiteDetails] = useState(true)
  const [emailMessage, setEmailMessage] = useState('')
  const [demoAnswers, setDemoAnswers] = useState<EnquiryInput['demoAnswers']>({})
  // Kept only while this assessment remains mounted. Property inputs and results
  // are deliberately separate from each model's recoverable authored draft.
  const questions = useRef<Record<string, string>>({})
  const [placementSeed, setPlacementSeed] = useState<RetainedPlacementDraft | null>(null)
  const [placementDraft, setPlacementDraft] = useState<RetainedPlacementDraft | null>(null)
  const [alternatives, setAlternatives] = useState<Record<string, { draft: AlternativeDraft; comparison: ComparisonAlternative; sharedKey: string }>>({})
  function placementEdited(next: RetainedPlacementDraft) { setPlacementDraft(previous => JSON.stringify(previous) === JSON.stringify(next) ? previous : next) }
  function resetPropertyAlternatives() {
    setRentalInterest(null)
    setEconomicsOpen(false)
    setTimelineOpen(false)
    setEstimatePlacementLocks([])
    economicsReturn.current = null
    timelineReturn.current = null
    timelineVisits.current.clear()
    setRentalDrafts({})
    questions.current[modelId] = question
    setAlternatives({}); setPlacementSeed(null); setPlacementDraft(null)
    setBudgetDraft(emptyEconomicsBudget()); setProjectContext(previous => ({ ...previous, configuration: '' }))
    setFoundationAllowanceM([defaultJourneyModel.model_id, historicalModel300.model_id].includes(model.model_id) ? '0.30' : null)
    setEstimateBuffers({ area: 10, height: 10 }); setScoutingHeight(null)
  }
  function clearDemoAnswer(key: 'intendedUse' | 'relationship' | 'nextStep' | 'streetContext') { setDemoAnswers(previous => { const next = { ...previous }; delete next[key]; return next }) }
  function changeIntendedUse(value: string, source: 'edit' | 'demo' | 'garden_path' | 'leave_path' = 'edit') {
    if (source !== 'demo') clearDemoAnswer('intendedUse')
    setPropertyPurpose(source === 'garden_path' ? 'captured' : source === 'edit' && propertyFirst && live ? 'edited' : null)
    if (source === 'garden_path') setEditingPurpose(false)
    if (value !== use) setReviewedPurposeFor(null)
    setUse(value)
    setProjectSettings(previous => applyIntendedUse(previous, value))
    setReadyFor(null)
  }
  function siteEdited() {
    const retainedUse = propertyPurpose || demoAnswers?.intendedUse === use ? '' : use
    setPropertyPurpose(null); setEditingPurpose(false); setReviewedPurposeFor(null)
    setEditedSewerQuestion(null)
    setTitleReference(null)
    setOpenedReplacement(false); setPropertyStage('options'); setHousePlan(null); resetPropertyAlternatives(); setUse(retainedUse); setGeometryFailure(false); setDemoAnswers({}); setStreetDecisionFor(null); setStreetSkipTarget(null); setChecksRevealed(false); setBufferSuggestion(undefined); setMoveSuggestion(undefined); setAcknowledgedConflicts([]); setSelection(null); setImported(false); setMeasurementResult(null); setSiteAssumptions(null); setProjectSettings(applyIntendedUse(modelProjectSettings(model), retainedUse)); setGeometryPending(false); setAccess(''); setServices(''); setProjectContext(previous => ({ ...previous, relationship: '', nextStep: '' })); setWaterfrontMarks(null); setDrawingExport(null); setStreetMarks({ revision: null, data: { edge_ids: [], all_marked: false, origin: 'user' } }); setRearEdge(null); setSelectedBoundary(null); setBoundaryMark(null); setMarkingRole(null); setBoundaryMode('place'); setReadyFor(null); setRevision(value => value + 1)
  }
  function changeMode(next: typeof mode) {
    if (next !== 'example' && window.location.hash.startsWith('#examples/')) window.history.replaceState(null, '', '#assessment')
    if (mode === 'manual' && next === 'live') manualMunicipality.current = currentMunicipality
    setExpanded({ property: next !== 'example', placement: next === 'example', next: false, email: false })
    setMode(next); siteEdited(); setLive(null); setManual(null)
    if (next === 'example') {
      addressQuery.current = ''
      setManualOpened(false)
    } else {
      if (next === 'manual') {
        if (manualOpened) setMunicipality(manualMunicipality.current)
        setManualOpened(true)
      }
      setJourneyStep('property')
      setPropertyFocusRequest(previous => previous + 1)
    }
    if (next !== 'manual') setMunicipality(next === 'example' ? savedExampleMunicipality() : null)
    setDraft({ ...emptySiteInput, kind: 'address' })
    setDrawingExport(null)
    setReadyFor(null); setManualConfirmedFor(null); setIncludeSiteDetails(true); setEmailMessage('')
  }
  function changeMunicipality(next: MunicipalityContext | null) {
    setMunicipality(next)
    if (JSON.stringify([next?.name, next?.rule_coverage]) === municipalityKey) return
    setProjectSettings(previous => resetMunicipalProjectSettings(previous))
    setMunicipalDraft(null)
    setZoningState(null); setZoningError(null); setConditionalState(null); setScenarioState(null)
    setAcknowledgedConflicts([]); setReviewedDetailsFor(null); setReviewedChecksFor(null)
    setReadyFor(null); setDrawingExport(null); setEmailRequestedFor(null); setWebsiteRequestedFor(null)
  }
  const entryHandled = useRef(false)
  const processedEntry = useRef<{ request: AssessmentEntry | null | undefined; legacy: number } | null>(null)
  const [pendingEntry, setPendingEntry] = useState<AssessmentEntry | null>(null)
  const entryDialog = useRef<HTMLDialogElement>(null)
  function applyEntry(entry: AssessmentEntry) {
    const next = journeyCatalogue.models.find(item => item.model_id === entry.modelId) ?? model
    switchModel(next.model_id)
    if (entry.example) {
      playback.cancel()
      changeMode('example')
      setUse(''); setTiming(''); setBudgetDraft(emptyEconomicsBudget()); setAccess(''); setServices('');
      setProjectContext({ useNote: '', relationship: '', stage: '', configuration: '', nextStep: '', contact: '' })
      setFoundationAllowanceM('0.30'); setEstimateBuffers({ area: 10, height: 10 })
      setProjectSettings(applyIntendedUse(modelProjectSettings(next), ''))
      setJourneyStep(entry.walkthrough ? 'model' : 'placement')
      if (entry.walkthrough) playback.start()
    }
  }
  useEffect(() => {
    if (processedEntry.current?.request === entryRequest && processedEntry.current?.legacy === presetRequest) return
    processedEntry.current = { request: entryRequest, legacy: presetRequest }
    const entry = entryRequest ?? (presetRequest ? { example: true, modelId: historicalModel300.model_id } : null)
    if (!entry) { entryHandled.current = true; return }
    if (entry.example && (entryHandled.current || hasSite)) setPendingEntry(entry)
    else applyEntry(entry)
    entryHandled.current = true
  }, [entryRequest, presetRequest])
  useEffect(() => { if (pendingEntry) entryDialog.current?.showModal() }, [pendingEntry])
  function switchModel(nextId: string) {
    const next = journeyCatalogue.models.find(item => item.model_id === nextId)
    if (!next || nextId === modelId) return
    questions.current[modelId] = question
    const retained = alternatives[nextId]
    const saved = retained?.comparison.propertyKey === budgetContext.property_key ? retained.draft : undefined
    if (hasSite) setAlternatives(previous => ({ ...previous, [modelId]: {
      draft: { configuration: projectContext.configuration, foundationAllowanceM, estimateBuffers,
        installedHeight: scoutingHeight?.key === additionalKey ? scoutingHeight.value : null,
        settings: projectSettings, measurements: currentAssumptions?.measurements ?? null,
        budgetDraft: reconcile(budgetDraft, budgetContext), placement: placementDraft },
      comparison: currentAlternative, sharedKey: sharedAlternativeKey,
    } }))
    setPlacementSeed(saved?.placement ?? null); setPlacementDraft(saved?.placement ?? null)
    setBudgetDraft(saved?.budgetDraft ?? emptyEconomicsBudget())
    setGeometryFailure(false); setModelId(nextId); setMeasurementResult(null); setGeometryPending(false)
    setManual(previous => previous ? { ...previous, assessment: null, placement: null } : null)
    setSiteAssumptions(previous => previous ? { ...previous, measurements: saved?.measurements ?? { boundary: {}, principal_separation: null, floor_area: null } } : null)
    setProjectSettings(previous => {
      const nextSettings = applyIntendedUse(saved?.settings ?? modelProjectSettings(next), use)
      if (previous.evidence.proposed_use.origin === 'demo_supplied' && nextSettings.proposal.proposed_use === previous.proposal.proposed_use) nextSettings.evidence.proposed_use = previous.evidence.proposed_use
      return { proposal: { ...nextSettings.proposal,
        confirmed_zone: previous.proposal.confirmed_zone, confirmed_instrument: previous.proposal.confirmed_instrument,
        legal_lot_confirmed: previous.proposal.legal_lot_confirmed },
        evidence: { ...nextSettings.evidence, confirmed_zone: previous.evidence.confirmed_zone,
          confirmed_instrument: previous.evidence.confirmed_instrument, legal_lot_confirmed: previous.evidence.legal_lot_confirmed } }
    })
    setFoundationAllowanceM(saved?.foundationAllowanceM ?? null); setEstimateBuffers(saved?.estimateBuffers ?? { area: 10, height: 10 }); setHeightRevision(value => value + 1)
    setScoutingHeight(saved?.installedHeight !== null && saved?.installedHeight !== undefined ? { key: JSON.stringify([geometryRevision, revision + 1]), value: saved.installedHeight } : null)
    setProjectContext(previous => ({ ...previous, configuration: saved?.configuration ?? '' }))
    setQuestion(questions.current[nextId] ?? `Could ${next.name} be suitable for this property?`); setRecipient('')
    setConditionalState(null); setScenarioState(null); setDrawingExport(null)
    setAcknowledgedConflicts([]); setReviewedDetailsFor(null); setReviewedChecksFor(null)
    setReadyFor(null); setEmailRequestedFor(null); setWebsiteRequestedFor(null)
    setEmailMessage(''); setExportMessage(''); setMoveSuggestion(undefined); setBufferSuggestion(undefined)
    setRevision(value => value + 1)
  }
  const hasSite = mode === 'example' || !!(selection || (modelReady && live) || manual && (manual.site || Object.values(manual.facts).some(value => value.trim())))
  const zoningCase = mode === 'example' ? exampleCase : mode === 'live' ? liveCase ?? null : null
  const geometryRevision = zoningCase ? propertyGeometryRevision(zoningCase) : null
  const municipalDraftKey = JSON.stringify([municipalityKey, geometryRevision, model.model_id, revision])
  const currentMunicipalDraft = municipalDraft?.key === municipalDraftKey ? municipalDraft.values : {}
  const sharedAlternativeKey = JSON.stringify([municipalityKey, currentMunicipalDraft, geometryRevision, use, access, services,
    streetMarks, rearEdge, waterfrontMarks, siteAssumptions && {
      building: siteAssumptions.building_type, suites: siteAssumptions.existing_garden_suites,
      main: siteAssumptions.principal_building_id, waterfront: siteAssumptions.waterfront,
      edges: siteAssumptions.edges, buffers: siteAssumptions.planning_buffers_m,
    }, projectSettings.proposal.confirmed_zone, projectSettings.proposal.confirmed_instrument, projectSettings.proposal.legal_lot_confirmed])
  const costScenarioKey = (placement: RetainedPlacementDraft | null, foundation: string | null, buffers: typeof estimateBuffers, height: number | null) => JSON.stringify([
    use, placement && { position: placement.position, minima: placement.minima, widthOrigin: placement.widthOrigin, depthOrigin: placement.depthOrigin },
    foundation, buffers, height, sharedAlternativeKey,
  ])
  const budgetContext: BudgetContext = {
    model_id: model.model_id, model_revision: model.source_revision, snapshot_id: modelSnapshot(model),
    configuration: projectContext.configuration.trim() || model.configuration,
    property_key: JSON.stringify([mode, municipalityKey, geometryRevision, live?.address.label, manual?.facts, manual?.site?.parcel.shape,
      selection?.candidate?.candidate_id, selection?.manual, propertyReset]),
    scenario_key: costScenarioKey(placementDraft, foundationAllowanceM, estimateBuffers, scoutingHeight?.value ?? null),
  }
  const budgetContextKey = JSON.stringify(budgetContext)
  const latestBudgetContext = useRef(budgetContext); latestBudgetContext.current = budgetContext
  const victoriaBudget = victoriaCoverage
  // Reconcile synchronously for display/export and retain the flag in state, even after switching back.
  const localCostContext = defaultMarket(currentMunicipality?.name) === defaultMarket('Victoria')
  const currentBudget = useMemo(() => hasSite ? economicsBudget(budgetDraft, model, budgetContext, localCostContext) : budgetDraft,
    [budgetDraft, model, budgetContextKey, localCostContext, hasSite])
  function updateCostDraft(next: BudgetDraft) {
    setBudgetDraft(reconcile(economicsBudgetChange(next), budgetContext))
    setReadyFor(null)
  }
  function importCostDraft(next: BudgetDraft) {
    setBudgetDraft(reconcile(next, budgetContext))
    setReadyFor(null)
  }
  useEffect(() => { setBudgetDraft(previous => reconcile(previous, budgetContext)) }, [budgetContextKey])
  const budgetInput = hasSite && (currentBudget.items.length || currentBudget.scope !== 'not_sure') ? { draft: currentBudget, context: budgetContext } : undefined
  const placementRevision = measurementResult ? currentPlacementRevision({ placement: measurementResult.result.input.placement, model: measurementResult.model?.model_id ?? null, widthOrigin: measurementResult.widthOrigin, depthOrigin: measurementResult.depthOrigin }) : 'placement-unmeasured'
  const propertyAssumptions = zoningCase && geometryRevision && siteAssumptions?.property.case_id === zoningCase.case_id && siteAssumptions.property.parcel_id === zoningCase.site.parcel.id && siteAssumptions.property.geometry_revision === geometryRevision ? siteAssumptions : null
  const currentAssumptions = propertyAssumptions?.placement_revision === placementRevision ? propertyAssumptions : null
  const selectedRef = !victoriaCoverage ? null : mode === 'live' ? selectedParcelRef(live) : mode === 'example' ? { parcel_ref: { source: 'city-of-victoria-pid-parcels' as const, object_id: 10573 }, expected_pid: '008-118-221' } : null
  const propertyScan = usePropertyScan(selectedRef, geometryRevision)
  const sewerQuestion = editedSewerQuestion ?? suggestedSewerQuestion(propertyScan.result?.sewer, use, housePlan)
  const zoningKey = selectedRef && geometryRevision ? JSON.stringify([selectedRef, geometryRevision, revision, zoningRetry]) : null
  const currentZoning = zoningKey && zoningState?.key === zoningKey ? zoningState.result : null
  const latestZoningKey = useRef(zoningKey); latestZoningKey.current = zoningKey
  const currentZoningError = zoningKey && zoningError?.key === zoningKey ? zoningError.message : ''
  useEffect(() => {
    if (!zoningKey || !selectedRef) { setZoningBusy(false); return }
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort('timeout'), 10000)
    setZoningBusy(true)
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch('/api/victoria-zoning/lookup', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ schema_version: 'victoria-zoning.v1', ...selectedRef }), signal: controller.signal })
        if (!response.ok) throw Error(`City zoning lookup unavailable (${response.status}).`)
        const result = parseZoningLookup(await response.json(), selectedRef.parcel_ref)
        if (!controller.signal.aborted && latestZoningKey.current === zoningKey) { setZoningState({ key: zoningKey, result }); setZoningError(null); setZoningBusy(false) }
      } catch (error) {
        if (latestZoningKey.current === zoningKey && (!controller.signal.aborted || controller.signal.reason === 'timeout')) { setZoningError({ key: zoningKey, message: controller.signal.reason === 'timeout' ? 'Timed out.' : error instanceof Error ? error.message : 'Unavailable.' }); setZoningBusy(false) }
      } finally { window.clearTimeout(timeout) }
    }, 300)
    return () => { controller.abort(); window.clearTimeout(timer); window.clearTimeout(timeout) }
  }, [zoningKey])
  const mappedZoning = currentZoning && geometryRevision ? zoningProjection(currentZoning, geometryRevision) : null
  const effectiveSettings = !victoriaCoverage ? resetMunicipalProjectSettings(projectSettings) : withFloorAreaBasis(applyMappedZoning(projectSettings, mappedZoning, geometryRevision ?? ''), currentAssumptions?.measurements.floor_area?.basis === 'regulatory_floor_area' ? 'regulatory_floor_area' : currentAssumptions?.measurements.floor_area?.basis === 'rough_floor_area_estimate' ? 'rough_floor_area_estimate' : null)
  const pathway = effectiveSettings.proposal
  const streetPrefill = useStreetPrefill(zoningCase, geometryRevision, currentMunicipality, live, mode === 'example')
  const waterfrontPrefill = useWaterfrontPrefill(zoningCase, geometryRevision, currentMunicipality, live, mode === 'example')
  const waterKey = JSON.stringify([geometryRevision, municipalityKey])
  const waterSelection = waterfrontMarks?.key === waterKey ? waterfrontMarks.data : waterfrontPrefill?.selection
  function editWaterfront(data: WaterfrontSelection) { setWaterfrontMarks({ key: waterKey, data }); setReadyFor(null) }
  const streetAdjacency = useMemo<StreetAdjacency>(() => streetMarks.revision === geometryRevision ? streetMarks.data
    : streetPrefill?.selection ?? { edge_ids: [], all_marked: false, origin: 'user' }, [streetMarks, streetPrefill, geometryRevision])
  const hasStreetAnswer = streetAdjacency.all_marked || streetDecisionFor === geometryRevision || !!streetAdjacency.mapped_names && streetAdjacency.edge_ids.length > 0
  const streetEdge = streetAdjacency.all_marked && streetAdjacency.edge_ids.length === 1 && ordinaryFourEdgeBoundary(propertyAssumptions?.edges ?? []) ? streetAdjacency.edge_ids[0] : null
  const streetPattern: ScenarioRequest['street_pattern'] = streetEdge ? 'single' : streetAdjacency.all_marked && streetAdjacency.edge_ids.length > 1 ? 'corner_or_multiple' : 'unknown'
  function toggleStreet(selection: string | string[] | null) { clearDemoAnswer('streetContext');
    const ids = typeof selection === 'string' ? [selection] : selection ?? []
    if (!ids.every(id => currentAssumptions?.edges.some(edge => edge.id === id && edge.ring === 0))) return
    const removing = ids.every(id => streetAdjacency.edge_ids.includes(id))
    const edge_ids = selection === null ? [] : removing ? streetAdjacency.edge_ids.filter(id => !ids.includes(id)) : [...new Set([...streetAdjacency.edge_ids, ...ids])]
    setStreetDecisionFor(selection === null || edge_ids.length > 0 ? geometryRevision : null)
    const mapped_names = Object.fromEntries(Object.entries(streetAdjacency.mapped_names ?? {}).filter(([edge]) => edge_ids.includes(edge)))
    const retainedMap = Object.keys(mapped_names).length ? { map_source: streetAdjacency.map_source, mapped_names } : {}
    setStreetMarks({ revision: geometryRevision, data: { ...retainedMap, origin: retainedMap.map_source ? 'edited_map' : 'user',
      all_marked: edge_ids.length > 0, completion_method: edge_ids.length ? 'marking' : undefined, edge_ids } })
    setReadyFor(null)
  }
  function changeBoundaryMode(next: BoundaryMapMode, answered = false) {
    if (!answered && next === 'rear' && zoningCase && !hasStreetAnswer) { setStreetSkipTarget('boundaries'); return }
    setBoundaryEditorOverride(false)
    setJourneyStep(next === 'front' ? 'streets' : next === 'place' ? 'placement' : 'boundaries')
    setBoundaryMode(next)
  }
  const waterfrontFocusPending = useRef(false)
  useEffect(() => {
    if (waterfrontFocusPending.current && boundaryMode === 'waterfront' && currentAssumptions?.waterfront.value === true) {
      waterfrontFocusPending.current = false
      focusSummaryTarget(document, 'placement-action-waterfront')
    }
  }, [boundaryMode, currentAssumptions?.waterfront.value])
  function selectBoundary(id: string | null) { setSelectedBoundary(id); if (id && markingRole) setBoundaryMark({ id, role: markingRole }) }
  const additionalKey = JSON.stringify([geometryRevision, revision])
  const ruleInputs = propertyAssumptions ? { assumptions: propertyAssumptions,
    model_revision: `catalogue-record:${model.model_id}@${modelSnapshot(model)}`, proposal: pathway, proposal_evidence: effectiveSettings.evidence,
    street_edge_id: streetEdge, rear_edge_id: rearEdge, street_pattern: streetPattern } : null
  const placementContext: SuggestionContext | undefined = currentAssumptions && ruleInputs
    ? { ...ruleInputs,
      additional_inputs: { height_from_average_grade_m: scoutingHeight?.key === additionalKey ? scoutingHeight.value : null,
        nominal_footprint_area_m2: currentAssumptions.measurements.floor_area?.basis === 'rough_floor_area_estimate' ? currentAssumptions.measurements.floor_area.value : measurementResult ? measurementResult.result.input.placement.width_m * measurementResult.result.input.placement.depth_m : null,
        advertised_height_m: Number(measurement('advertised_overall_height')?.quantity?.value) || null,
        area_buffer_percent: estimateBuffers.area, height_buffer_percent: estimateBuffers.height,
        foundation_allowance_m: foundationAllowanceM === null ? null : Number(foundationAllowanceM) } } : undefined
  // Before the purpose step, a labelled garden-suite sketch is useful. It never
  // supplies an intended use or promotes exploratory comparisons in the enquiry.
  const previewUse = !use.trim() && pathway.proposed_use === null
  const showGardenSuiteGuides = victoriaCoverage && (pathway.proposed_use === 'garden_suite' || previewUse)
  const suggestionContext = showGardenSuiteGuides ? placementContext : null
  const scenarioRequest: ScenarioRequest | null = victoriaCoverage && measurementResult && placementContext && zoningCase && measurementResult.site.site.parcel.id === zoningCase.site.parcel.id
    ? { schema_version: 'placement-scenarios.request.v1', geometry: measurementResult.result.input, ...placementContext } : null
  const scenarioKey = scenarioRequest ? JSON.stringify([scenarioRequest, scenarioRetry]) : null
  const currentScenario = scenarioKey && scenarioState?.key === scenarioKey ? scenarioState.result : null
  const latestScenarioKey = useRef(scenarioKey); latestScenarioKey.current = scenarioKey
  const currentScenarioError = scenarioKey && scenarioError?.key === scenarioKey ? scenarioError.message : ''
  const makeBoundaryInteraction = (): BoundaryMapInteraction | undefined => zoningCase ? {
    showPropertyDetails: journeyStep === 'details',
    setbackContext: showGardenSuiteGuides && ruleInputs ? { request: scenarioRequest, result: currentScenario,
      guideKey: setbackGuideKey(municipalityKey, previewUse, ruleInputs), illustrative: previewUse,
      placementOutsideParcel: measurementResult?.result.checks.some(check => check.kind === 'containment' && ['outside', 'touches'].includes(check.relation ?? '')) } : undefined,
    editor: <SiteAssumptionsEditor showVictoriaMeasurements={victoriaCoverage} detailsIntro={localProfile?.inputs.length ? <MunicipalInputs profile={localProfile} draft={currentMunicipalDraft} result={currentMunicipal} onChange={values => { setMunicipalDraft({ key: municipalDraftKey, values }); setReadyFor(null) }} /> : undefined} initialValue={siteAssumptions} detailsTargetId="property-details-below-map" detailsSummary={<>Floor area buffer: +{estimateBuffers.area}%. {scoutingHeight?.key === additionalKey && scoutingHeight.value !== null ? `Supplied installed height: ${measurementWithUnit(scoutingHeight.value, 'length')}.` : `Advertised height buffer: +${estimateBuffers.height}%; foundation allowance: ${foundationAllowanceM === null ? 'unknown' : measurementWithUnit(foundationAllowanceM, 'length')}.`}</>} detailsInputs={<AdditionalInputs initialHeight={scoutingHeight?.key === additionalKey ? scoutingHeight.value : null} key={additionalKey} buffers={estimateBuffers} onBuffers={setEstimateBuffers} foundation={foundationAllowanceM} onFoundation={setFoundationAllowanceM} onHeight={value => { setScoutingHeight({ key: additionalKey, value }); setReadyFor(null) }} result={currentScenario} />} bufferSuggestion={bufferSuggestion} onBoundaryAccepted={accepted => setReviewedBoundariesFor(boundaryReviewKey(accepted))} onFactsNext={() => advanceJourneyStep('purpose')} factsNextDisabled={buffersPending} detailsStep={journeyStep === 'details'} forceBoundaryEditor={boundaryEditorOverride || selectedBoundary !== null} onPlanningBuffersPending={setBuffersPending} waterfrontSelection={waterSelection} waterfrontLookup={waterfrontPrefill?.status} onWaterfrontChange={yes => { editWaterfront(answerWaterfront(yes, waterSelection)); if (yes) { waterfrontFocusPending.current = true; changeBoundaryMode('waterfront') } else if (boundaryMode === 'waterfront') changeBoundaryMode('place') }} onBoundaryDismiss={() => { setSelectedBoundary(null); setMarkingRole(null); document.getElementById('boundary-roles')?.focus() }} edgeDistances={currentScenario?.edge_distances_m} homeownerDefaults streetAdjacency={streetAdjacency} markingRole={markingRole} onMarkingRoleChange={setMarkingRole} boundaryMark={boundaryMark} sharedMode={boundaryMode} selectedBoundary={selectedBoundary} onBoundarySelect={selectBoundary} site={zoningCase} geometryRevision={geometryRevision!} placementRevision={placementRevision} frontEdge={streetEdge} rearEdge={rearEdge} streetPattern={streetPattern} onChange={assumptionsChanged} />,
    mainBuilding: zoningCase.site.buildings.find(b => b.id === currentAssumptions?.principal_building_id.value), mainBuildingAssumed: currentAssumptions?.principal_building_id.origin === 'journey_default', waterfront: currentAssumptions?.waterfront.value === true || boundaryMode === 'waterfront', waterfrontIds: currentAssumptions?.waterfront_edge_ids,
    waterfrontMap: currentAssumptions?.waterfront_map,
    suggestedWaterNames: Object.fromEntries(Object.entries(waterfrontPrefill?.selection?.waterfront_map ?? {}).map(([id, s]) => [id, s.record_label])),
    onWaterGroup: ids => editWaterfront(toggleWaterfront(ids, waterSelection)),
    streetSource: streetAdjacency.map_source, streetNames: streetAdjacency.mapped_names,
    suggestedStreetNames: streetPrefill?.selection?.mapped_names, onStreetGroup: toggleStreet,
    prefillStatus: streetMarks.revision === geometryRevision ? undefined : streetPrefill?.status,
    suggestedRoles: currentAssumptions?.boundary_role_suggestions?.roles, streetIds: streetAdjacency.edge_ids, allStreetsMarked: streetAdjacency.all_marked, selectedId: selectedBoundary, edges: currentAssumptions?.edges ?? [], mode: boundaryMode, frontId: streetEdge, rearId: rearEdge,
    streetPattern, onModeChange: changeBoundaryMode,
    onSelect: id => { if (boundaryMode === 'front') toggleStreet(id); else if (boundaryMode === 'rear') selectBoundary(id); else if (boundaryMode === 'waterfront') { if (id && !currentAssumptions?.edges.some(edge => edge.id === id && edge.ring === 0)) return; editWaterfront(toggleWaterfront(id, waterSelection)) } },
  } : undefined
  useEffect(() => {
    if (!scenarioRequest || !scenarioKey) { setScenarioBusy(false); return }
    const controller = new AbortController()
    setScenarioBusy(true)
    const timeout = window.setTimeout(() => {
      controller.abort()
      if (latestScenarioKey.current !== scenarioKey) return
      setScenarioError({ key: scenarioKey, message: 'Approximate setback screen timed out. Change the placement or measure again to retry.' })
      setScenarioBusy(false)
    }, 10000)
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch('/api/municipal-rules/v1/placement-scenarios', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(municipalRequest(localProfile!, scenarioRequest)), signal: controller.signal })
        if (!response.ok) throw new Error(`Approximate setback screen unavailable (${response.status}).`)
        const result = parseScenarioResult(await response.json(), scenarioRequest)
        if (result.property_revision !== expectedPropertyRevision(scenarioRequest.assumptions) ||
          result.placement_revision !== scenarioRequest.assumptions.placement_revision ||
          result.model_revision !== scenarioRequest.model_revision) throw new Error('Scenario response did not match current inputs.')
        if (!controller.signal.aborted && latestScenarioKey.current === scenarioKey) { setScenarioState({ key: scenarioKey, result }); setScenarioError(null); setScenarioBusy(false) }
      } catch (error) {
        if (!controller.signal.aborted && latestScenarioKey.current === scenarioKey) { setScenarioError({ key: scenarioKey, message: error instanceof Error ? error.message : 'Approximate setback screen unavailable.' }); setScenarioBusy(false) }
      } finally {
        window.clearTimeout(timeout)
      }
    }, 300)
    return () => { controller.abort(); window.clearTimeout(timer); window.clearTimeout(timeout) }
  }, [scenarioKey])
  const screeningRequest: ScreeningRequest | null = victoriaCoverage && measurementResult && currentAssumptions && zoningCase && measurementResult.site.site.parcel.id === zoningCase.site.parcel.id
    ? { schema_version: 'conditional-screening.api.v1', assumptions: currentAssumptions, model_revision: `catalogue-record:${model.model_id}@${modelSnapshot(model)}`, proposal: pathway, proposal_evidence: effectiveSettings.evidence } : null
  const invalidLocalInput = localProfile ? invalidMunicipalInput(localProfile, currentMunicipalDraft) : null
  const localRequest = !invalidLocalInput && localComparisonsAvailable && localProfile && measurementResult && currentAssumptions
    ? municipalRequest(localProfile, screeningRequest ?? {
      assumptions: currentAssumptions, geometry: measurementResult.result.input,
      model_revision: `catalogue-record:${model.model_id}@${modelSnapshot(model)}`, proposed_use: pathway.proposed_use,
      inputs: municipalInputs(localProfile, currentMunicipalDraft),
    }) : null
  const requestKey = localRequest ? JSON.stringify([localRequest, conditionalRetry]) : null
  const currentMunicipal = requestKey && conditionalState?.key === requestKey ? conditionalState.result : null
  const currentScreening = victoriaCoverage ? currentMunicipal?.screening ?? null : null
  const latestScreeningKey = useRef(requestKey); latestScreeningKey.current = requestKey
  const currentScreeningError = invalidLocalInput ? `Correct ${invalidLocalInput.toLowerCase()} in the local property facts, or leave it blank.` : requestKey && conditionalError?.key === requestKey ? conditionalError.message : ''
  useEffect(() => {
    if (!localRequest || !currentAssumptions || !requestKey) { setConditionalBusy(false); return }
    const controller = new AbortController()
    const timeout = window.setTimeout(() => {
      controller.abort('timeout')
      if (latestScreeningKey.current !== requestKey) return
      setConditionalError({ key: requestKey, message: 'Conditional screen timed out.' })
      setConditionalBusy(false)
    }, 10000)
    setConditionalBusy(true)
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch('/api/municipal-rules/v1/evaluate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(localRequest), signal: controller.signal })
        if (!response.ok) throw new Error(`Conditional screen unavailable (${response.status}).`)
        const result = parseMunicipalResult(await response.json(), localRequest)
        if (result.screening.request.property_revision !== expectedPropertyRevision(currentAssumptions) ||
          result.screening.request.placement_revision !== currentAssumptions.placement_revision ||
          result.screening.request.model_revision !== `catalogue-record:${model.model_id}@${modelSnapshot(model)}`) throw new Error('Conditional response did not match the current input revisions.')
        if (!controller.signal.aborted && latestScreeningKey.current === requestKey) { setConditionalState({ key: requestKey, result }); setConditionalError(null); setConditionalBusy(false) }
      } catch (error) {
        if (!controller.signal.aborted && latestScreeningKey.current === requestKey) { setConditionalError({ key: requestKey, message: error instanceof Error ? error.message : 'Conditional screen unavailable.' }); setConditionalBusy(false) }
      } finally {
        window.clearTimeout(timeout)
      }
    }, 300)
    return () => { controller.abort(); window.clearTimeout(timer); window.clearTimeout(timeout) }
  }, [requestKey])
  const boundaryInteraction = makeBoundaryInteraction()
  const selectedParcelPid = live ? parcelRecord(live.parcel).pid : null
  const propertyConcern = live?.parcel.identityConcern ? `${live.parcel.identityConcern.replace('Check which parcel your project concerns.', 'I need to confirm which parcel my project concerns.')}${selectedParcelPid ? ` The selected mapped parcel is PID ${selectedParcelPid}.` : ''}` : undefined
  const makeEnquiryDoc = () => hasSite ? enquiryDocument(selection, { question, sewerQuestion, intendedUse: use, timing, budget, budgetDraft: budgetInput, access, services, ...projectContext, housePlan, propertyConcern, localComparisonsAvailable, sewerScanFailed: !!propertyScan.error, municipalResult: currentMunicipal?.findings.length ? currentMunicipal : null }, measurementResult, imported, live, manual, mode === 'example', foundationAllowanceM, currentScreening, currentAssumptions, pathway, currentScenario, effectiveSettings, propertyScan.result, model) : null
  const manualSignature = JSON.stringify({ facts: manual?.facts ?? null, site: manual?.site ?? null })
  const propertySelected = mode === 'example' || !!(live || selection || mode === 'manual' && manual && manualConfirmedFor === manualSignature)
  const propertyComplete = propertySelected && modelReady
  useEffect(() => {
    if (!live || !propertyFirst || modelReady) return
    const frame = requestAnimationFrame(() => {
      if (!journeyVisible.current) return
      if (comparingDetached) focusSummaryTarget(document, 'replacement-plans-title', 'start')
      else if (choosingModel) focusAssessmentField('builder-model-choice')
      else focusSummaryTarget(document, 'property-options-title', 'start')
    })
    return () => cancelAnimationFrame(frame)
  }, [live, propertyFirst, modelReady, choosingModel, comparingDetached])
  const placementComplete = !!(measurementResult || mode === 'manual' && manual?.assessment)
  const previousPropertyComplete = useRef(false)
  useEffect(() => {
    if (!playbackLayoutRef.current && propertyComplete && !previousPropertyComplete.current) { setExpanded({ property: false, placement: true, next: false, email: false }); setJourneyStep('placement') }
    if (!propertyComplete && previousPropertyComplete.current && !comparingDetached && !choosingModel) { setExpanded({ property: true, placement: false, next: false, email: false }); setJourneyStep('property') }
    previousPropertyComplete.current = propertyComplete
  }, [propertyComplete, comparingDetached, choosingModel])
  useEffect(() => {
    if (!playbackLayoutRef.current && journeyStep === 'placement' && propertyComplete) requestAnimationFrame(() => {
      if (playbackLayoutRef.current || !journeyVisible.current) return
      if (projectionFocusPending.current) {
        projectionFocusPending.current = false
        focusSummaryTarget(document, 'placement-projections', 'start')
      } else focusJourneyStep('placement')
    })
  }, [journeyStep, propertyComplete])
  useEffect(() => {
    function revealStep(event: MouseEvent) {
      const anchor = event.target instanceof Element ? event.target.closest('a') : null
      if (event.defaultPrevented || !anchor?.closest('.builder-journey-rail') || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      const routes: Record<string, JourneyStep> = { '#property-scan': 'scan', '#builder-model': 'model', '#builder-property': 'property', '#builder-placement': 'placement', '#placement-action-front': 'streets', '#placement-action-rear': 'boundaries', '#builder-property-details': 'details', '#builder-purpose': 'purpose', '#builder-quick-checks': 'checks', '#builder-budget-stage': 'budget', '#builder-next': 'enquiry', '#builder-email': 'email' }
      const href = anchor.getAttribute('href') ?? ''
      if (href.startsWith('#summary-check-')) { event.preventDefault(); openJourneyStep('checks'); requestAnimationFrame(() => focusSummaryTarget(document, href.slice(1))); return }
      const step = routes[href]
      if (step) { event.preventDefault(); openJourneyStep(step) }
    }
    document.addEventListener('click', revealStep)
    return () => document.removeEventListener('click', revealStep)
  })
  // Review milestones apply to the current placement and editable assumptions;
  // neither visiting a step nor requesting an email establishes a passing check.
  const reviewRevision = JSON.stringify([municipalDraftKey, currentMunicipalDraft, municipalityKey, geometryRevision, placementRevision, currentAssumptions, effectiveSettings, estimateBuffers, foundationAllowanceM, scoutingHeight?.value, use])
  const detailsReviewRevision = JSON.stringify([municipalDraftKey, currentMunicipalDraft, geometryRevision, currentAssumptions?.building_type, currentAssumptions?.existing_garden_suites, currentAssumptions?.principal_building_id, currentAssumptions?.waterfront, currentAssumptions?.measurements.floor_area, estimateBuffers, foundationAllowanceM, scoutingHeight?.value])
  function boundaryReviewKey(assumptions: SiteAssumptions | null) { return JSON.stringify([geometryRevision, assumptions?.placement_revision, assumptions?.edges, assumptions?.planning_buffers_m, assumptions?.measurements.boundary, streetAdjacency]) }
  function assumptionsChanged(next: SiteAssumptions | null) {
    // Retain the prior payload during reassessment; the current-revision guard
    // excludes it from evaluation until the editor rebases the placement.
    if (!next) return
    if (siteAssumptions && siteAssumptions.property.geometry_revision === next.property.geometry_revision && siteAssumptions.placement_revision !== next.placement_revision && reviewedBoundariesFor === boundaryReviewKey(siteAssumptions)) {
      setReviewedBoundariesFor(boundaryReviewKey(next))
    }
    if (JSON.stringify(next) !== JSON.stringify(siteAssumptions)) { setSiteAssumptions(next); setReadyFor(null) }
  }
  const boundaryReviewRevision = boundaryReviewKey(currentAssumptions)
  const currentMeasurement = measurementResult?.result ?? manual?.assessment
  const geometryComplete = (!live || live.observation.buildingsState === 'available') && !!measurementResult && !!zoningCase && overlapFinding(zoningCase, measurementResult.result).complete
  const legacySummary = zoningCase ? homeownerSummary({ municipality: currentMunicipality, geometry: measurementResult?.result ?? null,
    geometryComplete,
    scenario: currentScenario, screening: currentScreening,
    assumptions: currentAssumptions, settings: effectiveSettings, mapped: mappedZoning, lookup: currentZoning, zoningBusy, zoningError: currentZoningError,
    propertyScan: propertyScan.result, propertyScanBusy: propertyScan.busy, propertyScanError: propertyScan.error, scenarioError: currentScenarioError, screeningError: currentScreeningError, onRetryAvailable: !!zoningKey }) : null
  const computedSummary = zoningCase && localProfile?.inputs.length ? municipalSummary(geometryFinding(measurementResult?.result ?? null, geometryComplete), currentMunicipal, currentScreeningError, localProfile) : legacySummary
  if (computedSummary && model.model_id === 'wcch-ch-studio') computedSummary.checks.splice(1, 0, {
    label: 'Permanent dwelling suitability', status: 'unknown',
    detail: 'C.H. Studio Pod body dimensions support a footprint comparison. Permanent residential suitability has not been established.',
    gap: { missing: 'A provider-confirmed permanent residential configuration and its supporting documents.',
      affects: 'Space on the property does not establish eligibility for a garden suite.',
      next: 'Ask West Coast Container Homes which residential configuration, foundation and documentation it can supply for this locality.', owner: 'West Coast Container Homes, then City reviewer' },
  })
  // Pending input identities apply before effects/debounce; retained findings
  // are display-only and excluded from exports and readiness.
  const checksPending = geometryPending || buffersPending || !!measurementResult && !currentAssumptions ||
    !!scenarioKey && !currentScenario && !currentScenarioError ||
    !!requestKey && !currentMunicipal && !currentScreeningError ||
    !!zoningKey && !currentZoning && !currentZoningError || propertyScan.busy
  const evaluationInputKey = JSON.stringify([municipalityKey, geometryPending, placementRevision, currentAssumptions, scenarioKey, requestKey, zoningKey, propertyScan.result, propertyScan.error, estimateBuffers, foundationAllowanceM, use])
  const displayResult = useRetainedResult({ scopeKey: geometryRevision ? JSON.stringify([municipalityKey, geometryRevision, model.model_id, modelSnapshot(model)]) : null,
    inputKey: evaluationInputKey, current: computedSummary ? { summary: computedSummary, useQualification: enquiryUseQualification(use, pathway.proposed_use, localComparisonsAvailable) } : null, pending: checksPending })
  const baseSummary = displayResult.result?.summary ?? null
  const separation = currentScenario?.additional_checks?.find(check => check.id === 'separation')
  const mainOutline = measurementResult?.site.site.buildings.find(building => building.id === currentAssumptions?.principal_building_id.value)
  const buildingMove = separation?.status === 'conflict' && separation.unit === 'm' && !currentAssumptions?.measurements.principal_separation && mainOutline && measurementResult && separation.threshold !== null
    ? buildingClearanceMove(mainOutline, measurementResult.result.input.placement, separation.threshold) : null
  const summary = baseSummary && { ...baseSummary, checks: baseSummary.checks.map(check => check.label === 'Distance from the main building' && check.status === 'conflict' && pathway.proposed_use === 'garden_suite' && buildingMove ? { ...check, resolutions: [{ edgeId: 'main-building', moveM: buildingMove.distance, detail: `Try moving ${buildingMove.distance} m away from the selected main outline to clear its approximate ${separation!.threshold} m candidate comparison. This conservative suggestion may cross a boundary or approach another building; recheck all gaps. Rooflines and legal applicability remain unverified.` }] } : check) }
  const propertyLabel = mode === 'example' ? '419 Cecelia Road · saved example' : live?.address.label ?? manual?.facts.address ?? 'User-supplied property'
  const currentAlternative: ComparisonAlternative = {
    model, propertyKey: budgetContext.property_key, propertyLabel, intendedUse: use,
    rental: rentalForProperty(rentalDrafts[model.model_id], model, currentMunicipality?.name),
    configuration: projectContext.configuration, foundationAllowanceM,
    measurement: measurementResult, placement: !placementDraft?.position.x.trim() || !placementDraft.position.y.trim() ? 'not_placed' : checksPending || !measurementResult ? 'needs_recheck' : 'current',
    summary: checksPending ? null : computedSummary,
    budget: { draft: currentBudget, context: budgetContext },
  }
  const currentPropertyAlternatives: ComparisonAlternative[] = [currentAlternative,
    ...Object.entries(alternatives).filter(([id, saved]) => id !== modelId && saved.comparison.propertyKey === budgetContext.property_key).map(([, saved]) => {
      const sharedChanged = saved.sharedKey !== sharedAlternativeKey
      const context = { ...saved.comparison.budget.context, scenario_key: costScenarioKey(saved.draft.placement, saved.draft.foundationAllowanceM, saved.draft.estimateBuffers, saved.draft.installedHeight) }
      return { ...saved.comparison, rental: rentalForProperty(rentalDrafts[saved.comparison.model.model_id], saved.comparison.model, currentMunicipality?.name), intendedUse: use, placement: sharedChanged && saved.comparison.placement !== 'not_placed' ? 'needs_recheck' as const : saved.comparison.placement,
        summary: sharedChanged ? null : saved.comparison.summary, budget: { context, draft: economicsBudget(saved.draft.budgetDraft, saved.comparison.model, context, localCostContext) } }
    }),
  ]
  const conflictKey = (check: import('../conditional_screening/HomeownerSummary').SummaryCheck) => findingAcknowledgementKey(check, { geometryRevision, measurement: measurementResult, assumptions: currentAssumptions, streets: streetAdjacency, settings: effectiveSettings, buffers: estimateBuffers, foundation: foundationAllowanceM, installedHeight: scoutingHeight?.key === additionalKey ? scoutingHeight.value : null, intendedUse: use, scan: propertyScan.result })
  const findings = summary ? summaryFindings(summary) : []
  useEffect(() => {
    // Prune old acknowledgements after a coherent input change. Pending request
    // labels are not input changes and cannot erase unrelated reviews.
    if (!currentAssumptions || !measurementResult || checksPending) return
    setAcknowledgedConflicts(previous => {
      const retained = previous.filter(key => {
        const stored = JSON.parse(key) as unknown[]
        const check = findings.find(item => item.label === stored[1])
        if (!check) return true
        const current = JSON.parse(conflictKey(check)) as unknown[]
        return JSON.stringify(stored.slice(0, 3)) === JSON.stringify(current.slice(0, 3))
      })
      return retained.length === previous.length ? previous : retained
    })
  }, [geometryRevision, placementRevision, currentAssumptions, effectiveSettings, streetAdjacency, estimateBuffers, foundationAllowanceM, scoutingHeight, use, propertyScan.result, checksPending])
  const includedFindings = findings.filter(check => !['checked', 'probable'].includes(check.status) && acknowledgedConflicts.includes(conflictKey(check)))
  const currentAcknowledgements = includedFindings.filter(check => check.status === 'conflict')
  const currentOpenQuestions = includedFindings.filter(check => check.status !== 'conflict')
  const outstandingFindings = findings.filter(check => !['checked', 'probable'].includes(check.status) && !includedFindings.includes(check))
  const readinessBusy = !measurementResult || checksPending
  const reviewReadiness = summary ? { total: findings.length, addressed: findings.length - outstandingFindings.length, busy: readinessBusy, ready: findings.length > 0 && outstandingFindings.length === 0 && !readinessBusy, targetId: outstandingFindings[0]?.targetId } : undefined
  const readinessSignature = JSON.stringify(reviewReadiness)
  const playback = useWalkthrough(visible, stop =>
    stop === 'model' || stop === 'property' || !!measurementResult && !checksPending &&
      (measurementResult.result.input.placement.centre_xy[0] === Number((stop === 'initial' ? initialExamplePosition(model) : movedExamplePosition(model)).x) &&
        measurementResult.result.input.placement.centre_xy[1] === Number((stop === 'initial' ? initialExamplePosition(model) : movedExamplePosition(model)).y)) &&
      (stop !== 'result' && stop !== 'budget' && stop !== 'enquiry' || use === demoEnquiryAnswers.intendedUse), geometryFailure)
  const playbackActive = !!playback.state && visible
  playbackLayoutRef.current = playbackActive
  const playbackStop = playback.state?.stop
  const playbackRun = playback.state?.run
  const playbackApplied = useRef('')
  useEffect(() => {
    if (!playbackActive || !playbackStop) return
    const key = `${playbackRun}:${playbackStop}`
    if (playbackApplied.current === key) return
    playbackApplied.current = key
    if (playbackStop === 'model') openJourneyStep('model', true, true)
    if (playbackStop === 'property') openJourneyStep('property', true, true)
    if (playbackStop === 'initial' || playbackStop === 'moved') openJourneyStep('placement', true, true)
    if (playbackStop === 'result') {
      setStreetDecisionFor(geometryRevision) // Deliberately unknown; no street roles supplied.
      setDemoAnswers(demoEnquiryAnswers)
      changeIntendedUse(demoEnquiryAnswers.intendedUse, 'demo')
      setProjectSettings(previous => {
        const next = applyIntendedUse(previous, demoEnquiryAnswers.intendedUse)
        return { ...next, evidence: { ...next.evidence, proposed_use: { ...next.evidence.proposed_use, origin: 'demo_supplied', note: 'Garden suite is a demo-supplied scenario, not an inferred property fact.' } } }
      })
      setProjectContext(previous => ({ ...previous, relationship: demoEnquiryAnswers.relationship, nextStep: demoEnquiryAnswers.nextStep }))
      openJourneyStep('checks', true, true)
    }
    if (playbackStop === 'budget') openJourneyStep('budget', true, true)
    if (playbackStop === 'enquiry') openJourneyStep('enquiry', true, true)
  }, [playbackActive, playbackStop, playbackRun])
  useEffect(() => {
    if (!playbackActive) return
    // Navigation outside this mounted assessment is also a takeover. Tab itself
    // is only focus movement; edits and activation cancel before their handlers.
    const takeover = (event: Event) => {
      const target = event.target as Element | null
      if (!target?.closest || target.closest('[data-playback-controls]')) return
      if (event.type === 'pointerdown') { playback.halt(); return }
      if (event.type === 'pointerup') {
        if (target.closest('svg')) window.setTimeout(playback.cancel, 0)
        return
      }
      if (event.type === 'keydown') {
        const key = (event as KeyboardEvent).key
        if (!['Enter', ' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(key)) return
      }
      playback.cancel()
    }
    for (const event of ['pointerdown', 'pointerup', 'click', 'input', 'change', 'keydown']) document.addEventListener(event, takeover, true)
    return () => { for (const event of ['pointerdown', 'pointerup', 'click', 'input', 'change', 'keydown']) document.removeEventListener(event, takeover, true) }
  }, [playbackActive])
  const currentDemoAnswers = Object.fromEntries(Object.entries(demoAnswers ?? {}).filter(([key, value]) =>
    value === (key === 'streetContext' ? streetDecisionFor === geometryRevision && !streetAdjacency.all_marked && streetAdjacency.edge_ids.length === 0 ? 'Not sure' : '' : key === 'intendedUse' ? use : projectContext[key as 'relationship' | 'nextStep']))) as EnquiryInput['demoAnswers']
  const explicitlyRenting = /^(?:a rental suite|rental suite|rental|to rent out|rent it out)$/i.test(projectContext.useNote.trim() || use.trim())
  const effectiveRentalInterest = rentalInterest ?? (explicitlyRenting ? 'rental' : null)
  const activeRental = currentAlternative.rental!
  const rentalResult = useMemo(() => effectiveRentalInterest === 'rental' ? calculateRental(activeRental) : null, [effectiveRentalInterest, activeRental])
  const economicsEstimate = useMemo(() => calculateEconomics(currentBudget, budgetContext, rentalResult), [currentBudget, budgetContextKey, rentalResult])
  const timelineContext: TimelineContext = { propertyKey: budgetContext.property_key, municipality: currentMunicipality,
    modelId: model.model_id, modelRevision: model.source_revision, snapshotId: modelSnapshot(model), configuration: budgetContext.configuration,
    pathwayKey: JSON.stringify([use, pathway, currentMunicipalDraft]), proposedUse: pathway.proposed_use }
  const timelineKey = timelineContextKey(timelineContext)
  const [timelineState, setTimelineState] = useState<{ current: TimelineDraft; archived: TimelineDraft[] }>(() => ({ current: emptyTimeline(timelineContext, model), archived: [] }))
  // Reconcile during render so stale assumptions never flash or enter an export. Keep
  // prior user work as inactive evidence, even if the user later returns to that context.
  const timelineDraft = timelineState.current.contextKey === timelineKey ? timelineState.current : emptyTimeline(timelineContext, model)
  useEffect(() => {
    setTimelineState(previous => previous.current.contextKey === timelineKey ? previous : {
      current: emptyTimeline(timelineContext, model), archived: [...previous.archived, previous.current],
    })
  }, [timelineKey])
  const timelineResult = calculateTimeline(timelineDraft, timelineContext, model)
  function updateTimeline(next: TimelineDraft) {
    setTimelineState(previous => ({ current: next, archived: previous.current.contextKey === timelineKey && previous.current.pathway === next.pathway && previous.current.schedule === next.schedule ? previous.archived : [...previous.archived, previous.current] }))
    setReadyFor(null)
  }
  const timeline = <ProjectTimelineSummary result={timelineResult} rental={rentalResult} onChange={updateTimeline} onOpen={openTimeline} />
  function updateRentalDraft(next: RentalDraft) {
    setRentalDrafts(previous => ({ ...previous, [modelId]: next }))
    setReadyFor(null)
  }
  const contextComplete = !!(use.trim() && projectContext.relationship.trim() && projectContext.nextStep.trim())
  const enquiryDoc = contextComplete && !checksPending ? withTimelineReport(withMunicipalReport(makeEnquiryDoc(), currentMunicipal), timelineResult, null) : null
  const exportMeasurement: OccupiedMeasurement | null = checksPending ? null : measurementResult ?? (manual?.assessment && manual.site ? {
    site: { case_id: 'manual', label: manual.facts.address || 'User-entered local sketch', site: manual.site }, model,
    widthOrigin: 'user', depthOrigin: 'user', result: { ...manual.assessment, checks: manual.assessment.checks.map(check => ({ ...check, source_feature_ids: [], margin_m: null, comparison: null })) },
  } : null)
  const drawingKey = exportMeasurement ? JSON.stringify([municipalityKey, exportMeasurement, currentAssumptions, currentScenario, mode, use, selectedParcelPid]) : ''
  drawingRevision.current = drawingKey
  const drawingAssets = drawingExport?.key === drawingKey ? drawingExport.assets : null
  function generateDrawing(measured: OccupiedMeasurement) {
    const style = getComputedStyle(document.documentElement)
    const token = (name: string, fallback: string) => style.getPropertyValue(name).trim() || fallback
    const labelled = selectedParcelPid ? { ...measured, site: { ...measured.site, label: `${measured.site.label} · PID ${selectedParcelPid}` } } : measured
    return renderDrawing(placementDrawing(labelled, currentAssumptions, pathway.proposed_use === 'garden_suite' ? currentScenario : null, mode === 'example', {
      ink: token('--ink', '#203238'), danger: token('--danger', '#9a3e35'), parcelFill: token('--map-parcel-fill', '#245b6833'), parcelStroke: token('--map-parcel-stroke', '#245b68'), roofFill: token('--map-roof-fill', '#665a9a55'), roofStroke: token('--map-roof-stroke', '#564881'), zoneFill: token('--map-zone-fill', '#c58a4a33'), zoneStroke: token('--map-zone-stroke', '#91602f'),
    }, enquiryUseQualification(use, pathway.proposed_use, localComparisonsAvailable)))
  }
  useEffect(() => {
    // Render only after explicit context answers and a current measurement exist.
    // This prepares a local artifact for website handoff without downloading or sending it.
    if (!contextComplete || !exportMeasurement || drawingAssets || typeof Image === 'undefined') return
    let cancelled = false
    setExportBusy(true); setExportMessage('Preparing your approximate placement sketch…')
    const timer = setTimeout(() => { void generateDrawing(exportMeasurement).then(assets => {
      if (!cancelled && drawingRevision.current === drawingKey) { setDrawingExport({ key: drawingKey, assets }); setExportMessage('Placement sketch ready to download or share.') }
    }).catch(error => { if (!cancelled) setExportMessage(error instanceof Error ? error.message : 'Could not prepare drawing. Use the download buttons to retry.') })
      .finally(() => { if (!cancelled) setExportBusy(false) }) }, 300)
    return () => { cancelled = true; clearTimeout(timer); setExportBusy(false) }
  }, [drawingKey, contextComplete])
  if (enquiryDoc && drawingAssets) {
    const paragraphs = ['I have an approximate proposed placement sketch available. Please let me know the best way to share it.']
    enquiryDoc.sections.push({ heading: 'Placement sketch', paragraphs, emailSummary: paragraphs[0], siteDetails: true })
  }
  const baseReportDoc = hasSite && !checksPending ? screeningDocument(selection, { question, sewerQuestion, intendedUse: use, timing, budget, budgetDraft: budgetInput, access, services, ...projectContext, housePlan, propertyConcern, localComparisonsAvailable, sewerScanFailed: !!propertyScan.error, municipalResult: currentMunicipal?.findings.length ? currentMunicipal : null }, measurementResult, imported, live, manual, mode === 'example', foundationAllowanceM, currentScreening, currentAssumptions, pathway, currentScenario, effectiveSettings, propertyScan.result, model) : null
  const rentalReport = withTimelineReport(withRentalReport(withMunicipalReport(baseReportDoc, currentMunicipal, true), effectiveRentalInterest === 'rental' ? activeRental : undefined, model), timelineResult, rentalResult, true)
  const reportDoc = rentalReport && economicsEstimate.payback ? { ...rentalReport, sections: [...rentalReport.sections, {
    heading: 'Simple payback', paragraphs: [`${paybackText(economicsEstimate.payback)} using ${economicsEstimate.wholeProject ? 'the whole-project estimate' : 'the priced project subtotal'} divided by annual income after running costs. Before financing and income tax.`], emailSummary: '',
  }] } : rentalReport
  if (currentTitleReference) {
    const section = titleReferenceSection(currentTitleReference)
    if (enquiryDoc) enquiryDoc.sections.splice(enquiryDoc.sections[1]?.heading === 'Preliminary concerns' ? 2 : 1, 0, section)
    if (reportDoc) reportDoc.sections.unshift(section)
  }
  if (reportDoc && !checksPending && currentAcknowledgements.length) {
    const paragraphs = currentAcknowledgements.map(check => `${check.label}: ${check.detail} Acknowledged by the user for discussion with the City/provider. The conflict remains unresolved; City agreement or an exception is not established.`)
    reportDoc.sections.push({ heading: 'Acknowledged conflicts for discussion', paragraphs, emailSummary: paragraphs.join(' ') })
  }
  if (reportDoc && currentOpenQuestions.length) {
    const paragraphs = currentOpenQuestions.map(check => `${check.label}: ${statusLabels[check.status]}. ${check.detail} Included by the user as an open question for City/provider discussion; no answer or clearance is established.`)
    reportDoc.sections.push({ heading: 'Open questions included for discussion', paragraphs, emailSummary: paragraphs.join(' ') })
  }
  if (Object.keys(currentDemoAnswers ?? {}).length) {
    const labels = { streetContext: 'street context', intendedUse: 'intended use', relationship: 'relationship', nextStep: 'requested response' }
    const paragraph = `Demo-supplied answers: ${Object.keys(currentDemoAnswers!).map(key => labels[key as keyof typeof labels]).join(', ')}. These illustrate an example enquiry; they are not facts about your property. Other answers retain their stated defaults or user attribution.`
    for (const doc of [enquiryDoc, reportDoc]) if (doc) doc.sections.unshift({ heading: 'Example answers', paragraphs: [paragraph], emailSummary: paragraph })
  }
  for (const doc of [enquiryDoc, reportDoc]) if (doc && currentMunicipality) {
    const coverage = municipalitySummary(currentMunicipality) + (mode === 'manual' && victoriaCoverage ? ' This manual sketch provides geometry only; local rule checks have not been run.' : '')
    const paragraphs = [coverage]
    if (streetAdjacency.map_source && streetAdjacency.mapped_names) {
      const names = [...new Set(Object.values(streetAdjacency.mapped_names))].join(', ')
      const source = streetAdjacency.map_source
      paragraphs.push(`The sketch uses suggested street edges from ${source.provider} (${names}), captured ${readableDate(source.captured_at_utc)}.${streetAdjacency.origin === 'edited_map' ? ' The visitor edited the street selection.' : ''}${streetAdjacency.all_marked ? '' : ' Additional street edges may be unresolved.'}`)
    }
    const waterSources = Object.values(currentAssumptions?.waterfront_map ?? {})
    if (waterSources.length) {
      const sources = [...new Set(waterSources.map(s => `${s.record_label} from ${s.provider}, captured ${readableDate(s.capture_date)}`))]
      paragraphs.push(`The sketch retains ${waterSources.length} map-suggested waterfront edge${waterSources.length === 1 ? '' : 's'}: ${sources.join('; ')}. Shoreline contact is unreviewed.`)
    }
    const section = { heading: 'Municipality and rule coverage', paragraphs, emailSummary: paragraphs.join(' '), siteDetails: true }
    doc.sections.push(section)
  }
  const draftText = enquiryDoc ? enquiryPlainText(enquiryDoc) : ''
  function applyBuffer(edgeId: string, value: number) {
    if (checksPending || buffersPending || !geometryRevision || !currentAssumptions || !summary?.checks.some(check => check.resolutions?.some(item => item.edgeId === edgeId && item.bufferM === value))) return
    setBufferSuggestion({ edgeId, value, token: ++suggestionSequence.current, geometryRevision, placementRevision })
    setReadyFor(null)
  }
  function applyMove(edgeId: string, distance: number) {
    if (checksPending || buffersPending || !geometryRevision || !summary?.checks.some(check => check.resolutions?.some(item => item.edgeId === edgeId && item.moveM === distance))) return
    if (edgeId === 'main-building' && buildingMove && distance === buildingMove.distance) {
      setMoveSuggestion({ dx: buildingMove.dx, dy: buildingMove.dy, token: ++suggestionSequence.current, geometryRevision })
      setReadyFor(null)
      openJourneyStep('placement')
      return
    }
    const edge = currentAssumptions?.edges.find(edge => edge.id === edgeId)
    const edges = currentAssumptions?.edges ?? []
    if (!edge || !distance || edges.length !== 4) return
    const vx = edge.end[0] - edge.start[0], vy = edge.end[1] - edge.start[1], length = Math.hypot(vx, vy)
    if (!length) return
    const cx = edges.reduce((sum, item) => sum + item.start[0], 0) / edges.length
    const cy = edges.reduce((sum, item) => sum + item.start[1], 0) / edges.length
    const direction = (-vy * (cx - edge.start[0]) + vx * (cy - edge.start[1])) >= 0 ? 1 : -1
    setMoveSuggestion({ dx: -vy / length * direction * distance, dy: vx / length * direction * distance, token: ++suggestionSequence.current, geometryRevision })
    setReadyFor(null)
    openJourneyStep('placement')
  }
  const nextJourneyStep: JourneyStep = !placementComplete ? 'placement' : journeyStep === 'checks' ? 'budget' : journeyStep === 'purpose' ? 'checks' : journeyStep === 'details' ? 'purpose' : boundaryMode === 'front' ? 'boundaries' : boundaryMode === 'waterfront' ? 'details' : boundaryMode === 'rear' ? 'details' : streetAdjacency.all_marked ? 'boundaries' : 'streets'
  const continuation = nextJourneyStep === 'placement' ? { label: 'Place model', hint: 'Place the unit on the map to continue.' }
    : nextJourneyStep === 'streets' ? { label: 'Mark street edges', hint: 'Position saved. Next, mark the street edges you know, or choose Not sure.' }
    : nextJourneyStep === 'boundaries' ? { label: 'Review boundaries', hint: 'Review suggested boundary roles and buffers, or leave uncertain roles unknown. Save any buffer edits before continuing.' }
    : nextJourneyStep === 'details' ? { label: 'Review property details', hint: 'Next, answer the property questions you know. You can leave the rest unknown.' }
    : nextJourneyStep === 'purpose' ? { label: 'Intended purpose', hint: use ? 'Next, review how you plan to use the unit.' : 'Next, choose how you would use the unit, or keep Not sure.' }
    : nextJourneyStep === 'budget' ? { label: 'Review project economics', hint: 'See a starting cost estimate and optionally explore rental income.' }
    : { label: 'Review placement checks', hint: 'Next, review what looks promising and which questions to include in your enquiry.' }
  const mapConcerns = findings.filter(check => check.status === 'conflict' && ['Distance to boundaries', 'Distance from the main building', 'Front boundary distance', 'Located behind the main building', 'Share of the rear yard'].includes(check.label))
  const placementResolutions = findings.flatMap(check => check.resolutions ?? [])
  const placementConcernsPanel = mapConcerns.length || placementResolutions.length ? <><p hidden={!checksPending} role="status">Updating checks · previous concerns below are awaiting the new measurements.</p><ul>{mapConcerns.map(check => <li key={check.label}><strong>{check.label}: </strong>{check.detail}</li>)}</ul>{placementResolutions.length > 0 && <FindingResolutions resolutions={placementResolutions} onApplyBuffer={applyBuffer} onMove={applyMove} disabled={checksPending || buffersPending} />}</> : undefined
  function continueWithPlacementConcerns() {
    if (checksPending) return
    const concerns = findings.filter(check => check.status === 'conflict' && (check.label === 'Space within the property' || mapConcerns.includes(check)))
    setAcknowledgedConflicts(previous => [...new Set([...previous, ...concerns.map(conflictKey)])])
    advanceJourneyStep(nextJourneyStep)
  }
  function acknowledgeFinding(check: import('../conditional_screening/HomeownerSummary').SummaryCheck) {
    if (checksPending) return
    const key = conflictKey(check)
    const removing = acknowledgedConflicts.includes(key)
    setAcknowledgedConflicts(previous => removing ? previous.filter(item => item !== key) : [...previous, key])
    setReadyFor(null)
    if (removing) return
    const index = findings.findIndex(item => item.label === check.label)
    const next = [...findings.slice(index + 1), ...findings.slice(0, index)].find(item =>
      !['checked', 'probable'].includes(item.status) && !acknowledgedConflicts.includes(conflictKey(item)))
    requestAnimationFrame(() => focusSummaryTarget(document, next?.targetId ?? 'builder-enquiry-title', 'start'))
  }
  const summaryPanel = summary && <>{!checksRevealed && <p className="builder-checks-preview">Your preliminary checks will appear after property details and intended purpose.</p>}<div id="builder-checks-disclosure" hidden={!checksRevealed}><HomeownerSummary onEnquire={journeyStep === 'checks' && !playback.state ? () => advanceJourneyStep('enquiry') : undefined} updating={displayResult.updating} useQualification={displayResult.result?.useQualification} onApplyBuffer={applyBuffer} onMove={applyMove} actionsDisabled={buffersPending || checksPending} acknowledged={includedFindings.map(check => check.label)} onAcknowledge={acknowledgeFinding} summary={summary} onNavigate={navigateFlag} continuation={{ ...continuation, onContinue: () => advanceJourneyStep(nextJourneyStep) }} />{journeyStep === 'checks' && <>
      <p>{continuation.hint}</p>
      <FloatingNext active><button className="builder-continue" type="button" disabled={buffersPending || checksPending} onClick={() => advanceJourneyStep(nextJourneyStep)}>Next: {continuation.label}<span aria-hidden="true"> →</span></button></FloatingNext>
    </>}</div></>
  const placementContinuation = summary && ['placement', 'streets', 'boundaries'].includes(journeyStep) && <div className="homeowner-summary__continue">{buffersPending && <p className="placement-action-status">Save planning buffers before continuing</p>}<div className="step-action"><button className="builder-continue" type="button" disabled={buffersPending} onClick={() => advanceJourneyStep(nextJourneyStep)}>Next: {continuation.label}<span aria-hidden="true"> →</span></button><StepInfo label={continuation.label}>{continuation.hint} You can continue with open questions. Existing findings and unanswered questions remain in your enquiry.</StepInfo></div></div>
  function changeProperty() {
    setJourneyStep('property')
    if (mode === 'live') {
      siteEdited(); setLive(null); setPropertyReset(value => value + 1)
      setPropertyFocusRequest(previous => previous + 1)
    } else {
      setManualOpened(false)
      addressQuery.current = ''
      changeMode('live')
    }
    setExpanded({ property: true, placement: false, next: false, email: false })
  }
  function advanceJourneyStep(step: JourneyStep) {
    if (journeyStep === 'streets' && ['boundaries', 'details', 'purpose', 'checks', 'budget', 'enquiry', 'email'].includes(step) && !hasStreetAnswer) { setStreetSkipTarget(step); return }
    if (journeyStep === 'boundaries') setReviewedBoundariesFor(boundaryReviewRevision)
    if (journeyStep === 'details') setReviewedDetailsFor(detailsReviewRevision)
    if (journeyStep === 'purpose') setReviewedPurposeFor(use)
    if (journeyStep === 'checks') setReviewedChecksFor(reviewRevision)
    openJourneyStep(step)
  }
  function openJourneyStep(step: JourneyStep, answered = false, playbackTransition = false) {
    if (!answered && zoningCase && ['boundaries', 'details', 'purpose', 'checks', 'budget', 'enquiry', 'email'].includes(step) && !hasStreetAnswer) { setStreetSkipTarget(step); return }
    if (!propertyComplete && !(step === 'scan' && propertySelected) && step !== 'model' && step !== 'property') step = 'property'
    if (!zoningCase && (step === 'streets' || step === 'boundaries' || step === 'details')) step = 'placement'
    setEditingPurpose(false)
    setJourneyStep(step)
    if (step === 'checks') setChecksRevealed(true)
    if (step === 'streets') changeBoundaryMode('front')
    if (step === 'boundaries') changeBoundaryMode('rear', true)
    if (step === 'placement' || step === 'details' || step === 'purpose') setBoundaryMode('place')
    setExpanded({ property: step === 'property', placement: !['property', 'scan', 'model', 'budget', 'enquiry', 'email'].includes(step), next: step === 'enquiry', email: step === 'email' })
    if (playbackTransition) return // Playback owns one scroll after the target renders.
    requestAnimationFrame(() => {
      if (playbackActive || !visible) return
      focusJourneyStep(step)
    })
  }
  function focusJourneyStep(step: JourneyStep) {
    if (step === 'property') {
      if (showPropertyOptions && document.getElementById('property-options-title')) {
        focusSummaryTarget(document, 'property-options-title', 'start')
        return
      }
      const focused = mode === 'manual' ? focusAssessmentField('manual-address', 'center') : focusAssessmentField('sd-address')
      if (!focused) focusSummaryTarget(document, 'builder-property-title', 'start', 'instant')
      return
    }
    if (step === 'model') {
      if (comparingDetached) focusSummaryTarget(document, 'replacement-plans-title', 'start')
      else focusAssessmentField('builder-model-choice')
      return
    }
    const targets: Record<Exclude<JourneyStep, 'property' | 'model'>, string> = {
      scan: 'property-scan-title', placement: zoningCase ? 'builder-placement-map-title' : 'builder-placement-title', streets: 'placement-action-front',
      boundaries: 'placement-action-rear', details: 'building-type', purpose: propertyPurpose === 'captured' ? 'builder-purpose-title' : 'builder-intended-use',
      checks: 'builder-quick-checks-title', budget: 'builder-budget-title', enquiry: 'builder-enquiry-title',
      email: contextComplete ? 'builder-provider-website' : 'builder-contact-context',
    }
    // Step changes reveal a new task immediately; a pending page reset must not
    // compete with a smooth scroll and strand its focused control offscreen.
    focusSummaryTarget(document, targets[step], step === 'purpose' ? 'center' : 'start', 'instant')
  }
  useEffect(() => {
    const focusProperty = propertyFocusRequest !== focusedPropertyRequest.current
    if (!visible || (!focusProperty && (!landing || landing === 'example'))) return
    let active = true
    requestAnimationFrame(() => {
      if (!active || playbackLayoutRef.current || economicsOpen || timelineOpen || pendingEntry) return
      focusedPropertyRequest.current = propertyFocusRequest
      if (focusProperty) focusJourneyStep('property')
      else if (landing === 'model') focusJourneyStep('model')
      else focusJourneyStep(propertyComplete ? journeyStep : 'property')
    })
    return () => { active = false }
  }, [visible, landing, propertyFocusRequest])
  function reviewPlacementProjection() {
    setExpanded({ property: false, placement: true, next: false, email: false })
    if (journeyStep === 'placement') {
      requestAnimationFrame(() => focusSummaryTarget(document, 'placement-projections', 'start'))
      return
    }
    projectionFocusPending.current = true
    changeBoundaryMode('place')
  }
  function navigateFlag(target: string) {
    if (target === 'property-scan') { openJourneyStep('scan'); return }
    const propertyFact = target.startsWith('municipal-input-') || ['building-type', 'existing-suites', 'principal-building', 'waterfront-lot', 'zsa-floor-area', 'separation-measurement-choice', 'scouting-height', 'scouting-area-buffer'].includes(target)
    if (!propertyFact && !['street-side', 'boundary-roles', 'boundary-offsets', 'placement-map', 'builder-intended-use'].includes(target)) setChecksRevealed(true)
    setJourneyStep(propertyFact ? 'details' : target === 'street-side' ? 'streets' : target === 'boundary-roles' || target === 'boundary-offsets' ? 'boundaries' : target === 'placement-map' ? 'placement' : 'checks')
    if (propertyFact || target === 'placement-map') setBoundaryMode('place')
    if (target === 'boundary-roles' || target === 'boundary-offsets') { changeBoundaryMode('rear'); setBoundaryEditorOverride(true) }
    if (target === 'street-side') { changeBoundaryMode('front'); target = 'placement-action-front' }
    if (target === 'builder-intended-use') { openJourneyStep('purpose'); return }
    if (target === 'zoning-retry') { setZoningRetry(value => value + 1); return }
    if (target === 'retry-scenario') { setScenarioRetry(value => value + 1); return }
    if (target === 'retry-screening' || target === 'retry-municipal') { setConditionalRetry(value => value + 1); return }
    setExpanded({ property: false, placement: true, next: false, email: false })
    requestAnimationFrame(() => focusSummaryTarget(document, target, 'start'))
  }
  const placementSummary = currentMeasurement
    ? `Measured observation · ${currentMeasurement.checks.some(check => check.relation === 'outside' || check.relation === 'touches' || check.relation === 'positive_area_overlap') ? 'conflict observed' : 'review captured geometry'}${measurementResult?.result.checks.some(check => check.comparison === 'shortfall') ? ' · clearance shortfall' : ''} · ${currentMunicipal ? 'conditional candidate zoning checks available' : 'zoning comparison unresolved'}. Expand to review distances and findings.`
    : 'No current measurement. Placement can remain unknown in your enquiry.'

  const enquiryReady = !!enquiryDoc && readyFor === draftText
  const progressCallback = useRef(onProgressChange)
  progressCallback.current = onProgressChange
  // Commit the assessment rail before a takeover measures its destination.
  useLayoutEffect(() => { progressCallback.current?.({ walkthroughActive: playbackActive, reviewReadiness, checksAvailable: checksRevealed, propertySelected, propertyFirst, choosingModel, comparingDetached,
    model: modelReady, property: propertyComplete, placement: placementComplete, streets: !!geometryRevision && hasStreetAnswer, boundaries: reviewedBoundariesFor === boundaryReviewRevision, details: reviewedDetailsFor === detailsReviewRevision, purpose: reviewedPurposeFor === use, checks: reviewedChecksFor === reviewRevision, enquiry: enquiryReady, email: !!draftText && (websiteRequestedFor === draftText || emailRequestedFor === JSON.stringify([draftText, recipient, includeSiteDetails])), handoff: websiteRequestedFor === draftText ? 'website' : 'email', current: journeyStep, mapAvailable: propertyComplete ? !!zoningCase : undefined }) }, [propertySelected, propertyFirst, modelReady, choosingModel, comparingDetached, playbackActive, checksRevealed, zoningCase, propertyComplete, placementComplete, enquiryReady, geometryRevision, hasStreetAnswer, reviewedBoundariesFor, reviewedDetailsFor, reviewedChecksFor, reviewRevision, detailsReviewRevision, boundaryReviewRevision, reviewedPurposeFor, use, websiteRequestedFor, emailRequestedFor, draftText, recipient, includeSiteDetails, journeyStep, readinessSignature])
  useEffect(() => { setReadyFor(null) }, [draftText])
  const emailBody = enquiryDoc ? enquiryEmailBody(enquiryDoc, includeSiteDetails) : ''
  const emailSubject = enquiryDoc?.example ? `Saved example only — ${model.name} question` : includeSiteDetails ? enquiryDoc?.title ?? `${model.name} feasibility enquiry` : `${model.name} feasibility enquiry`
  useEffect(() => { setEmailMessage('') }, [emailBody, emailSubject])
  const emailTooLong = !!enquiryDoc && (!emailDraftUrl('mailto', recipient, emailSubject, emailBody) || !emailDraftUrl('gmail', recipient, emailSubject, emailBody)) && validRecipient(recipient)
  const shortEmailBody = enquiryDoc?.example
    ? `SAVED EXAMPLE ONLY — not my property. I will paste the full reviewed ${model.name} enquiry into this draft before sending.`
    : `I have prepared a ${model.name} enquiry. I will paste the full reviewed text into this draft before sending.`
  function openDraft(kind: 'mailto' | 'gmail') {
    if (checksPending || !enquiryDoc) return
    const url = emailDraftUrl(kind, recipient, emailSubject, emailTooLong ? shortEmailBody : emailBody)
    if (!url) { setEmailMessage('Enter one valid email address without line breaks.'); return }
    try {
      if (kind === 'mailto') window.location.href = url
      else window.open(url, '_blank', 'noopener,noreferrer')
      setEmailRequestedFor(JSON.stringify([draftText, recipient, includeSiteDetails]))
      setWebsiteRequestedFor(null)
      setJourneyStep('email')
      setEmailMessage(emailTooLong
        ? 'Short placeholder draft requested. If no compose window opens, copy the full email body above into a new message. Nothing was sent.'
        : 'Email draft requested. If no compose window opens, copy the email body above into a new message. Nothing was sent.')
    } catch {
      setEmailMessage('The browser could not request an email draft. Copy the email body above into a new message. Nothing was sent.')
    }
  }
  async function copyEmailBody() {
    if (checksPending || !enquiryDoc) return
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable')
      await navigator.clipboard.writeText(emailBody)
      setEmailMessage('Full email body copied.')
    } catch { setEmailMessage('Clipboard unavailable. Select and copy the email body above.') }
  }
  const technicalEvidence = { schema_version: 'builder-evidence.v1', property_title_reference: currentTitleReference, project_timeline: { result: timelineResult, first_year_income: firstYearIncome(timelineResult, rentalResult), archived_drafts: timelineState.archived }, municipal_evaluation: currentMunicipal, municipal_input_draft: { context: municipalDraftKey, values: currentMunicipalDraft }, rental_scenario: effectiveRentalInterest === 'rental' || rentalDrafts[model.model_id] ? rentalEvidence(activeRental, model) : null, municipality: currentMunicipality, project_budget: budgetInput ? { ...budgetEvidence(currentBudget, budgetContext), payback: economicsEstimate.payback, payback_cost_basis: economicsEstimate.payback ? economicsEstimate.subtotal : null, fee_references: victoriaBudget ? [victoriaBuildingPermitReference] : [] } : null, demo_answer_provenance: Object.fromEntries(Object.entries(currentDemoAnswers ?? {}).map(([key, value]) => [key, { value, origin: 'demo_supplied' }])), evaluation_state: checksPending ? 'updating' : 'current', planning_comparison_scope: { selected_use: pathway.proposed_use, garden_suite_comparisons_applied: localComparisonsAvailable && pathway.proposed_use === 'garden_suite', raw_scenario_results: 'Exploratory candidate comparisons; withheld from homeowner findings and recipient documents when intended use is unknown or outside the garden-suite scenario.' }, enquiry_inputs: { question, sewerQuestion, intendedUse: use, timing, budget, access, services, ...projectContext, housePlan }, model_catalogue: { snapshot_id: modelSnapshot(model), model }, acknowledged_conflicts_for_discussion: currentAcknowledgements, open_questions_for_discussion: currentOpenQuestions, review_readiness: reviewReadiness, foundation_scenario: { allowance_m: foundationAllowanceM, basis: 'planning_assumption', used_in_preliminary_height: currentScenario?.additional_checks?.some(check => check.id === 'height' && check.basis.startsWith('advertised height')) ?? false }, selection, live, manual, example: mode === 'example' ? exampleCase : null, measurement: measurementResult, zoning_site_assumptions: currentAssumptions, project_settings: zoningCase ? effectiveSettings : null, street_prefill: streetPrefill, waterfront_prefill: waterfrontPrefill, municipal_zoning_lookup: currentZoning, municipal_zoning_error: currentZoningError || null, property_scan: propertyScan.result, property_scan_error: propertyScan.error || null, placement_scenario_request: scenarioRequest, placement_scenario_result: currentScenario, conditional_screening: currentScreening }
  const exportIdentity = JSON.stringify([geometryRevision, model.model_id, modelSnapshot(model), checksPending, enquiryDoc, reportDoc, drawingKey, technicalEvidence])
  const latestExportIdentity = useRef(exportIdentity); latestExportIdentity.current = exportIdentity
  function downloadMarkdown(report = false) {
    if (checksPending) return
    if (!report) { void exportPlacement('markdown'); return }
    if (!reportDoc) return
    downloadFile('prefab-supporting-report.md', enquiryMarkdown(reportDoc) + '\nComplete coordinates, inputs and calculations are available in the separate technical evidence JSON download.\n', 'text/markdown;charset=utf-8')
  }
  async function exportPlacement(kind: 'enquiry-pdf' | 'png' | 'pdf' | 'package' | 'email' | 'markdown') {
    if (!contextComplete || !enquiryDoc || checksPending || exportBusy) return
    if (kind === 'email' && !validRecipient(recipient)) { setExportMessage('Enter a valid recipient email.'); return }
    const capturedKey = drawingKey
    const capturedIdentity = exportIdentity
    const assertCurrent = () => { if (latestExportIdentity.current !== capturedIdentity) throw new Error('Inputs changed during export. Save the updated enquiry when checks finish.') }
    setExportBusy(true); setExportMessage('Preparing export…')
    try {
      let assets = drawingAssets
      const attach = kind !== 'email' || includeSiteDetails
      if (exportMeasurement && attach && !assets) {
        assets = await generateDrawing(exportMeasurement)
        if (drawingRevision.current !== capturedKey) throw new Error('Placement changed during export. Generate the current sketch again.')
      }
      assertCurrent()
      if (kind === 'enquiry-pdf') {
        const bytes = await renderEnquiryPdf(enquiryDoc, assets)
        assertCurrent()
        downloadFile('prefab-enquiry.pdf', new Uint8Array(bytes).buffer, 'application/pdf')
      } else if (kind === 'png' || kind === 'pdf') {
        if (!assets) throw new Error('Measure a current placement first.')
        downloadFile(`prefab-placement.${kind}`, new Uint8Array(assets[kind]).buffer, kind === 'png' ? 'image/png' : 'application/pdf')
      } else if (kind === 'markdown') {
        downloadFile('prefab-enquiry.md', enquiryMarkdown(withPlacementSketch(enquiryDoc, assets ? 'An approximate proposed placement sketch is included below; it is not a survey or approved site plan.' : null)) + (assets ? `\n## Approximate proposed placement\n\n![Approximate proposed placement](${assets.pngUrl})\n` : ''), 'text/markdown;charset=utf-8')
      } else if (kind === 'email') {
        const attachedDoc = withPlacementSketch(enquiryDoc, assets && includeSiteDetails ? 'I’ve attached an approximate proposed placement sketch for discussion. It is not a survey or approved site plan.' : null)
        const body = enquiryEmailBody(attachedDoc, includeSiteDetails)
        downloadFile('prefab-enquiry.eml', attachedEmail(recipient, emailSubject, body, assets && includeSiteDetails ? assets.png : undefined), 'message/rfc822')
        setEmailRequestedFor(JSON.stringify([draftText, recipient, includeSiteDetails])); setWebsiteRequestedFor(null)
      } else {
        const { zipSync } = await import('fflate')
        assertCurrent()
        const files = enquiryPackageFiles(enquiryDoc, reportDoc, [...preparationChecklist({ intendedUse: use, timing, budget, access, services, ...projectContext }), ...currentOpenQuestions.map(item => `${item.label}: unresolved; included for discussion.`)], technicalEvidence, assets)
        downloadFile('prefab-enquiry-package.zip', new Uint8Array(zipSync(files)).buffer, 'application/zip')
      }
      if (assets) setDrawingExport({ key: capturedKey, assets })
      setExportMessage(kind === 'email' ? 'Unsent .eml draft downloaded. Open it in your email app and check the recipient, body and attachment before sending. Some clients open .eml as a message rather than an editable draft; use the text and drawing downloads if needed.' : 'Export downloaded. Review the approximate drawing and enquiry before sharing.')
    } catch (error) { setExportMessage(exportFailureMessage(error)) }
    finally { setExportBusy(false) }
  }
  const playbackCaptions = {
    model: `Explore ${model.provider} ${model.name} using its published nominal dimensions.`,
    property: '419 Cecelia Road, City of Victoria: saved, partial map outlines; this is not your property.',
    initial: 'Check the starting position against the mapped parcel and roofline.',
    moved: 'Move away from the mapped overlap. The current evaluator checks this new position.',
    result: `${measurementResult && overlapFinding(measurementResult.site, measurementResult.result).complete && !overlapFinding(measurementResult.site, measurementResult.result).conflicts.length ? 'This position avoids the mapped overlap. ' : 'Inspect the current placement findings. '}Garden suite is an example scenario. Street context stays Not sure; planning questions still need review.`,
    budget: `Explore the ${model.name} planning subtotal and the costs still open. Take over to adjust the estimate or continue to enquiry.`,
    enquiry: 'Review this editable, unsent enquiry. The builder can advise which information to gather next.',
  }
  const playbackScrolled = useRef('')
  useEffect(() => {
    const expectedStep = playbackStop === 'initial' || playbackStop === 'moved' ? 'placement' : playbackStop === 'result' ? 'checks' : playbackStop
    if (journeyStep !== expectedStep) return
    const scrollKey = `${playbackRun}:${playbackStop}`
    if (playbackScrolled.current === scrollKey) return
    if (!playbackActive || !playbackStop) return
    const target = playbackStop === 'model' ? '#builder-title' : playbackStop === 'property' ? '#builder-property-title'
      : playbackStop === 'result' ? '#builder-quick-checks' : playbackStop === 'budget' ? '#builder-budget-title'
      : playbackStop === 'enquiry' ? '#builder-unsent-preview' : '#placement-map .occupied-map-heading'
    const frame = requestAnimationFrame(() => {
      const controls = playbackControls.current
      if (!controls || !playbackLayoutRef.current || !journeyVisible.current) return
      const element = builder.current?.querySelector(target)
      if (!element || element.closest('[hidden]')) return
      builder.current?.style.setProperty('--playback-height', `${controls.getBoundingClientRect().height}px`)
      playbackScrolled.current = scrollKey
      element.scrollIntoView?.({ block: 'start', behavior: 'instant' })
    })
    return () => { if (typeof cancelAnimationFrame !== 'undefined') cancelAnimationFrame(frame) }
  }, [playbackActive, playbackStop, playbackRun, journeyStep, expanded, !!enquiryDoc])
  const playbackFinished = playback.state?.finished
  const playbackCanAdvance = playback.ready && !playback.state?.skipping
  const playbackCanSkip = !playback.state?.skipping && playbackStop !== 'result'
  function takeOverWalkthrough(trigger: HTMLButtonElement) {
    const target = playbackStop === 'model' ? 'builder-model-choice' : playbackStop === 'property' ? 'builder-property-title'
      : playbackStop === 'result' ? 'builder-quick-checks-title' : playbackStop === 'budget' ? 'builder-economics-open'
      : playbackStop === 'enquiry' ? 'builder-use' : 'builder-placement-map-title'
    takeoverFocus.current = { target, trigger }
    playback.cancel()
  }
  useLayoutEffect(() => {
    if (playbackActive) return
    const takeover = takeoverFocus.current
    takeoverFocus.current = null
    if (!takeover || !visible) return
    const frame = requestAnimationFrame(() => {
      if (document.activeElement !== document.body && document.activeElement !== takeover.trigger) return
      if (takeover.target === 'builder-quick-checks-title') focusJourneyStep('checks')
      else focusSummaryTarget(document, takeover.target, takeover.target === 'builder-use' ? 'center' : 'start', 'instant')
    })
    return () => cancelAnimationFrame(frame)
  }, [playbackActive, visible])
  const modelOverview = <>
    <p><strong>{model.name}</strong> · {original('nominal_exterior_width')} × {original('nominal_exterior_depth')} · advertised height {original('advertised_overall_height')}. Provider dimensions are unreviewed.</p>
    <p>Explore a placement, review potential concerns, and prepare a question for the provider.</p>
    <p className="metadata">Model questions, placements, configuration and budget drafts stay in this open assessment. Changing property starts fresh placements and estimates. Reloading clears the current assessment. If a recovery copy was saved, you can recover the prepared enquiry text in this tab.</p>
  </>
  function backToPropertyOptions() {
    if (propertyPurpose === 'captured') changeIntendedUse('', 'leave_path')
    setPropertyStage('options')
    setJourneyStep('property')
  }
  function explorePropertyOption(next: 'model' | 'replacement') {
    setHousePlan(next === 'replacement' ? 'replace' : 'keep')
    if (next === 'model' && propertyPurpose !== 'edited') changeIntendedUse('Garden suite', 'garden_path')
    if (next === 'replacement') {
      if (propertyPurpose === 'captured') changeIntendedUse('', 'leave_path')
      setOpenedReplacement(true)
    }
    if (modelReady) {
      setPlacementSeed(placementDraft)
      setMeasurementResult(null)
      setGeometryPending(false)
      setChecksRevealed(false)
    }
    setExpanded(previous => ({ ...previous, property: false }))
    setJourneyStep('model')
    if (next === propertyStage) focusJourneyStep('model')
    else setPropertyStage(next)
  }
  const ModelHeading = propertyFirst ? 'h2' : 'h1'
  const modelPanel = (modelReady || choosingModel) && <section className={mode === 'example' ? 'builder-hero' : 'builder-hero builder-entry-model'} id="builder-model" aria-labelledby="builder-title">
      <p className="eyebrow">{mode === 'example' ? 'Example assessment' : 'Assessment'} · {model.provider}</p>
      <ModelHeading id="builder-title">{choosingModel ? 'Choose a garden-suite model to try' : `Explore ${model.name} on your site`}</ModelHeading>
      {choosingModel && <p>{live?.address.label}</p>}
      <div className="builder-entry-model-choice">
        <label htmlFor="builder-model-choice">Choose a model</label>
        <select id="builder-model-choice" value={modelId} onChange={event => switchModel(event.target.value)}>{journeyCatalogue.models.map(item => <option key={item.model_id} value={item.model_id}>{item.provider} · {item.name}{item.model_id === historicalModel300.model_id ? ' (October 2026 example)' : ''}</option>)}</select>
      </div>
      {choosingModel && <ModelFootprint model={model} />}
      {choosingModel && <div className="sr-actions">
        <button type="button" className="sr-primary" onClick={() => setPropertyStage('assessment')}>Try this model</button>
        <button type="button" onClick={backToPropertyOptions}>Back to property options</button>
      </div>}
      {modelId === historicalModel300.model_id && <p className="metadata">{historicalModelNote}</p>}
      {!choosingModel && modelId === 'aux-240' && <p className="metadata">Demo configuration · {model.configuration}</p>}
      <p className={mode === 'example' ? 'notice' : 'metadata builder-entry-scope'}>Preliminary exploration · nothing is sent automatically.</p>
      {mode === 'example' && modelOverview}
      <details className="builder-model-overview"><summary>About {model.name} · photos, price and specifications</summary>
      {mode !== 'example' && modelOverview}
      <ModelImage model={model} />
      <PriceTiming model={model} />
      {model.model_id === 'wcch-ch-studio' && <p className="notice">Observational footprint comparison only. Permanent dwelling suitability is unconfirmed; ask West Coast Container Homes about this exact configuration before pursuing residential use.</p>}
      <details><summary>Configuration and what to confirm next</summary><p>{model.configuration}</p><p>{model.intended_use_note}</p><p>{model.installation_note}</p><ul>{model.missing_facts.map(item => <li key={item}>{item}</li>)}</ul><p>Public-source observations, unreviewed. Demo availability is separate from accepted data publication.</p></details>
      <details className="builder-model-details"><summary>Model photos, specifications and sources</summary>
      <div className="builder-specs" aria-label="Captured model information">
        <div><strong>{original('nominal_exterior_width')} × {original('nominal_exterior_depth')}</strong><span>Provider nominal exterior rectangle · {metres('nominal_exterior_width')} × {metres('nominal_exterior_depth')}</span></div>
        <div><strong>{original('advertised_overall_height')}</strong><span>Advertised exterior height; installed regulatory height and datum unknown</span></div>
        <div><strong>{original('manufacturer_footprint')}</strong><span>Provider footprint; roof projections and regulatory area unverified</span></div>
      </div>
      <p className="metadata">{model.provider} · {model.name} public product page · captured {readableDate(model.sources[0]?.captured_at)} · {model.review_status}; manufacturer revision unknown. {modelId === historicalModel300.model_id ? 'Original page unavailable. The captured source is in the catalogue record below' : <a href={model.provider_url} target="_blank" rel="noreferrer">Provider source page</a>}.</p>
      <p className="metadata">{model.footprint_note} {model.height_note} {model.service_area_note}</p>
      <TechnicalDetails title="Catalogue source and exact model record"><pre>{JSON.stringify({ snapshot_id: modelSnapshot(model), model }, null, 2)}</pre></TechnicalDetails>
      </details>
      </details>
    </section>
  return <PlaybackLayout.Provider value={playbackActive}><div ref={builder} className="builder-demo" data-playback={playbackActive || undefined}>
    <div hidden={economicsOpen || timelineOpen}>

    {playbackActive && playbackStop && <section ref={playbackControls} data-playback-controls className="builder-playback" aria-label="Walkthrough controls" onKeyDown={event => {
      if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault()
    }}>
      <span className="builder-playback-progress">{walkthroughProgress(playbackStop)}</span>
      <div className="builder-playback-actions">
        <button type="button" aria-disabled={playbackStop === 'model' || undefined} tabIndex={playbackStop === 'model' ? -1 : undefined} onClick={playback.back}>Back</button>
        <button className="builder-continue" type="button" aria-disabled={!playbackFinished && !playbackCanAdvance || undefined} onClick={event => {
          if (playbackFinished) takeOverWalkthrough(event.currentTarget)
          else playback.next()
        }}>{playbackFinished ? 'Let me try' : 'Next'}</button>
        <button hidden={playbackFinished} type="button" aria-disabled={!playbackCanSkip || undefined} tabIndex={playbackCanSkip ? undefined : -1} onClick={playback.skip}>Skip to result</button>
        <button hidden={playbackFinished} type="button" onClick={event => takeOverWalkthrough(event.currentTarget)}>Let me try</button>
      </div>
      <p aria-live="polite">{playbackFinished ? 'Walkthrough complete. ' : ''}{playbackCaptions[playbackStop]}</p>
      <p className="builder-playback-status" role="status">{playbackStop === 'model' || playbackStop === 'property' ? '' : geometryFailure ? 'Placement check unavailable.' : playback.ready ? 'Current checks ready.' : 'Waiting for current checks…'}</p>
    </section>}
    {mode === 'example' && !playbackActive && <button type="button" onClick={() => setPendingEntry({ example: true, modelId: modelId === historicalModel300.model_id ? modelId : defaultJourneyModel.model_id, walkthrough: true })}>Replay walkthrough</button>}
    <dialog ref={streetDialog} aria-labelledby="street-context-title" aria-describedby="street-context-reason" className="builder-street-dialog" onCancel={() => setStreetSkipTarget(null)}>
      <h2 id="street-context-title">Street context needed</h2>
      <p id="street-context-reason">Street frontage can affect legal front, side and rear classifications, required distances, and where a garden suite may be placed. If you’re unsure, you can continue—but checks that depend on street context will remain unresolved.</p>
      <p>Your marks record your observations; they do not establish legal frontage.</p>
      <div className="builder-street-dialog-actions">
        <button type="button" onClick={() => { setStreetSkipTarget(null); openJourneyStep('streets'); }}>Mark streets</button>
        <button type="button" onClick={() => { const target = streetSkipTarget; toggleStreet(null); setStreetSkipTarget(null); if (target) openJourneyStep(target, true); }}>I’m not sure—continue</button>
        <button type="button" onClick={() => { const target = streetSkipTarget; clearDemoAnswer('streetContext'); setStreetDecisionFor(geometryRevision); setStreetMarks({ revision: geometryRevision, data: { edge_ids: [], all_marked: true, completion_method: 'explicit_confirmation', origin: 'user' } }); setReadyFor(null); setStreetSkipTarget(null); if (target) openJourneyStep(target, true); }}>No edges border a street</button>
      </div>
    </dialog>
    <dialog ref={entryDialog} onCancel={() => { setPendingEntry(null); requestAnimationFrame(() => document.getElementById('builder-model-choice')?.focus()) }} aria-labelledby="example-replace-title">
      <h2 id="example-replace-title">Open the example assessment?</h2>
      <p>This replaces your selected model, property, placement and property review answers with {journeyCatalogue.models.find(item => item.model_id === pendingEntry?.modelId)?.name ?? model.name} on a saved Victoria property. Example inputs replace the local project answers too. Nothing is sent; you can keep your current assessment.</p>
      <div className="sr-actions"><button type="button" autoFocus onClick={() => { entryDialog.current?.close(); setPendingEntry(null); document.getElementById('builder-model-choice')?.focus() }}>Keep current assessment</button><button type="button" onClick={() => { if (pendingEntry) applyEntry(pendingEntry); entryDialog.current?.close(); setPendingEntry(null); document.getElementById('builder-model-choice')?.focus() }}>Load example assessment</button></div>
    </dialog>
    {!propertyFirst && modelPanel}

    {/* Playback reports readiness in its stable player; removing a second banner here would move its destination. */}
    {modelReady && checksPending && !playbackActive && <p role="status">Updating checks. {summary ? 'Previous findings are shown for reference; ' : ''}copy and save will use the updated results when ready.</p>}
    <EnquiryRecovery enquiry={!checksPending && (expanded.next || enquiryReady) ? draftText : null} report={reportDoc ? enquiryPlainText(reportDoc) : null} technicalEvidence={JSON.stringify(technicalEvidence, null, 2)} />
    <section className="builder-stage" id="builder-property" aria-label={showPropertyOptions ? 'Selected property' : undefined} aria-labelledby={showPropertyOptions ? undefined : 'builder-property-title'}>
    {!showPropertyOptions && <>
    {propertyFirst
      ? <h1 id="builder-property-title">{live ? 'Your property' : 'Find your property'}</h1>
      : <h2 id="builder-property-title">{mode === 'example' ? 'Could this fit on your property?' : 'Find your property'}</h2>}
    <p>{propertySelected ? (mode === 'example' ? 'Saved Victoria example selected.' : live ? live.address.label : `${manual?.facts.address || selection?.candidate?.address.value || selection?.manual.address.value || 'Site description'} · user-supplied; unverified.`) : 'Choose an address result or confirm a manual site description to continue.'}</p>
    {propertySelected && <button type="button" aria-expanded={expanded.property} aria-controls="builder-property-content" onClick={() => {
      if (propertyFirst && modelReady && !expanded.property) openJourneyStep('property')
      else toggleStep('property')
    }}>{expanded.property ? 'Collapse property' : 'Review or change property'}</button>}
    </>}
    <div id="builder-property-content" hidden={propertySelected && !expanded.property && !showPropertyOptions}>
    {mode === 'live' && <SiteDiscovery autoProceed renderSelection={showPropertyOptions ? (selected, actions) =>
      <PropertyOptions key={selected.parcel.id} selected={selected} opportunity={opportunity} zoning={currentZoning} scan={propertyScan.result}
        municipalityMismatch={currentMunicipality?.origin === 'user' && currentMunicipality.name !== observedMunicipality?.name}
        checkingZone={!!zoningKey && !currentZoning && !currentZoningError} onChangeAddress={changeProperty} {...actions}
        onExploreGarden={() => explorePropertyOption('model')} onExploreDetached={() => explorePropertyOption('replacement')} /> : undefined} municipality={currentMunicipality} onMunicipalityChange={changeMunicipality} resetKey={propertyReset} inspectKey={propertyInspect} initialQuery={addressQuery.current} onQueryChange={query => { addressQuery.current = query }} onConfirm={next => { siteEdited(); setLive(next); if (next) { setManualOpened(false); setExpanded(previous => ({ ...previous, property: false })) } }} onManual={() => changeMode('manual')} />}
    {mode === 'example' && <p>Example property—not your property. <button type="button" onClick={() => changeMode('live')}>Enter your address instead</button></p>}
    {mode === 'manual' && <><button type="button" onClick={() => changeMode('live')}>Back to address search</button><MunicipalityCoverage value={currentMunicipality} onChange={changeMunicipality} />{victoriaCoverage && <p>Manual sketches provide geometry checks. Choose a supported mapped property for city-specific rule comparisons.</p>}</>}
    {mode === 'retained' && <SitePreparation draft={draft} onDraftChange={next => { setDraft(next); setReadyFor(null) }} selection={selection}
      onEdit={siteEdited} onConfirm={next => { setSelection(next); setImported(false); setMeasurementResult(null); setReadyFor(null); setRevision(value => value + 1) }} />}
      {manualOpened && <div hidden={mode !== 'manual'}><ManualSiteInput active={mode === 'manual'} key={propertyReset} alternativeKey={modelId} initialPlacement={placementSeed?.position} onPlacementDraftChange={position => placementEdited({ position, widthOrigin: "user", depthOrigin: "user", minima: { parcel: "", building: "" } })} onChange={value => { if (JSON.stringify(value) !== JSON.stringify(manual)) { setManual(value); setReadyFor(null) } }} footprint={{ widthM: Number(measurement('nominal_exterior_width')?.quantity?.value) || null, depthM: Number(measurement('nominal_exterior_depth')?.quantity?.value) || null, label: `${model.provider} ${model.name} · unreviewed nominal dimensions` }} /></div>}
      {mode === 'manual' && hasSite && <button type="button" onClick={() => setManualConfirmedFor(manualSignature)} disabled={propertyComplete}>Confirm my site description</button>}
    </div>
    </section>
    {!propertySelected && <p className="builder-journey-preview">{propertyFirst ? 'Find property → Explore options → Try a model' : 'Find property → Place unit → Review → Contact provider'}</p>}
    {propertySelected && live && !expanded.property && !showPropertyOptions ? <SelectedProperty value={live} municipality={currentMunicipality} onChangeProperty={changeProperty} onInspectAlternatives={() => { setPropertyInspect(value => value + 1); setExpanded(previous => ({ ...previous, property: true })); setJourneyStep('property'); requestAnimationFrame(() => focusSummaryTarget(document, 'sd-parcels')); }} /> : propertyComplete && !live && <div className="builder-selected-property"><strong>Property: {mode === 'example' ? '419 Cecelia Road · saved example, not your property' : manual?.facts.address || 'User-supplied site'}</strong><span>Approximate and unreviewed</span><button type="button" onClick={changeProperty}>Wrong property? Change</button></div>}
    {propertyFirst && modelPanel}
    {propertyFirst && openedReplacement && live && <div hidden={!comparingDetached} id={comparingDetached ? 'builder-model' : undefined}><ReplacementPlans key={geometryRevision} selected={live} onBack={backToPropertyOptions} /></div>}
    {propertySelected && <section className="builder-stage" id="property-scan" aria-labelledby="property-scan-title">
      <h2 id="property-scan-title" tabIndex={-1}>Preliminary property scan</h2>
      <button type="button" aria-expanded={journeyStep === 'scan'} aria-controls="property-scan-content"
        onClick={() => {
          if (journeyStep !== 'scan') openJourneyStep('scan')
          else if (propertyFirst && live && !modelReady && !choosingModel && !comparingDetached) {
            setJourneyStep('property')
            requestAnimationFrame(() => focusSummaryTarget(document, 'property-options-title', 'start'))
          } else openJourneyStep(choosingModel || comparingDetached ? 'model' : 'property')
        }}>
        {journeyStep === 'scan' ? 'Close property scan' : 'Review property scan'}
      </button>
      <div id="property-scan-content" hidden={journeyStep !== 'scan'}>
        {victoriaCoverage ? <PropertyScan scan={propertyScan} titleReferenceDate={currentTitleReference?.document_date}
          onTitleReference={mode === 'live' && live ? () => focusSummaryTarget(document, titleReferenceTarget) : undefined}
          onReviewProjection={modelReady && projectionPilotModel(model) && (mode === 'example' || !!liveCase && mode === 'live') ? reviewPlacementProjection : undefined} /> : <p>Municipal permit and sewer records are outside the available scan coverage for this property.</p>}
        {mode === 'live' && live && <TitleReferenceEditor key={live.parcel.id} selected={live} value={currentTitleReference}
          sketch={exportMeasurement && titleParcelMatch(live) ? { key: drawingKey, prepare: async () => {
            const assets = drawingAssets ?? await generateDrawing(exportMeasurement)
            if (drawingRevision.current !== drawingKey) throw Error('Placement changed during export.')
            return assets
          } } : undefined}
          onChange={next => {
            setTitleReference(next)
            setReadyFor(null)
            setEmailRequestedFor(null)
            setWebsiteRequestedFor(null)
          }} />}
      </div>
    </section>}
    <section hidden={!propertyComplete} className="builder-stage" id="builder-placement" aria-labelledby="builder-placement-title">
      <p className="eyebrow">Placement</p><h2 id="builder-placement-title">Explore one approximate placement</h2>
      <p>{propertyComplete ? zoningCase ? 'Place the unit and see what is worth exploring.' : placementSummary : 'Choose a property to explore placement.'}</p>
      <button type="button" aria-expanded={expanded.placement && propertyComplete} aria-controls="builder-placement-content" disabled={!propertyComplete} onClick={() => toggleStep('placement')}>{expanded.placement ? 'Collapse placement' : 'Explore placement'}</button>
      <div id="builder-placement-content" hidden={!expanded.placement || !propertyComplete}>
      {mode === 'manual' && <p>Your manual sketch and placement controls are in Property. Reopen that step to adjust them.</p>}

      {hasSite && <EvidenceAtFooter targetId={zoningCase ? 'intended-purpose-below-map' : undefined}><section className="builder-stage" id="builder-purpose" aria-labelledby="builder-purpose-title" hidden={!['purpose', 'checks', 'enquiry', 'email'].includes(journeyStep)}>
        <h3 id="builder-purpose-title" tabIndex={-1}>Intended purpose</h3>
        {(journeyStep !== 'purpose' || showCapturedPurpose) && <p>{use || 'Not answered yet. You can choose Not sure.'}</p>}
        {journeyStep !== 'purpose' && <button type="button" onClick={() => openJourneyStep('purpose')}>Review intended purpose</button>}
        <div hidden={journeyStep !== 'purpose'}>
          {showCapturedPurpose
            ? <button type="button" onClick={() => {
              setEditingPurpose(true)
              requestAnimationFrame(() => focusSummaryTarget(document, 'builder-intended-use'))
            }}>Change intended purpose</button>
            : <IntendedUseControl value={use} onChange={changeIntendedUse} />}
          {!use && <p>You can continue without choosing a purpose.</p>}
          <FloatingNext active={journeyStep === 'purpose'}><button className="builder-continue" type="button" onClick={() => advanceJourneyStep(zoningCase ? 'checks' : 'enquiry')}>Next: {zoningCase ? 'Review placement checks' : 'Prepare enquiry'}<span aria-hidden="true"> →</span></button></FloatingNext>
        </div>
      </section></EvidenceAtFooter>}
      {mode === 'example' && <ExampleProperty initialDraft={placementSeed} onDraftChange={placementEdited} suggestionContext={suggestionContext} autoSuggest={!playback.state && !estimatePlacementLocks.includes(modelId)} onFailureChange={setGeometryFailure} playbackPosition={playbackStop === 'initial' || playbackStop === 'moved' ? { token: playbackRun!, position: playbackStop === 'initial' ? initialExamplePosition(model) : movedExamplePosition(model) } : undefined} model={model} showPlacementConcerns={journeyStep === 'boundaries'} placementConcerns={placementConcernsPanel} onContinueUnresolved={checksPending ? undefined : continueWithPlacementConcerns} moveSuggestion={moveSuggestion?.geometryRevision === geometryRevision ? moveSuggestion : undefined} evidenceTargetId="builder-geometry-evidence" key={revision} placementContinuation={placementContinuation} placementSummary={summaryPanel} boundaryInteraction={boundaryInteraction} onAssessmentPending={setGeometryPending} onMeasurement={value => { setMeasurementResult(value); setReadyFor(null) }} />}
      {mode === 'live' && modelReady && (liveCase ? <OccupiedLots initialDraft={placementSeed} onDraftChange={placementEdited} suggestionContext={suggestionContext} autoSuggest={!estimatePlacementLocks.includes(modelId)} catalogue={journeyCatalogue} key={revision} showPlacementConcerns={journeyStep === 'boundaries'} placementConcerns={placementConcernsPanel} onContinueUnresolved={checksPending ? undefined : continueWithPlacementConcerns} placementContinuation={placementContinuation} placementSummary={summaryPanel} moveSuggestion={moveSuggestion?.geometryRevision === geometryRevision ? moveSuggestion : undefined} evidenceTargetId="builder-geometry-evidence" compactPlacement suppliedCase={liveCase} boundaryInteraction={boundaryInteraction} allowedModelIds={[MODEL_ID]} initialModelId={MODEL_ID} onAssessmentPending={setGeometryPending} onMeasurement={value => { setMeasurementResult(value); setReadyFor(null) }} showHandoff={false} /> : <p>Select a supported property above to open its captured parcel sketch. Available geometry is approximate and unreviewed.</p>)}

    {zoningCase && <>{victoriaCoverage && <EvidenceAtFooter targetId="builder-rule-evidence"><section className="builder-placement-results" aria-label="Current placement results">
      <details className="builder-how-checked"><summary>Candidate rules, assumptions and exact evidence</summary>
        <ConditionalScreen compact result={currentScreening} busy={!!requestKey && conditionalBusy && !currentScreening} error={currentScreeningError} onRetry={() => setConditionalRetry(value => value + 1)} boundaryEvidence={<PlacementScenarios assumptions={currentAssumptions} request={scenarioRequest} result={currentScenario} legalResult={currentScreening} busy={!!scenarioKey && scenarioBusy && !currentScenario} error={currentScenarioError} frontEdge={streetEdge} rearEdge={rearEdge} boundaryMode={boundaryMode} onBoundaryMode={changeBoundaryMode} onRetry={() => setScenarioRetry(value => value + 1)} />} />
      </details></section></EvidenceAtFooter>}
      <ProjectDetails municipality={currentMunicipality} onMunicipalityChange={changeMunicipality} settings={effectiveSettings} mapped={mappedZoning} lookup={currentZoning} busy={!!zoningKey && zoningBusy && !currentZoning} error={currentZoningError} onRetry={() => setZoningRetry(value => value + 1)} onChange={next => { setProjectSettings(next); if (next.proposal.proposed_use !== projectSettings.proposal.proposed_use) { clearDemoAnswer('intendedUse'); setReviewedPurposeFor(null); setPropertyPurpose(propertyFirst && live ? 'edited' : null); setUse(next.proposal.proposed_use === 'garden_suite' ? 'Garden suite' : next.proposal.proposed_use === 'other' ? 'Other use' : 'Not sure'); } setReadyFor(null) }} />
</>}
    {selection && <section className="builder-optional" aria-labelledby="builder-optional-title">
      <p className="eyebrow">Optional placement</p><h2 id="builder-optional-title">Import a retained example only if useful</h2>
      <p>Three captured lots are examples with their own parcel and roofline geometry. They are not citywide address coverage. Importing one does not match it to your address or parcel lead.</p>
      {!imported ? <button type="button" onClick={() => { setImported(true); setReadyFor(null) }}>Import a separate retained example for placement</button>
        : <><button type="button" onClick={() => { setImported(false); setMeasurementResult(null); setReadyFor(null); setRevision(value => value + 1) }}>Remove example</button>
          <OccupiedLots initialDraft={placementSeed} onDraftChange={placementEdited} catalogue={journeyCatalogue} key={revision} allowedModelIds={[MODEL_ID]} initialModelId={MODEL_ID} onAssessmentPending={setGeometryPending} onMeasurement={value => { setMeasurementResult(value); setReadyFor(null) }} showHandoff={false} /></>}
    </section>}
    {mode === 'retained' && !selection && <p>Confirm a site lead above to consider a separate retained placement example. An example is never matched to your site lead.</p>}
      <details className="builder-optional"><summary>Illustrate model height and foundation</summary><p>This illustration is separate from the installed-height comparison above. A foundation allowance does not establish average grade.</p><HeightView key={`height-${heightRevision}`} model={model} foundationAllowanceM={foundationAllowanceM} onFoundationAllowanceChange={value => { setFoundationAllowanceM(value); setReadyFor(null) }} /></details>
      </div>
      {propertyComplete && <div className="budget-actions"><button className="builder-continue" type="button" onClick={() => openJourneyStep('budget')}>View project economics</button><button type="button" onClick={() => openJourneyStep('enquiry')}>Prepare enquiry{placementComplete ? '' : ' with placement unknown'}</button></div>}
    </section>
    {propertyComplete && <div id="builder-budget-stage">
      <ProjectEconomicsSummary key={budgetContext.property_key} timeline={timeline} estimate={economicsEstimate} rental={rentalResult} rentalDraft={activeRental} interest={effectiveRentalInterest}
        onInterest={setRentalInterest} onOpen={openEconomics} onContinue={journeyStep === 'budget' ? () => openJourneyStep('enquiry') : undefined} />
      <AlternativeComparison alternatives={currentPropertyAlternatives} activeModelId={modelId} onSelectModel={switchModel}
        showRental={effectiveRentalInterest === 'rental'} onAdjustEstimate={(id, trigger) => { switchModel(id); openEconomics(trigger, id) }}
        onPrepareQuote={id => { switchModel(id); openJourneyStep('enquiry') }} />
    </div>}
    <section hidden={!propertyComplete} className="builder-stage builder-enquiry" id="builder-next" aria-labelledby="builder-enquiry-title">
      <p className="eyebrow">Take away · local draft</p><h2 id="builder-enquiry-title">Prepare enquiry</h2>
      <p>Review your enquiry, then copy it into the provider’s website form or use an email contact you already have. Nothing is sent automatically.</p>
      {enquiryReady && !expanded.next && <p role="status">Enquiry confirmed. You can edit it again; no message has been sent.</p>}
      <button type="button" aria-expanded={expanded.next} aria-controls="builder-enquiry-content" onClick={() => expanded.next ? toggleStep('next') : openJourneyStep('enquiry', true)}>{expanded.next ? 'Collapse enquiry' : enquiryReady ? 'Edit enquiry' : 'Review enquiry'}</button>
      <div id="builder-enquiry-content" hidden={!expanded.next}>
      {!hasSite && <p>Add a property or your known site facts above to prepare an unsent enquiry. Your answers stay local to this journey.</p>}
      {hasSite && <><p>Complete the three required fields to prepare your draft. Unknown, Not sure or Prefer not to say are accepted answers. All other fields are optional. These answers stay local until you share the enquiry.</p>
      {!contextComplete && <p id="builder-required-help">Highlighted fields still need an answer.</p>}
      <div className="builder-questions">
        <IntendedUseControl id="builder-use" value={use} onChange={changeIntendedUse} required />
        <label htmlFor="builder-use-note">About your plans (optional)</label>
        <input id="builder-use-note" value={projectContext.useNote} onChange={event => setProjectContext(previous => ({ ...previous, useNote: event.target.value }))} placeholder="For example, a garden suite for a parent" />
        <label className="builder-required-label" htmlFor="builder-relationship">Relationship to the property <span>Required</span></label><input required aria-describedby={contextComplete ? undefined : 'builder-required-help'} className={`builder-required-input${!projectContext.relationship.trim() ? ' is-missing' : ''}`} id="builder-relationship" list="builder-relationship-options" value={projectContext.relationship} onChange={event => { clearDemoAnswer('relationship'); setProjectContext(previous => ({ ...previous, relationship: event.target.value })) }} placeholder="Choose a suggestion or type your answer" />
        <datalist id="builder-relationship-options">{['I own the property', 'I am considering buying it', 'I am helping the owner', 'Unknown', 'Prefer not to say'].map(value => <option key={value} value={value} />)}</datalist>
        <label className="builder-required-label" htmlFor="builder-nextStep">What response would be most useful? <span>Required</span></label><input required aria-describedby={contextComplete ? undefined : 'builder-required-help'} className={`builder-required-input${!projectContext.nextStep.trim() ? ' is-missing' : ''}`} id="builder-nextStep" list="builder-response-options" value={projectContext.nextStep} onChange={event => { clearDemoAnswer('nextStep'); setProjectContext(previous => ({ ...previous, nextStep: event.target.value })) }} placeholder="Choose a suggestion or type your answer" />
        <datalist id="builder-response-options">{['Please advise whether this is worth investigating further.', 'I would like to arrange an initial call.', 'Please share standard pricing and inclusions.', 'Unknown', 'Prefer not to say'].map(value => <option key={value} value={value} />)}</datalist>
        <label htmlFor="builder-sewer-question">Sewer question for the builder (optional)</label><textarea id="builder-sewer-question" value={sewerQuestion} onChange={event => setEditedSewerQuestion(event.target.value)} />
        <label htmlFor="builder-question">Your question for the builder (optional)</label><textarea id="builder-question" value={question} onChange={event => setQuestion(event.target.value)} placeholder="Ask about suitability, next steps or additional costs." />
        <label htmlFor="builder-timing">Possible timing (optional)</label><input id="builder-timing" value={timing} onChange={event => setTiming(event.target.value)} placeholder="e.g. next year; unknown is fine" />
      </div>
      <details className="builder-optional-site"><summary>Optional site details</summary>
        <p>Leave these blank if you’re unsure—the builder can help identify what’s needed.</p>
        <div className="builder-questions">
          <label htmlFor="builder-access">Anything the builder should know about access?</label><input id="builder-access" value={access} onChange={event => setAccess(event.target.value)} placeholder="For example, a narrow driveway, overhead wires or limited space." />
          <label htmlFor="builder-services">Anything you know about water, sewer or electricity connections?</label><input id="builder-services" value={services} onChange={event => setServices(event.target.value)} placeholder="Share existing connections or questions, if known." />
        </div>
      </details>
      <details><summary>Optional project context and closing</summary><div className="builder-questions">
        {([['stage', 'Project stage'], ['configuration', 'Configuration or upgrades'], ['contact', 'Sender name and contact details']] as const).map(([key, label]) => <Fragment key={key}><label htmlFor={`builder-${key}`}>{label}</label><input id={`builder-${key}`} value={projectContext[key]} onChange={event => setProjectContext(previous => ({ ...previous, [key]: event.target.value }))} /></Fragment>)}
      </div></details>
      {!contextComplete && <p role="status">Answer intended use, relationship to the property and the response wanted to generate your enquiry. Unknown and Prefer not to say are accepted answers.</p>}
      <section className="builder-preparation" aria-label="Your preparation checklist"><h3>Your preparation checklist</h3><p>For you to work through; these prompts are kept out of the provider message.</p><ul>{preparationChecklist({ intendedUse: use, timing, budget, access, services, ...projectContext }).map(item => <li key={item}>{item}</li>)}</ul>{currentOpenQuestions.length > 0 && <><h4>Questions you included for later review</h4><ul>{currentOpenQuestions.map(item => <li key={item.label}><strong>{item.label}</strong>: {item.detail}</li>)}</ul></>}</section>
      {enquiryDoc && <div id="builder-unsent-preview"><EnquiryPreview document={enquiryDoc} /></div>}
      {reportDoc && <details><summary>Supporting screening report · calculations, sources and uncertainty</summary><EnquiryPreview document={reportDoc} /><button type="button" onClick={() => downloadMarkdown(true)}>Download readable supporting report</button><button type="button" onClick={() => downloadFile('prefab-technical-evidence.json', JSON.stringify(technicalEvidence, null, 2), 'application/json')}>Download technical evidence JSON</button></details>}
      {enquiryDoc && <section className="builder-drawing-export" aria-label="Placement drawing and enquiry exports"><h3>Share your proposed placement</h3><p>Approximate proposed placement—not a survey or approved site plan. The drawing includes captured outlines, marked edges, gaps, buffers and sources. Access and entrance locations are not established.</p>
        {drawingAssets && <img className="builder-export-preview" src={drawingAssets.pngUrl} alt="Approximate proposed placement with measurements, assumptions and sources" />}
        {!exportMeasurement && <p>No current measured placement is available. Add or recheck a placement to include a drawing.</p>}
        <EnquirySaveOptions onSave={kind => void exportPlacement(kind)} disabled={checksPending || !contextComplete} busy={exportBusy} hasPlacement={!!exportMeasurement} />
        <p className="metadata">The package keeps the Markdown enquiry and its image together, plus a PDF, supporting evidence and your separate preparation checklist. Standalone Markdown embeds a generated drawing; some Markdown readers do not display embedded images.</p>
        <p role="status">{exportMessage}</p></section>}
      <div className="builder-enquiry-actions">
        {enquiryDoc && <>
        <CopyableRecord id="builder-enquiry-text" label="Plain-text enquiry to copy" value={draftText} />
        </>}
      </div>
      <div className="builder-enquiry-confirm">
        <h3>Happy with your enquiry?</h3><p>Complete the three required answers and review your draft to continue. Explicit unknown answers are accepted.</p>
      </div>
      <FloatingNext active={journeyStep === 'enquiry'}>
        <button className="builder-continue" type="button" disabled={!contextComplete || checksPending || exportBusy} onClick={() => { if (!enquiryDoc || checksPending) return; setReadyFor(draftText); openJourneyStep('email') }}>Confirm enquiry &amp; continue →</button>
      </FloatingNext>
      <p role="status">{enquiryReady ? 'Enquiry confirmed. No message has been sent.' : 'Draft in progress. Review before continuing.'}</p>
      <TechnicalDetails title="Complete site selection, sources and measurements"><CopyableRecord id="builder-technical-record" label="Complete technical evidence export" value={JSON.stringify(technicalEvidence, null, 2)} /></TechnicalDetails>
      </>}
      </div>
    </section>
    {hasSite && <>
      <section className="builder-stage builder-email" id="builder-email" aria-labelledby="builder-email-title">
        <p className="eyebrow">Contact provider · unsent enquiry</p><h2 id="builder-email-title">Contact {model.provider}</h2>
        <button type="button" aria-expanded={expanded.email} aria-controls="builder-email-content" onClick={() => toggleStep('email')}>{expanded.email ? 'Collapse provider contact' : 'Review provider contact'}</button>
        <div id="builder-email-content" hidden={!expanded.email}>
        {!contextComplete || checksPending ? <><p>{checksPending ? 'Updating checks. Your current provider message will be available when they finish.' : 'Provide the three context answers before preparing your provider message.'}</p>{!contextComplete && <button id="builder-contact-context" type="button" onClick={() => openJourneyStep('enquiry')}>Add enquiry context</button>}</> : <>
        <p>Review your prepared draft, then open the provider website or download an email draft. You send or submit it yourself.</p>
        <p>{model.provider} uses an official contact page{model.provider === 'aux box' ? ' with a central enquiry form' : ''}. Copy your prepared enquiry, then review the provider’s requested information. Checked October 7, 2026.</p>
        <p className="metadata">Opening the website does not send your enquiry or attach your report. This independent demonstration has no affiliation with {model.provider}.</p>
        <label htmlFor="builder-provider-text">Your enquiry to paste into the form</label><textarea id="builder-provider-text" readOnly rows={8} value={draftText} />
        <div className="builder-email-buttons">
          <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(draftText); setEmailMessage('Enquiry copied. Paste it into the provider form and review it before submitting.'); } catch { setEmailMessage('Clipboard unavailable. Select and copy the enquiry text above.'); } }}>Copy enquiry for provider</button>
          <a id="builder-provider-website" className="builder-email-primary" href={modelContact(model)} target="_blank" rel="noreferrer" onClick={() => { setEmailRequestedFor(null); setWebsiteRequestedFor(draftText) }}>Continue to provider website →</a>
        </div>
        <p role="status">{emailMessage}</p>
        <details className="builder-email-optional"><summary>I already have an email contact</summary>
        <p>Use an email address you know is appropriate for this enquiry. These buttons open an editable draft; only you can send it.</p>
        <label htmlFor="builder-email-recipient">Recipient email (optional; edit before opening)</label>
        <input id="builder-email-recipient" type="email" autoComplete="email" value={recipient} onChange={event => { setRecipient(event.target.value); setEmailMessage('') }} aria-invalid={!validRecipient(recipient)} />
        {!validRecipient(recipient) && <p role="alert">Enter one valid email address without line breaks.</p>}
        <label className="builder-email-choice"><input type="checkbox" checked={includeSiteDetails} onChange={event => { setIncludeSiteDetails(event.target.checked); setEmailMessage('') }} /> Include site details in the email</label>
        <p className="metadata">{includeSiteDetails ? 'The property summary below may include an address or site description.' : 'The automatic property summary is excluded. Your question is still included; check it for any address or personal details you typed. The full copy and download include property details.'}</p>
        <label htmlFor="builder-email-subject">Subject</label><input id="builder-email-subject" readOnly value={emailSubject} />
        <label htmlFor="builder-email-body">Exact email body to share</label><textarea id="builder-email-body" readOnly rows={12} value={emailBody} />
        {emailTooLong && <p role="status">The full email is too long for a reliable draft link. The buttons request a short placeholder draft. Copy the complete text above and paste it into your email app before sending; no content is silently shortened.</p>}
        <div className="builder-email-buttons">
          <button className="builder-email-primary" type="button" disabled={!validRecipient(recipient) || exportBusy} onClick={() => void exportPlacement('email')}>Download email draft{includeSiteDetails && exportMeasurement ? ' with placement attachment' : ''}</button>
          <button type="button" disabled={!validRecipient(recipient)} onClick={() => openDraft('mailto')}><span aria-hidden="true">✉ </span>Create email draft</button>
          <button type="button" disabled={!validRecipient(recipient)} onClick={() => openDraft('gmail')}>Open in Gmail</button>
          <button type="button" onClick={() => void copyEmailBody()}>Copy email body</button>
        </div>
        <p className="metadata">The downloaded .eml includes the placement PNG when site details are selected and a current placement exists. Ordinary email/Gmail links cannot attach files; download the drawing and attach it yourself. Check your email client’s handling of the unsent draft before sending.</p><p role="status">{exportMessage}</p>
        <p className="metadata">If no compose window opens, use Copy email body and paste the exact text shown above into a new message. Check the recipient and subject there before sending.</p>
        </details>
        </>}
        </div>
      </section>
    </>}
    {propertyComplete && <footer className="builder-stage"><details><summary>Sources &amp; technical evidence</summary><p>Source records, exact geometry and candidate comparisons for the current placement. Review individual checks above for the main findings.</p><div id="builder-geometry-evidence" /><div id="builder-rule-evidence" /></details></footer>}
    </div>
    {economicsOpen && propertyComplete && <div hidden={timelineOpen}><ProjectEconomicsDetail timeline={timeline} model={model} propertyLabel={propertyLabel} draft={currentBudget} context={budgetContext}
      estimate={economicsEstimate} rentalDraft={activeRental} rental={rentalResult} victoria={victoriaBudget} onChange={updateCostDraft} onImport={importCostDraft}
      onRental={updateRentalDraft} onIncludeRental={() => setRentalInterest('rental')} onBack={closeEconomics} /></div>}
    {timelineOpen && propertyComplete && <ProjectTimelineDetail result={timelineResult} rental={rentalResult} onChange={updateTimeline}
      modelLabel={`${model.provider} · ${model.name}`} propertyLabel={propertyLabel} fromEconomics={timelineReturn.current?.fromEconomics ?? false} onBack={closeTimeline} />}
  </div></PlaybackLayout.Provider>
}
