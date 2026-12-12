// Captured discovery boundaries + real local geometry, suggestion and scenario APIs.
// This verifies the connected demo, not municipal source accuracy or human usefulness.
import { visitStep } from './journey_navigation.mjs'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { readFile, mkdir, writeFile } from 'node:fs/promises'

const base = process.env.PLACEMENT_DEMO_URL ?? 'http://127.0.0.1:18137'
assert.equal(new URL(base).hostname, '127.0.0.1', 'Use an isolated local preview')
const output = process.env.PLACEMENT_DEMO_OUTPUT ?? '../.local/placement-demo-verification'
await mkdir(output, { recursive: true })
const fixture = async name => JSON.parse(await readFile(new URL(`../src/site_discovery/${name}`, import.meta.url), 'utf8'))
const [may, outside, municipal] = await Promise.all([
  fixture('may-street-api.fixture.json'), fixture('address-api.fixture.json'), fixture('municipal-api.fixture.json'),
])
const streets = JSON.parse(await readFile(new URL('./fixtures/municipal-street-edges.json', import.meta.url), 'utf8'))
const lake = JSON.parse(await readFile(new URL('./fixtures/prospect-lake-waterfront.json', import.meta.url), 'utf8'))
const mayZoning = JSON.parse(await readFile(new URL('./fixtures/may-street-zoning.json', import.meta.url), 'utf8'))
let cardCase = null
let requestedImage = null
let lakeSelected = false
let releaseStreets
const delayedStreets = new Promise(resolve => { releaseStreets = resolve })
const browser = await chromium.launch({ headless: true, ...(process.env.WALKTHROUGH_BROWSER ? { channel: process.env.WALKTHROUGH_BROWSER } : {}) })
const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
const page = await context.newPage()
const errors = [], requests = [], evidence = []
page.on('pageerror', error => errors.push(error.message))
let failSuggestion = false, holdSuggestion = false, heldStarted = false, releaseSuggestion
let holdMunicipal = false, municipalStarted = false, releaseMunicipal
let holdOpportunity = false, releaseOpportunity, opportunityReleased = false
await context.route('**/*', async route => {
  const request = route.request(), url = new URL(request.url())
  if (cardCase && url.origin === 'https://mapservices.crd.bc.ca' && url.pathname.endsWith('/Orthos2025_10cm/ImageServer/exportImage')) {
    requestedImage = url
    if (cardCase === 'mapped' || cardCase === 'empty') {
      // Synthetic raster exercises the transport and overlay without redistributing photography.
      const raster = cardCase === 'empty'
        ? 'iVBORw0KGgoAAAANSUhEUgAAAAQAAAADCAYAAAC09K7GAAAADElEQVR4nGNgIBkAAAAzAAGHXpxVAAAAAElFTkSuQmCC'
        : 'iVBORw0KGgoAAAANSUhEUgAAAAQAAAADCAYAAAC09K7GAAAAEklEQVR4nGPoW9D9HxkzEBQAADjcIKF4Z9HzAAAAAElFTkSuQmCC'
      return route.fulfill({ contentType: 'image/png', headers: { 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*' }, body: Buffer.from(raster, 'base64') })
    }
    return route.abort()
  }
  if (url.origin !== new URL(base).origin) { errors.push(`Unexpected external request: ${url.origin}`); return route.abort() }
  if (!url.pathname.startsWith('/api/')) return route.continue()
  requests.push(url.pathname)
  const body = request.postDataJSON()
  const json = value => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(value) })
  if (url.pathname === '/api/address-search') {
    if (/^4(09|19) cecelia rd/i.test(body.query)) {
      const number = body.query.slice(0, 3)
      const streetAddress = `${number} Cecelia Rd`
      const seed = may.candidates[0]
      return json({ ...may, query: body.query, candidates: [{
        ...seed, fullAddress: `${streetAddress}, Victoria, BC`, matchPrecision: number === '409' ? 'BLOCK' : 'CIVIC_NUMBER',
        address: { ...seed.address, civicNumber: number, streetName: 'Cecelia', streetType: 'Rd', streetAddress },
      }] })
    }
    lakeSelected = body.query.includes('Prospect')
    return json({ ...(lakeSelected ? lake.address : body.query.includes('Gorge') ? outside : may), query: body.query })
  }
  if (url.pathname === '/api/municipal-sites/waterfront-edges') {
    if (body.parcel_ref.object_id === lake.waterfront.parcel_ref.object_id) return json(lake.waterfront)
    return route.fulfill({status: 503, body: 'Offline shoreline source'})
  }
  if (url.pathname === '/api/municipal-sites/search' && body.address === '409 Cecelia Rd') {
    assert.equal(body.suggest_addresses, true)
    return json({ ...municipal.search, candidates: [], status: 'no_match_in_live_query', other_addresses: ['419 CECELIA RD'] })
  }
  if (lakeSelected) {
    if (url.pathname === '/api/municipal-sites/search') return json(lake.search)
    if (url.pathname === '/api/municipal-sites/observe') return json(lake.observation)
    if (url.pathname === '/api/municipal-sites/street-edges') return route.fulfill({status: 503, body: 'Offline streets'})
  }
  if (url.pathname === '/api/municipal-sites/search') return json(body.municipality === 'saanich' ? streets.saanich.search : municipal.search)
  if (cardCase && url.pathname === '/api/municipal-sites/observe') return json({ ...municipal.observation, aerial: 'crd-2025-10cm' })
  if (cardCase && url.pathname === '/api/victoria-zoning/lookup') return json(cardCase === 'mapped' ? mayZoning
    : cardCase === 'empty' ? { ...mayZoning, zones: mayZoning.zones.map(zone => ({ ...zone, source_fields: { ...zone.source_fields, Zoning: 'GRD-1 - Site Specific' } })) }
    : { ...mayZoning, status: 'partial_coverage', covered_area_m2: 300, uncovered_area_m2: mayZoning.parcel_area_m2 - 300 })
  if (url.pathname === '/api/municipal-sites/observe') return json(body.parcel_ref.source === 'district-of-saanich-parcels' ? streets.saanich.observation : municipal.observation)
  if (url.pathname === '/api/municipal-sites/street-edges') {
    if (body.parcel_ref.source === 'district-of-saanich-parcels') return json(streets.saanich.streets)
    await delayedStreets
    return json(streets.victoria)
  }
  if (url.pathname.startsWith('/api/victoria-zoning/')) return route.fulfill({ status: 503, body: 'Offline municipal source boundary' })
  if (url.pathname === '/api/municipal-rules/v1/property-opportunity' && holdOpportunity) {
    const response = await route.fetch()
    assert.ok(response.ok(), 'The Saanich fixture must produce a real parcel finding')
    await new Promise(resolve => { releaseOpportunity = resolve })
    await route.fulfill({ response }).catch(() => {}) // An aborted request is also a valid outcome.
    opportunityReleased = true
    return
  }
  if (url.pathname === '/api/municipal-rules/v1/evaluate' && holdMunicipal) {
    municipalStarted = true
    const response = await fetch(base + url.pathname, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: request.postData() })
    const text = await response.text()
    await new Promise(resolve => { releaseMunicipal = resolve })
    return route.fulfill({ status: response.status, contentType: 'application/json', body: text }).catch(() => {})
  }
  if (url.pathname === '/api/placement-suggestions/v1/suggest') {
    if (failSuggestion) return route.fulfill({ status: 503, body: 'Controlled suggestion outage' })
    if (holdSuggestion) {
      heldStarted = true
      const response = await fetch(base + url.pathname, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: request.postData() })
      const text = await response.text()
      await new Promise(resolve => { releaseSuggestion = resolve })
      return route.fulfill({ status: response.status, contentType: 'application/json', body: text }).catch(() => {})
    }
  }
  return route.continue()
})
const current = async () => JSON.parse(await page.locator('#builder-technical-record').inputValue())
const until = async (predicate, message, timeout = 30000) => {
  const deadline = Date.now() + timeout
  while (Date.now() < deadline) { if (await predicate()) return; await page.waitForTimeout(100) }
  throw new Error(message)
}
const settled = async () => until(async () => {
  const value = await current()
  return value.evaluation_state === 'current' && value.measurement
}, 'Expected current connected placement')
const search = async text => { await page.locator('#sd-address').fill(text); await page.locator('#sd-address').press('Enter') }
const suggest = () => page.getByRole('button', { name: 'Suggest a placement', exact: true })
const map = () => page.locator('svg.occupied-map')
const propertyOptions = page.locator('#property-options-title')
const tryModel = page.getByRole('button', { name: 'Try this model', exact: true })
const detachedTitle = page.locator('#replacement-plans-title')
const detachedPanel = page.locator('section[aria-labelledby="replacement-plans-title"]')
async function belowOptions(picker) {
  assert.ok(await propertyOptions.isVisible(), 'Property options stay above the active picker')
  const heading = await propertyOptions.elementHandle()
  assert.ok(await picker.evaluate((node, options) => !!(options.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING) &&
    node.getBoundingClientRect().top > options.getBoundingClientRect().bottom, heading), 'Picker follows the property options in reading and visual order')
}
async function compareDetached() {
  await page.getByRole('button', { name: 'Replace the main home' }).click()
  await detachedTitle.waitFor()
  await belowOptions(detachedTitle)
  assert.equal(await page.locator('#builder-placement').isVisible(), false)
  assert.equal(await page.locator('#builder-model-choice').isVisible(), false)
  assert.equal(await detachedPanel.getByRole('radio').count(), 3)
  assert.equal(await page.locator('#builder-next').isVisible(), false, 'The detached path has no garden-suite enquiry')
}
async function chooseLayout(address, requestStart, { areaFinding = false, modelId = 'aux-240' } = {}) {
  await propertyOptions.waitFor()
  const selectedProperty = page.getByRole('region', { name: 'Selected property', exact: true })
  assert.match(await selectedProperty.innerText(), address)
  assert.equal(await tryModel.isVisible(), false)
  const option = page.locator('article[aria-labelledby="property-options-title"]')
  assert.equal(await option.locator('input[type="radio"]').count(), 0, 'Both project choices are direct actions')
  const sourcePhoto = option.getByRole('link', { name: 'View the 2025 aerial at CRD' })
  assert.equal(new URL(await sourcePhoto.getAttribute('href')).hostname, 'mapservices.crd.bc.ca')
  if (areaFinding) {
    await option.getByText(/400\s*m²/).first().waitFor()
    const sources = option.getByText('Property details and sources', { exact: true })
    await sources.click()
    await option.getByRole('link', { name: /District of Saanich.*5.35/ }).waitFor()
    await sources.click()
  } else {
    assert.doesNotMatch(await option.innerText(), /400\s*m²/, 'A previous Saanich parcel result cannot become a Victoria finding')
    await compareDetached()
    const removed = detachedPanel.locator('#replacement-removed-roof')
    assert.ok(await removed.inputValue(), 'The May Street parcel has a suggested main building')
    const originalRemoval = await removed.inputValue()
    const preview = detachedPanel.locator('.replacement-trial').first()
    assert.ok(await preview.isVisible(), 'At least one detached plan has a trial outline on the May Street lot')
    const originalOutline = await preview.getAttribute('points')
    await removed.selectOption('')
    assert.notEqual(await detachedPanel.locator('polygon.replacement-trial').getAttribute('points', { timeout: 1000 }).catch(() => null), originalOutline,
      'Keeping the May Street house changes the first plan trial')
    await removed.selectOption(originalRemoval)
    await detachedPanel.getByRole('radio', { name: 'Sedona', exact: true }).check()
    assert.match(await detachedPanel.innerText(), /40\s*\u00d7\s*63 ft/)
    assert.equal(await detachedPanel.getByRole('link', { name: /Sedona/ }).getAttribute('href'), 'https://pacific-homes.com/inspirational-home/sedona/')
    await detachedPanel.getByRole('button', { name: 'Back to property options' }).click()
    assert.equal(await detachedTitle.isVisible(), false)
    await page.getByRole('button', { name: 'Replace the main home' }).click()
    assert.ok(await detachedPanel.getByRole('radio', { name: 'Sedona', exact: true }).isChecked(), 'Returning to this parcel keeps the chosen plan')
  }
  const exploreGarden = option.getByRole('button', { name: 'Add a garden suite', exact: true })
  await exploreGarden.click()
  await tryModel.waitFor()
  if (!areaFinding) {
    await option.getByRole('button', { name: 'Replace the main home' }).click()
    await detachedTitle.waitFor()
    assert.equal(await tryModel.isVisible(), false, 'The detached path closes the garden-suite model picker')
    await exploreGarden.click()
    await tryModel.waitFor()
  }
  const modelChoice = page.locator('#builder-model-choice')
  await belowOptions(modelChoice)
  await modelChoice.selectOption(modelId)
  const footprint = page.locator('.model-footprint')
  assert.ok(await footprint.locator('svg').isVisible())
  assert.match(await footprint.innerText(), /1 m grid/)
  await footprint.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await page.screenshot({ path: `${output}/model-${modelId}-${page.viewportSize().width}.png` })
  const placementRequests = requests.slice(requestStart).filter(path =>
    path === '/api/placement-suggestions/v1/suggest' || path === '/api/scouting-geometry/assess')
  assert.deepEqual(placementRequests, [], 'Selecting a parcel and previewing a model must not start a placement')
  await tryModel.click()
  await settled()
  const record = await current()
  assert.match(record.live.address.label, address)
  assert.equal(record.model_catalogue.model.model_id, modelId)
  assert.match(record.measurement.site.label, address)
  assert.equal(record.enquiry_inputs.intendedUse, 'Garden suite', 'The path choice supplies purpose before the purpose step')
}

async function checkCardViews() {
  const card = page.locator('article[aria-labelledby="property-options-title"]')
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 })
    for (const scenario of ['mapped', 'partial', 'empty']) {
      // A fresh document isolates image-load outcomes for the same parcel URL.
      await page.goto('about:blank')
      await page.goto(base)
      await page.getByRole('button', { name: 'Check my property', exact: true }).click()
      cardCase = scenario
      requestedImage = null
      await search('1144 May St')
      await page.getByRole('button', { name: /1144 May St, Victoria/ }).click()
      await propertyOptions.waitFor()
      assert.equal(await propertyOptions.innerText(), '1144 May St, Victoria')
      if (scenario === 'mapped') {
        await card.getByRole('img', { name: /aerial photograph/ }).waitFor()
        await card.getByRole('link', { name: /Capital Regional District/ }).waitFor()
        await card.getByText('Garden suite ✓', { exact: true }).waitFor()
        assert.deepEqual(await card.locator('.property-use-list li').allTextContents(), ['Detached home ✓', 'Plex ✓', 'Apartment ✓', 'Garden suite ✓'])
        assert.equal(requestedImage.searchParams.get('imageSR'), '3157')
        const [west, south, east, north] = requestedImage.searchParams.get('bbox').split(',').map(Number)
        for (const [x, y] of municipal.observation.parcel.planar_geometry.coordinates[0]) {
          assert.ok(x > west && x < east && y > south && y < north, 'Image extent encloses this parcel')
        }
      } else {
        await card.getByText(scenario === 'empty' ? /Permitted uses still need checking/ : /zoning map covers only part/i).waitFor()
        await until(async () => requestedImage && await card.locator('.property-aerial').count() === 0, 'Failed image should leave the sketch')
        assert.ok(await card.getByRole('img', { name: /projected parcel outline/i }).isVisible())
        assert.equal(await card.locator('.property-use-list li').count(), 0)
      }
      const sources = card.locator('summary')
      assert.equal(await sources.count(), 1)
      await sources.focus()
      await page.keyboard.press('Enter')
      await card.getByLabel('Complete property and zoning evidence').waitFor()
      await page.keyboard.press('Enter')
      await card.scrollIntoViewIfNeeded()
      await card.screenshot({ path: `${output}/property-card-${width}-${scenario}.png` })
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1))
      await compareDetached()
      await card.getByRole('button', { name: 'Add a garden suite' }).click()
      await tryModel.waitFor()
      await belowOptions(tryModel)
      await card.getByRole('button', { name: 'Change address' }).click()
      assert.equal(await card.count(), 0)
      assert.equal(await tryModel.isVisible(), false)
    }
  }
  cardCase = null
  await page.setViewportSize({ width: 1280, height: 900 })
}

try {
  await page.goto(base)
  await page.getByRole('button', { name: 'Check my property', exact: true }).click()
  await search('409 Cecelia Rd, Victoria')
  await page.getByRole('button', { name: /409 Cecelia Rd, Victoria/ }).click()
  await page.getByText(/BC estimated a location on this block/).waitFor()
  await page.getByRole('button', { name: 'Search 419 CECELIA RD' }).click()
  await page.getByRole('button', { name: /419 Cecelia Rd, Victoria/ }).waitFor()
  assert.equal(await page.locator('#sd-address').inputValue(), '419 CECELIA RD, Victoria, BC')
  assert.equal(requests.includes('/api/municipal-sites/observe'), false, 'A suggestion never selects another property')
  await checkCardViews()
  // Leave a selected Saanich parcel while its area check is in flight.
  holdOpportunity = true
  await search('200 Gorge Rd W')
  await page.getByRole('button', { name: /200 Gorge Rd W, Saanich/ }).click()
  await propertyOptions.waitFor()
  await until(async () => !!releaseOpportunity, 'No Saanich parcel finding was requested')
  await compareDetached()
  await page.getByRole('button', { name: 'Change address', exact: true }).filter({ visible: true }).first().click()
  assert.equal(await propertyOptions.isVisible(), false)
  assert.equal(await detachedTitle.isVisible(), false, 'Changing the address discards the detached plan preview')
  await search('1144 May St')
  await page.getByRole('button', { name: /1144 May St, Victoria/ }).click()
  await propertyOptions.waitFor()
  holdOpportunity = false
  releaseOpportunity()
  await until(async () => opportunityReleased, 'The delayed parcel finding did not finish')
  await chooseLayout(/1144 May St, Victoria/, 0)
  let value = await current()
  assert.equal(value.municipality.jurisdiction_id, 'ca-bc-victoria')
  assert.equal(value.municipality.origin, 'municipal_parcel')
  assert.equal(value.enquiry_inputs.housePlan, 'keep', 'Adding a suite retains the existing house')
  assert.equal(value.project_settings.proposal.proposed_use, 'garden_suite')
  assert.equal(value.planning_comparison_scope.garden_suite_comparisons_applied, true)
  assert.equal(value.demo_answer_provenance.intendedUse, undefined)
  assert.ok(value.measurement.startingSuggestion, 'automatic position retains its suggestion evidence')
  assert.equal(value.measurement.result.checks.find(row => row.kind === 'containment').relation, 'contained')
  assert.ok(value.measurement.result.checks.filter(row => row.kind === 'building_overlap').every(row => row.relation === 'separate'))
  assert.ok(requests.includes('/api/placement-suggestions/v1/suggest'))
  evidence.push({ phase: 'automatic live suggestion', municipality: value.municipality, placement: value.measurement.result.input.placement })

  // A delayed suggestion may not undo a user's keyboard move.
  holdSuggestion = true
  await suggest().click()
  await until(async () => heldStarted, 'Suggestion request was not issued')
  await map().focus(); await page.keyboard.press('ArrowRight')
  await settled()
  const moved = (await current()).measurement.result.input.placement
  holdSuggestion = false; releaseSuggestion?.()
  await page.waitForTimeout(450)
  assert.deepEqual((await current()).measurement.result.input.placement, moved)
  evidence.push({ phase: 'late suggestion preserves edit', placement: moved })

  failSuggestion = true; await suggest().click()
  await page.waitForTimeout(450)
  assert.deepEqual((await current()).measurement.result.input.placement, moved)
  failSuggestion = false; await suggest().click(); await settled()

  // Select a known street through accessible controls, then use the intended-use step.
  await page.locator('#placement-action-front').click()
  await page.getByText('Mark without the map', { exact: true }).click()
  await page.getByRole('button', { name: 'Edge 1 borders a street', exact: true }).click()
  releaseStreets()
  let streetAfterPrefill
  await until(async () => {
    const record = await current()
    streetAfterPrefill = record.zoning_site_assumptions?.street_adjacency
    return record.street_prefill?.status === 'suggested' && record.evaluation_state === 'current' && streetAfterPrefill
  }, 'Victoria prefill and current street assumptions did not settle')
  assert.equal(streetAfterPrefill.origin, 'user')
  assert.equal(streetAfterPrefill.edge_ids.length, 1, 'late map results must preserve the manual mark')
  await visitStep(page, 'builder-property-details')
  await page.getByRole('button', { name: /Next: Intended purpose/ }).click()
  const purpose = page.locator('#builder-purpose')
  const purposeChoice = page.locator('#builder-intended-use')
  const changePurpose = purpose.getByRole('button', { name: 'Change intended purpose' })
  const nextChecks = purpose.getByRole('button', { name: /Next: Review placement checks/ })
  await until(async () => await page.locator('#builder-purpose-title').evaluate(el => document.activeElement === el), 'Purpose heading did not receive focus')
  assert.ok(await purpose.getByText('Garden suite', { exact: true }).isVisible())
  assert.equal(await purposeChoice.isVisible(), false, 'The captured answer is ready to use without opening the editor')
  await page.screenshot({ path: `${output}/desktop-captured-purpose.png` })
  await nextChecks.click()
  await page.locator('#builder-quick-checks-title').waitFor()
  await page.getByRole('button', { name: /Go straight to enquiry/ }).waitFor()
  assert.equal(await page.locator('.homeowner-summary__checks').evaluate(el => el.open), false, 'A clear footprint starts with the summary')
  await page.locator('#builder-quick-checks').evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' }))
  await page.screenshot({ path: `${output}/findings-${page.viewportSize().width}.png` })
  await until(async () => (await current()).placement_scenario_request?.proposal.proposed_use === 'garden_suite',
    'Captured purpose did not reach the current placement scenario')
  await visitStep(page, 'builder-purpose')
  await settled()
  await page.locator('#placement-action-place').click()
  await until(async () => await page.locator('.setback-map-layer').count() > 0, 'Expected source-backed setback overlay')
  value = await current()
  assert.ok(value.placement_scenario_result?.scenarios.length)
  evidence.push({ phase: 'setback overlay', request: value.placement_scenario_request, result: value.placement_scenario_result })
  await map().evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await page.screenshot({ path: `${output}/desktop-placement.png` })
  await page.setViewportSize({ width: 390, height: 844 })
  await map().evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await page.screenshot({ path: `${output}/mobile-placement.png` })
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), 'Mobile layout must not overflow horizontally')
  // The canvas includes padding outside the captured lot. An outside position
  // has a new conflict; the setbacks themselves must not disappear on movement.
  await map().click({ position: { x: 5, y: 5 } })
  await settled()
  assert.equal((await current()).measurement.result.checks.find(row => row.kind === 'containment').relation, 'outside')
  assert.ok(await page.locator('.setback-map-layer').count() > 0, 'Setback lines survive a move outside the lot')

  // Edit on a narrow viewport and revisit the garden path after comparing detached plans.
  await visitStep(page, 'builder-purpose')
  await changePurpose.scrollIntoViewIfNeeded()
  await page.screenshot({ path: `${output}/mobile-captured-purpose.png` })
  await changePurpose.focus()
  await page.keyboard.press('Enter')
  await until(async () => await purposeChoice.evaluate(el => document.activeElement === el), 'Changing purpose did not focus the selector')
  assert.equal(await purposeChoice.inputValue(), 'Garden suite')
  await purposeChoice.selectOption('Home office')
  await nextChecks.click()
  await settled()
  assert.equal((await current()).planning_comparison_scope.garden_suite_comparisons_applied, false)
  await page.locator('#builder-quick-checks').evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' }))
  await page.screenshot({ path: `${output}/findings-${page.viewportSize().width}.png` })
  await page.getByRole('button', { name: /Go straight to enquiry/ }).click()
  await page.locator('#builder-relationship').fill('I am helping the owner')
  await page.locator('#builder-nextStep').fill('Please advise whether this is worth investigating further.')
  const editedEnquiry = page.locator('#builder-unsent-preview')
  await until(async () => (await editedEnquiry.textContent())?.includes('Home office'), 'The corrected purpose did not reach the enquiry')
  await visitStep(page, 'builder-property')
  await page.getByRole('button', { name: 'Replace the main home' }).click()
  await detachedTitle.waitFor()
  await page.getByRole('button', { name: 'Add a garden suite', exact: true }).click()
  await tryModel.click()
  await settled()
  assert.equal((await current()).enquiry_inputs.intendedUse, 'Home office', 'Reopening the garden path preserves the explicit edit on the same parcel')
  assert.equal((await current()).project_settings.proposal.proposed_use, 'other')

  // Changing municipality keeps the drawn placement but invalidates Victoria findings.
  await visitStep(page, 'builder-property-details')
  const coverage = page.locator('#municipality-settings')
  await coverage.getByText('Change municipality', { exact: true }).click()
  await coverage.getByLabel('City or municipality in British Columbia').fill('Saanich')
  await coverage.getByRole('button', { name: 'Use municipality', exact: true }).click()
  await until(async () => (await current()).municipality.name === 'Saanich', 'City correction missing')
  value = await current()
  assert.ok(value.measurement)
  assert.equal(value.conditional_screening, null)
  assert.equal(value.placement_scenario_result, null)
  assert.equal(value.municipal_zoning_lookup, null)
  assert.equal(value.property_scan, null)
  assert.equal(value.planning_comparison_scope.garden_suite_comparisons_applied, false)
  assert.equal(await page.locator('.setback-map-layer').count(), 0)
  const report = page.locator('details').filter({ has: page.locator(':scope > summary', { hasText: 'Supporting screening report' }) }).last()
  await until(async () => (await report.textContent())?.includes('No local rule comparison was run for this site.'), 'Corrected report must drop Victoria rule wording')
  assert.doesNotMatch(await report.textContent(), /planning comparisons use a garden-suite scenario/)
  assert.equal(value.municipality.rule_coverage, 'unresolved', 'Changing the city does not relabel a Victoria parcel as Saanich')
  assert.equal(value.municipal_evaluation, null)
  evidence.push({ phase: 'municipality correction', municipality: value.municipality, retainedPlacement: value.measurement.result.input.placement })

  // Saanich reuses discovery, street observations and the common evaluation flow.
  await page.getByRole('button', { name: 'Change address', exact: true }).filter({ visible: true }).first().click()
  assert.equal(await propertyOptions.isVisible(), false, 'Clearing a parcel removes its option summary')
  const before = requests.length
  await search('200 Gorge Rd W')
  await page.getByRole('button', { name: /200 Gorge Rd W, Saanich/ }).click()
  await chooseLayout(/200 Gorge Rd W, Saanich/, before, { areaFinding: true })
  await until(async () => (await current()).zoning_site_assumptions?.street_adjacency?.origin === 'municipal_map', 'Missing Saanich prefill')
  const observed = await current()
  assert.equal(observed.municipality.jurisdiction_id, 'ca-bc-saanich')
  assert.equal(observed.municipality.rule_coverage, 'candidate')
  const original = observed.zoning_site_assumptions.street_adjacency
  assert.equal(original.edge_ids.length, 3)
  assert.ok(Object.values(original.mapped_names).includes('GORGE RD W'))
  assert.ok(!requests.slice(before).some(path => path.startsWith('/api/victoria-zoning/')))
  await page.locator('#placement-action-front').click()
  await page.getByText('Mark without the map', { exact: true }).click()
  const edge = page.getByRole('button', { name: 'Edge 3 borders a street', exact: true })
  assert.equal(await edge.getAttribute('aria-pressed'), 'true')
  const sourceLink = await page.getByRole('link', { name: 'Street map source' }).getAttribute('href')
  assert.match(sourceLink, /Streets\/FeatureServer\/0$/)
  await page.screenshot({ path: `${output}/saanich-editable-streets.png` })
  await edge.click()
  await until(async () => (await current()).zoning_site_assumptions?.street_adjacency?.edge_ids.length === 2, 'Street removal lost')
  assert.equal((await current()).zoning_site_assumptions.street_adjacency.origin, 'edited_map')
  await edge.click()
  await until(async () => (await current()).zoning_site_assumptions?.street_adjacency?.edge_ids.length === 3, 'Street addition lost')
  assert.ok(!Object.values((await current()).zoning_site_assumptions.street_adjacency.mapped_names).includes('GORGE RD W'), 'Manually re-added edge keeps its origin')
  await until(async () => (await report.textContent())?.includes('The visitor edited the street selection.'), 'Report lost edit provenance')
  await page.getByRole('button', { name: 'Not sure · clear street marks' }).click()
  await until(async () => !(await current()).zoning_site_assumptions?.street_adjacency?.edge_ids.length, 'Clear did not persist')
  evidence.push({ phase: 'Saanich editable prefill', suggested: original, afterClear: (await current()).zoning_site_assumptions.street_adjacency })

  await visitStep(page, 'builder-purpose')
  assert.ok(await purpose.getByText('Garden suite', { exact: true }).isVisible())
  await nextChecks.click()
  await visitStep(page, 'builder-property-details')
  await page.getByText('Add or correct local property facts', { exact: true }).click()
  const localInput = name => page.locator(`#municipal-input-${name}`)
  await localInput('lot_width').fill('12')
  await localInput('floor_area').fill('93')
  await localInput('open_space').fill('45')
  await localInput('zone_permits').selectOption('true')
  await localInput('sewer_service_area').selectOption('true')
  await settled()
  const scalar = async key => (await current()).municipal_evaluation?.screening.checks.find(check => check.rule.fact_id === key)
  for (const key of ['lot_area', 'lot_width', 'floor_area', 'open_space']) assert.equal((await scalar(key)).status, 'meets_under_assumptions', key)
  assert.equal((await current()).conditional_screening, null)
  assert.equal((await current()).placement_scenario_result, null)
  assert.equal((await scalar('floor_area')).fact.measurement_definition.includes('Gross Floor Area (R)'), true)
  await page.locator('#existing-suites').getByRole('button', { name: 'One', exact: true }).click()
  await until(async () => (await current()).zoning_site_assumptions?.existing_garden_suites.value === 1, 'Existing-suite edit did not reach the assessment')
  await settled()
  assert.equal((await scalar('no_existing_suite')).status, 'apparent_conflict_under_assumptions')
  assert.equal((await scalar('lot_area')).status, 'unsupported', 'Known existing suite must not be ignored')
  await page.locator('#existing-suites').getByRole('button', { name: 'None', exact: true }).click()
  await until(async () => (await current()).zoning_site_assumptions?.existing_garden_suites.value === 0, 'Existing-suite correction did not reach the assessment')
  await settled()
  await localInput('open_space').fill('44.999999999999999999')
  await settled()
  assert.equal((await scalar('open_space')).status, 'apparent_conflict_under_assumptions', 'Exact percentage below 45% cannot round into a match')
  await localInput('open_space').fill('45')
  await localInput('lot_area').fill('-1')
  await until(async () => (await current()).municipal_evaluation === null, 'Invalid override must not regain the mapped-area match')
  await localInput('lot_area').fill('399.99')
  await settled()
  assert.equal((await scalar('lot_area')).status, 'apparent_conflict_under_assumptions')
  assert.match(await report.textContent(), /exact values differ despite rounding/)
  assert.match(await report.textContent(), /District of Saanich.*unreviewed/)
  assert.doesNotMatch(await report.textContent(), /Candidate Victoria garden-suite comparison|GRD-1/)
  await localInput('lot_width').focus()
  await page.getByRole('button', { name: 'About Lot width definition', exact: true }).click()
  assert.match(await page.getByRole('tooltip').innerText(), /perpendicular line/)
  await page.screenshot({ path: `${output}/saanich-facts-mobile.png` })
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), 'Saanich facts must fit a phone')
  await page.setViewportSize({ width: 1280, height: 900 })
  await localInput('lot_width').scrollIntoViewIfNeeded()
  await page.screenshot({ path: `${output}/saanich-facts-desktop.png` })
  evidence.push({phase: 'Saanich measured comparisons and enquiry concern', result: (await current()).municipal_evaluation, report: await report.textContent()})

  await visitStep(page, 'builder-next')
  await page.locator('#builder-relationship').fill('I am helping the owner')
  await page.locator('#builder-nextStep').fill('Please advise whether this is worth investigating further.')
  const enquiry = page.locator('#builder-unsent-preview')
  await until(async () => (await enquiry.textContent())?.includes('Local planning comparisons'), 'Saanich enquiry did not compose')
  const message = await enquiry.innerText()
  assert.match(message, /I would like to keep the existing house\./)
  assert.match(message, /I would use it for Garden suite\./)
  assert.doesNotMatch(message, /considering replacing the existing house|still exploring whether to keep/i)
  assert.match(message, /Lot area:.*conflicts with the candidate threshold/)
  assert.match(message, /District of Saanich.*unreviewed/)
  assert.doesNotMatch(message, /No local rule comparison was run|Candidate Victoria|GRD-1|saanich-gs-min-lot-area/)
  evidence.push({phase: 'Saanich unsent provider enquiry', message})
  await visitStep(page, 'builder-property-details')

  // An obsolete response must not restore city-specific facts or findings.
  holdMunicipal = true
  await localInput('lot_width').fill('13')
  await until(async () => municipalStarted && !!releaseMunicipal, 'No delayed municipal response')
  await coverage.getByText('Change municipality', { exact: true }).click()
  await coverage.getByLabel('City or municipality in British Columbia').fill('Burnaby')
  await coverage.getByRole('button', { name: 'Use municipality', exact: true }).click()
  holdMunicipal = false; releaseMunicipal()
  await page.waitForTimeout(450)
  assert.equal((await current()).municipal_evaluation, null)
  assert.deepEqual((await current()).municipal_input_draft.values, {})
  const requestUrl = new URL(await coverage.getByRole('link', { name: 'Request Burnaby coverage' }).getAttribute('href'))
  assert.equal(requestUrl.hostname, 'github.com')
  assert.ok(!requestUrl.toString().includes('Gorge'))
  await coverage.getByLabel('City or municipality in British Columbia').fill('Saanich')
  await coverage.getByRole('button', { name: 'Use municipality', exact: true }).click()
  await settled()
  assert.equal((await scalar('lot_width')).status, 'needs_information', 'Switching back must not resurrect old local inputs')
  // Replay an actual lake parcel through the same editor. Keeping one mark and
  // replacing another must give the drawing and enquiry the correct provenance.
  await page.getByRole('button', { name: 'Change address', exact: true }).filter({ visible: true }).first().click()
  const beforeLake = requests.length
  await search('5015 Prospect Lake Rd')
  await page.getByRole('button', { name: /5015 Prospect Lake Rd, Saanich/ }).click()
  await chooseLayout(/5015 Prospect Lake Rd, Saanich/, beforeLake, { areaFinding: true, modelId: 'hewing-quadra4' })
  await until(async () => (await current()).zoning_site_assumptions?.waterfront?.origin === 'municipal_map', 'Lake marks did not arrive')
  const lakeSite = (await current()).zoning_site_assumptions
  assert.equal(lakeSite.waterfront.source.record_label, 'Prospect Lake')
  assert.equal(lakeSite.waterfront_edge_ids.length, 4)
  await page.locator('#placement-action-waterfront').click()
  const shore = page.getByRole('button', { name: 'Edge 2 adjoins water', exact: true })
  assert.equal(await shore.getAttribute('aria-pressed'), 'true')
  await shore.click()
  await until(async () => (await current()).zoning_site_assumptions?.waterfront_edge_ids.length === 3, 'Lake edit did not persist')
  await shore.click()
  await until(async () => (await current()).zoning_site_assumptions?.waterfront_edge_ids.length === 4, 'Lake addition did not persist')
  assert.equal(Object.keys((await current()).zoning_site_assumptions.waterfront_map).length, 3)
  await until(async () => (await report.textContent())?.includes('3 map-suggested waterfront edges: Prospect Lake'), 'Report lost waterfront provenance')
  await page.getByRole('button', { name: 'Prospect Lake · 4 adjoining edges' }).click()
  await until(async () => (await current()).zoning_site_assumptions?.waterfront.value === null, 'Removing the last mapped edge must not affirm inland status')
  assert.equal((await current()).municipality.rule_coverage, 'candidate')
  assert.deepEqual((await current()).municipal_input_draft.values, {}, 'Local facts cannot transfer to another property')
  evidence.push({phase: 'editable lake edge and grouped removal', suggested: lakeSite.waterfront, count: 4})
  assert.deepEqual(errors, [])
  await writeFile(`${output}/evidence.json`, JSON.stringify({ checks: evidence, requests, browserErrors: errors }, null, 2))
  console.log('PASS: property-first options, inline pickers, detached plan trial and roof changes, stale property finding, explicit model choice, Victoria/Saanich street prefill, Prospect Lake waterfront prefill, editable marks, smart placement, setbacks, recovery and narrow layout')
} catch (error) {
  await page.screenshot({ path: `${output}/failure.png`, fullPage: true }).catch(() => {})
  await writeFile(`${output}/failure.txt`, `${error.stack}\n\n${(await page.locator('body').innerText()).slice(0,22000)}`)
  throw error
} finally { releaseStreets(); releaseSuggestion?.(); releaseMunicipal?.(); releaseOpportunity?.(); await browser.close() }
