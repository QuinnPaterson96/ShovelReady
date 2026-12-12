import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { DiscoveryFlow } from './flow'
import type { Address, Confirmed, Observation, Parcel, SearchResult, Transport } from './flow'
import { AddressCandidates, SiteDiscovery } from './SiteDiscovery'
import { CandidateChoices, leadingAddressIndex, leadingParcelIndex } from './CandidateChoices'
import type { RankedAddress } from './CandidateChoices'
import { liveTransport, parseAddresses, parseObservation, parseParcels } from './transport'
import saanichResponse from './address-api.fixture.json'
import mayStreetResponse from './may-street-api.fixture.json'
import ceceliaResponse from './cecelia-api.fixture.json'
import ceceliaComplete from './cecelia-complete-api.fixture.json'
import ceceliaNoCity from './cecelia-no-city-api.fixture.json'
import ceceliaWrongCity from './cecelia-wrong-city-api.fixture.json'
import cityAddress from './address_87.json'
import cityParcelSearch from './parcel_search_87.json'
import cityParcelObserve from './parcel_observe_87.json'
import cityRoofs from './buildings_87.json'
import municipalApi from './municipal-api.fixture.json'
import { placementCase } from './placement'
import { enquiry } from '../builder_demo/BuilderDemo'
import { MunicipalityCoverage } from '../municipality_coverage/MunicipalityCoverage'
import { coverageRequestUrl, municipalityFromAddress, municipalityFromProperty, type MunicipalityContext } from '../municipality_coverage/model'

const source = { provider: 'Public source', record: 'test record', capturedAt: '2026-09-28', sourceDate: null, url: null, review: 'unreviewed' }
const address: Address = { id: 'a', label: 'Corrected address', locality: 'Victoria', precision: 'CIVIC_NUMBER', issues: [], point: [-123, 48], crs: 'EPSG:4326', source, raw: { original: 'record' } }
const parcel: Parcel = { id: 'p', label: 'Parcel option', match: 'Address point lead, identity unverified', source, raw: { original: 'parcel' } }
const polygon = { type: 'Polygon' as const, coordinates: [[[500000, 5000000], [500010, 5000000], [500010, 5000010], [500000, 5000000]]] }
const observation: Observation = { parcel: { geometry: polygon, areaM2: 49.987 }, roofs: [], crs: 'EPSG:3157', buildingsState: 'partial', issues: ['roofline_fetch_failed'], source, roofSource: null, raw: { complete: true } }

test('actual API replay passes through the consumer into an attributed placement site', () => {
  // Python CI compares this same fixture against actual mounted HTTP responses.
  const parcel = parseParcels(municipalApi.search).candidates[0]
  const observation = parseObservation(municipalApi.observation, parcel)
  const confirmed: Confirmed = { schema_version: 'site-discovery.confirmed.v1', address, parcel, observation, review: 'unreviewed', screening: 'not_performed' }
  const site = placementCase(confirmed)
  assert.deepEqual(site.site.parcel.shape.geometry, municipalApi.observation.parcel.planar_geometry)
  assert.equal(site.site.buildings[0].basis, 'roofline')
  assert.equal(site.site.parcel.source.review_status, 'unreviewed')
  assert.equal(site.site.parcel.source.reference, municipalApi.observation.evidence[0].source_url)
  assert.doesNotMatch(site.case_id, /VIC-087/)
  assert.equal(placementCase({ ...confirmed, observation: { ...observation, buildingsState: 'partial', roofs: [] } }).site.capture.completeness, 'partial')
  const multipart = { type: 'MultiPolygon', coordinates: [municipalApi.observation.parcel.planar_geometry.coordinates] }
  const multi = parseObservation({ ...municipalApi.observation, parcel: { ...municipalApi.observation.parcel, planar_geometry: multipart } }, parcel)
  assert.deepEqual(multi.parcel.geometry, multipart)
  assert.match(multi.issues.join(' '), /cannot measure multipart/)
})
function deferred<T>() { let resolve!: (value: T) => void; return { promise: new Promise<T>(r => { resolve = r }), resolve } }

test('selection requires distinct address, parcel and property confirmation; edits invalidate it', async () => {
  const confirmed: unknown[] = []
  const transport: Transport = { async addresses() { return { status: 'ok', candidates: [address] } }, async parcels() { return { status: 'ok', candidates: [parcel] } }, async observe() { return observation } }
  const flow = new DiscoveryFlow(transport, () => {}, value => confirmed.push(value))
  flow.edit('525 Superior St, Victoria')
  await flow.search()
  assert.equal(flow.state.address, null)
  assert.equal(flow.state.confirmed, null)
  await flow.chooseAddress('a')
  assert.equal(flow.state.parcel, null)
  await flow.chooseParcel('p')
  assert.equal(flow.state.confirmed, null)
  flow.confirm()
  assert.equal(confirmed.length, 1)
  assert.equal((flow.state.confirmed as Confirmed | null)?.observation, observation)
  flow.edit('527 Superior St, Victoria')
  assert.equal(flow.state.confirmed, null)
  assert.equal(confirmed.at(-1), null)
})

test('late address and parcel replies cannot revive an old choice', async () => {
  const oldAddresses = deferred<SearchResult<Address>>()
  const oldParcels = deferred<SearchResult<Parcel>>()
  let addressCalls = 0
  const transport: Transport = {
    addresses() { addressCalls++; return addressCalls === 1 ? oldAddresses.promise : Promise.resolve({ status: 'no_match', candidates: [] }) },
    parcels() { return oldParcels.promise }, observe() { return Promise.resolve(observation) },
  }
  const flow = new DiscoveryFlow(transport, () => {}, () => {})
  flow.edit('old search'); const pending = flow.search()
  flow.edit('new search'); await flow.search()
  oldAddresses.resolve({ status: 'ok', candidates: [address] }); await pending
  assert.deepEqual(flow.state.addresses, [])
  assert.match(flow.state.message, /No address match/)
  const second = new DiscoveryFlow({ ...transport, addresses: async () => ({ status: 'ok', candidates: [address] }) }, () => {}, () => {})
  second.edit('first address'); await second.search()
  const parcelPending = second.chooseAddress('a')
  second.edit('different address')
  oldParcels.resolve({ status: 'ok', candidates: [parcel] }); await parcelPending
  assert.deepEqual(second.state.parcels, [])
  const lateObservation = deferred<Observation>()
  const third = new DiscoveryFlow({ addresses: async () => ({ status: 'ok', candidates: [address] }),
    parcels: async () => ({ status: 'ok', candidates: [parcel] }), observe: () => lateObservation.promise }, () => {}, () => {})
  third.edit('first address'); await third.search(); await third.chooseAddress('a')
  const observationPending = third.chooseParcel('p')
  third.edit('corrected address')
  lateObservation.resolve(observation); await observationPending
  assert.equal(third.state.observation, null)
  third.confirm(); assert.equal(third.state.confirmed, null)
})

test('failed and partial observation retry clears confirmation and ignores the older response', async () => {
  const late = deferred<Observation>()
  const confirmed: (Confirmed | null)[] = []
  let calls = 0
  const full = { ...observation, buildingsState: 'available', issues: [], roofs: [{ id: 'roof', geometry: polygon }] }
  const transport: Transport = {
    async addresses() { return { status: 'ok', candidates: [address] } },
    async parcels() { return { status: 'ok', candidates: [parcel] } },
    observe() { calls++; if (calls === 1) return Promise.reject(Error('provider')); if (calls === 2) return Promise.resolve(observation); if (calls === 3) return late.promise; return Promise.resolve(full) },
  }
  const flow = new DiscoveryFlow(transport, () => {}, value => confirmed.push(value))
  flow.edit('1144 May St'); await flow.search(); await flow.chooseAddress('a')
  await flow.chooseParcel('p')
  assert.match(flow.state.message, /response invalid/i)
  assert.equal(flow.state.observation, null)
  await flow.chooseParcel('p'); flow.confirm()
  assert.equal((flow.state.confirmed as Confirmed | null)?.observation.buildingsState, 'partial')
  const pending = flow.chooseParcel('p')
  assert.equal(confirmed.at(-1), null)
  await flow.chooseParcel('p')
  late.resolve(observation); await pending
  assert.equal((flow.state.observation as Observation | null)?.buildingsState, 'available')
  assert.equal(flow.state.confirmed, null)
  assert.equal((flow.state.observation as Observation | null)?.roofs.length, 1)
})

test('service failure and no-match keep manual continuation visible', async () => {
  const transport: Transport = { async addresses() { throw Error('offline') }, async parcels() { throw Error('offline') }, async observe() { throw Error('offline') } }
  const flow = new DiscoveryFlow(transport, () => {}, () => {})
  flow.edit('525 Superior St'); await flow.search()
  assert.match(flow.state.message, /continue manually/i)
  const html = renderToStaticMarkup(createElement(SiteDiscovery, { transport, onConfirm() {} }))
  assert.match(html, /retained lookup or <a href="#manual-address">manual site details below<\/a>/)
  assert.match(html, /Enter your address/)
  assert.doesNotMatch(html, /fit result/i)
})

test('municipal network outage is identified as source unavailability', async () => {
  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => { throw new TypeError('network down') }
  try {
    const victoria = { ...address, raw: { candidate: { address: { streetAddress: '1144 May St' } } } }
    await assert.rejects(liveTransport.parcels(victoria, new AbortController().signal), /City source temporarily unavailable/)
  } finally { globalThis.fetch = originalFetch }
})

test('provider evidence controls the leading suggestion and keeps alternatives selectable', () => {
  const first = { ...address, id: 'first', label: 'First', providerScore: 92 }
  const second = { ...address, id: 'second', label: 'Second', precision: 'STREET', providerScore: 88 }
  const ranked = [second, first]
  assert.equal(leadingAddressIndex(ranked), 1)
  const html = renderToStaticMarkup(createElement(CandidateChoices, { candidates: ranked, selectedId: second.id,
    leadingIndex: leadingAddressIndex(ranked), kind: 'address', render: (candidate, label) => createElement('button', { type: 'button', 'aria-pressed': candidate.id === second.id }, `${label}: ${candidate.id}`) }))
  assert.match(html, /Leading address suggestion: first/)
  assert.match(html, /<details[^>]*open=""[^>]*>/)
  assert.match(html, /Other match: second/)
  assert.match(html, /aria-pressed="true"/)
  assert.equal(leadingAddressIndex([first, { ...second, providerScore: 92 }]), null)
  assert.equal(leadingAddressIndex([{ ...first, issues: ['provider correction'] }, second]), null)
  assert.equal(leadingAddressIndex([first, { ...second, locality: 'Saanich' }]), 0)
  assert.equal(leadingAddressIndex([first, { ...second, precision: 'BLOCK' }]), null)
  assert.equal(leadingAddressIndex([first, { ...second, precision: 'CIVIC_NUMBER' }]), null)
  assert.equal(leadingAddressIndex([address, second]), null)
  assert.equal(leadingAddressIndex([{ ...first, raw: { candidate: { address: { unitNumber: '1' } } } }, { ...second, raw: { candidate: { address: { unitNumber: '2' } } } }]), null)
})

test('saved public May Street response shows the corrected civic lead, with raw faults recoverable', () => {
  // Public BC Geocoder response captured 2026-10-05. The 1144 civic record has
  // only PROVINCE/missing; all four alternatives are street-level and lose 1144.
  const parsed = parseAddresses(mayStreetResponse)
  assert.equal(leadingAddressIndex(parsed.candidates), 0)
  assert.match(parsed.candidates[0].issues[0], /Province omitted from search; provider supplied BC/)
  assert.doesNotMatch(parsed.candidates[0].issues.join(' '), /missing:/)
  assert.deepEqual((parsed.candidates[0].raw as { candidate: { faults: unknown[] } }).candidate.faults, mayStreetResponse.candidates[0].faults)
  assert.match(parsed.candidates[1].issues[0], /Street number.*1144.*did not match/)
  const html = renderToStaticMarkup(createElement(CandidateChoices, { candidates: parsed.candidates, selectedId: null,
    leadingIndex: leadingAddressIndex(parsed.candidates), kind: 'address', render: (candidate, label) => createElement('button', { type: 'button' }, `${label}: ${candidate.id}`) }))
  assert.match(html, /Leading address suggestion:/)
  assert.match(html, /Other matches \(4\)/)
  assert.doesNotMatch(html, /<details[^>]*open=""/)
})

test('incomplete Cecelia address leads only when the civic, street and locality identity stays unique', () => {
  // Public BC Geocoder response captured 2026-10-06. The reported query has one
  // exact civic/street/locality record; its only faults are omitted type/province.
  // The next candidate loses the civic number. These are provider observations,
  // not a probability threshold or proof that the parcel belongs to the user.
  const parsed = parseAddresses(ceceliaResponse)
  const [lead, street] = parsed.candidates
  assert.equal(lead.label, '419 Cecelia Rd, Victoria, BC')
  assert.equal(lead.providerScore, 93)
  assert.equal(street.precision, 'STREET')
  assert.equal(leadingAddressIndex(parsed.candidates), 0)
  assert.deepEqual(lead.providerFaults?.map(fault => `${fault.element}:${fault.fault}`), ['STREET_TYPE:missing', 'PROVINCE:missing'])
  assert.deepEqual((lead.raw as { candidate: { faults: unknown[] } }).candidate.faults, ceceliaResponse.candidates[0].faults)
  const html = renderToStaticMarkup(createElement(CandidateChoices, { candidates: parsed.candidates, selectedId: null,
    leadingIndex: leadingAddressIndex(parsed.candidates), kind: 'address', render: (candidate, label) => createElement('button', { type: 'button' }, `${label}: ${candidate.id}`) }))
  assert.match(html, /Leading address suggestion: 0:/)
  assert.match(html, /Other matches \(4\)/)
  assert.doesNotMatch(html, /<details[^>]*open=""/)
  const view = renderToStaticMarkup(createElement(AddressCandidates, { addresses: parsed.candidates, selectedId: null, onChoose() {} }))
  assert.match(view, /Matched to 419 Cecelia Rd/)
  assert.doesNotMatch(view, /Several address matches need review/)
  assert.match(view, /Other matches \(4\)/)
  assert.match(view, /Provider address details/)
  assert.match(view, /Street type was omitted from search/)
  assert.match(view, /BC Address Geocoder/)
  assert.match(view, /Complete address record/)

  const sameStreet = lead.providerAddress!
  assert.equal(leadingAddressIndex([lead, { ...street, providerAddress: { ...sameStreet, civicNumber: '', streetType: 'St' } }]), null)
  assert.equal(leadingAddressIndex([lead, { ...street, providerAddress: { ...sameStreet, civicNumber: '', localityName: 'Saanich' } }]), null)
  assert.equal(leadingAddressIndex([lead, { ...street, precision: 'CIVIC_NUMBER', providerAddress: { ...sameStreet, civicNumber: '421' } }]), null)
  assert.equal(leadingAddressIndex([lead, { ...street, precision: 'BLOCK' }]), null)
  assert.equal(leadingAddressIndex([{ ...lead, providerFaults: [{ element: 'STREET_TYPE', fault: 'notMatched', value: 'ST' }] }, street]), null)
  assert.equal(leadingAddressIndex([{ ...lead, providerFaults: [{ element: 'LOCALITY', fault: 'isAlias', value: 'SAANICH' }] }, street]), null)
  assert.equal(leadingAddressIndex([{ ...lead, providerFaults: [{ element: 'LOCALITY', fault: 'missing', value: '' }] }, street]), null)
  const ambiguous = renderToStaticMarkup(createElement(AddressCandidates, { addresses: [{ ...lead, providerFaults: [{ element: 'LOCALITY', fault: 'isAlias', value: 'SAANICH' }], issues: ['City or locality “SAANICH” was treated as an alternate name'] }, street], selectedId: null, onChoose() {} }))
  const broad = renderToStaticMarkup(createElement(AddressCandidates, { addresses: [street], selectedId: null, onChoose() {} }))
  assert.match(broad, /specific street address/)
  assert.match(broad, /<details><summary>Other possible matches/)
  assert.equal((ambiguous.match(/Several address matches need review/g) ?? []).length, 1)
  assert.match(ambiguous, /City or locality.*SAANICH/)
  assert.doesNotMatch(ambiguous, /Other matches/)
  const units: RankedAddress[] = [{ ...lead, providerAddress: { ...sameStreet, unitNumber: '1' } },
    { ...street, providerAddress: { ...sameStreet, unitNumber: '2' } }]
  assert.equal(leadingAddressIndex(units), null)
})

test('actual complete and municipality variants preserve address identity boundaries', () => {
  const complete = parseAddresses(ceceliaComplete).candidates
  assert.equal(complete[0].label, '419 Cecelia Rd, Victoria, BC')
  assert.equal(complete[0].providerScore, 100)
  assert.deepEqual(complete[0].providerFaults, [])
  assert.equal(leadingAddressIndex(complete), 0)

  // Without Victoria, the provider also offers 419 Celia Rd in Cranbrook at
  // BLOCK precision, only three provider points below the Victoria civic row.
  const noCity = parseAddresses(ceceliaNoCity).candidates
  assert.equal(noCity[1].label, '419 Celia Rd, Cranbrook, BC')
  assert.equal(noCity[1].precision, 'BLOCK')
  assert.equal(leadingAddressIndex(noCity), null)

  // Saanich is supplied but the civic result reports it as a locality alias.
  const wrongCity = parseAddresses(ceceliaWrongCity).candidates
  assert.equal(wrongCity[0].locality, 'Victoria')
  assert.equal(wrongCity[0].providerFaults?.[0].element, 'LOCALITY')
  assert.equal(leadingAddressIndex(wrongCity), null)
  assert.equal(municipalityFromAddress(wrongCity[0]).name, 'City of Victoria', 'route from the selected provider locality, not the original Saanich search')
})

test('city routing follows selected source evidence, clears old selection and never calls Victoria for unsupported cities', async () => {
  // Independent expectation: selecting a returned Langford record must never reuse
  // Victoria parcel/rule coverage, even if the search text says Victoria.
  const contexts: (MunicipalityContext | null)[] = []
  const confirmed: (Confirmed | null)[] = []
  const unsupported = { ...address, id: 'langford', locality: 'Langford', label: 'A Langford address, Victoria postal area' }
  const unknown = { ...address, id: 'unknown', locality: null, label: 'Victoria in display text only' }
  const municipalParcel = parseParcels(municipalApi.search).candidates[0]
  const municipalObservation = parseObservation(municipalApi.observation, municipalParcel)
  let parcelQueries = 0
  const transport: Transport = { async addresses() { return { status: 'ok', candidates: [address, unsupported, unknown] } },
    async parcels() { parcelQueries++; return { status: 'ok', candidates: [municipalParcel] } }, async observe() { return municipalObservation } }
  const flow = new DiscoveryFlow(transport, () => {}, value => confirmed.push(value), true, value => contexts.push(value))
  flow.edit('address, Victoria'); await flow.search(); await flow.chooseAddress(address.id)
  assert.equal(contexts[0]?.origin, 'geocoder_locality')
  assert.equal(contexts.at(-1)?.origin, 'municipal_parcel')
  assert.equal(municipalityFromProperty(flow.state.confirmed!).rule_coverage, 'victoria_candidate')
  await flow.chooseAddress(unsupported.id)
  assert.equal(parcelQueries, 1)
  assert.equal(flow.state.confirmed, null)
  assert.equal(confirmed.at(-1), null)
  assert.equal(contexts.at(-1)?.name, 'Langford')
  assert.equal(contexts.at(-1)?.rule_coverage, 'unavailable')
  assert.equal(flow.state.address?.id, unsupported.id)
  const request = new URL(coverageRequestUrl(flow.state.municipality!)!)
  assert.equal(request.origin, 'https://github.com')
  assert.equal(request.pathname, '/QuinnPaterson96/ShovelReady/issues/new')
  assert.match(request.searchParams.get('title')!, /Langford/)
  assert.ok(!request.toString().includes(encodeURIComponent(unsupported.label)), 'request prefills municipality only, not property details')
  const html = renderToStaticMarkup(createElement(MunicipalityCoverage, { value: flow.state.municipality, onManual() {} }))
  assert.match(html, /Request Langford coverage/)
  assert.match(html, /Continue with a site sketch/)
  assert.match(html, /Submit the form there to send your request/)
  await flow.chooseAddress(unknown.id)
  assert.equal(parcelQueries, 1)
  assert.equal(contexts.at(-1)?.rule_coverage, 'unresolved')
  assert.equal(coverageRequestUrl(flow.state.municipality!), null)
  flow.edit('new search')
  assert.equal(contexts.at(-1), null)
})

test('late Victoria parcel results cannot overwrite a newly selected unsupported municipality', async () => {
  const late = deferred<SearchResult<Parcel>>()
  const unsupported = { ...address, id: 'langford', locality: 'Langford' }
  const flow = new DiscoveryFlow({ async addresses() { return { status: 'ok', candidates: [address, unsupported] } },
    parcels() { return late.promise }, async observe() { return observation } }, () => {}, () => {}, true)
  flow.edit('Victoria'); await flow.search()
  const pending = flow.chooseAddress(address.id)
  await flow.chooseAddress(unsupported.id)
  late.resolve({ status: 'ok', candidates: [parcel] }); await pending
  assert.equal(flow.state.municipality?.name, 'Langford')
  assert.equal(flow.state.municipality?.rule_coverage, 'unavailable')
  assert.equal(flow.state.confirmed, null)
  assert.deepEqual(flow.state.parcels, [])
})

test('saved Saanich response and material civic, tie and unit alternatives stay expanded', () => {
  const parsed = parseAddresses(saanichResponse)
  assert.equal(leadingAddressIndex(parsed.candidates), null) // competing BLOCK record changes direction and locality
  const [lead, street] = parseAddresses(mayStreetResponse).candidates
  assert.equal(leadingAddressIndex([lead, { ...street, precision: 'CIVIC_NUMBER' }]), null)
  assert.equal(leadingAddressIndex([lead, { ...street, providerScore: 99 }]), null)
  const unitChoices: RankedAddress[] = [{ ...lead, providerAddress: { ...lead.providerAddress!, unitNumber: '1' } },
    { ...street, providerAddress: { ...street.providerAddress!, unitNumber: '2' } }]
  assert.equal(leadingAddressIndex(unitChoices), null)
  assert.equal(leadingAddressIndex([{ ...lead, providerFaults: [{ element: 'LOCALITY', fault: 'isAlias', value: 'VICTORIA' }] }, street]), null)
})

test('choosing a disclosed May Street alternative clears the prior property confirmation', async () => {
  const choices = parseAddresses(mayStreetResponse).candidates
  const notices: (Confirmed | null)[] = []
  const transport: Transport = { async addresses() { return { status: 'ok', candidates: choices } },
    async parcels() { return { status: 'ok', candidates: [parcel] } }, async observe() { return observation } }
  const flow = new DiscoveryFlow(transport, () => {}, value => notices.push(value))
  flow.edit(mayStreetResponse.query); await flow.search()
  assert.equal(flow.state.address, null)
  await flow.chooseAddress(choices[0].id); await flow.chooseParcel(parcel.id); flow.confirm()
  assert.equal(flow.state.confirmed?.address.id, choices[0].id)
  await flow.chooseAddress(choices[1].id)
  assert.equal((flow.state.address as Address | null)?.id, choices[1].id)
  assert.equal(flow.state.parcel, null)
  assert.equal(flow.state.observation, null)
  assert.equal(flow.state.confirmed, null)
  assert.equal(notices.at(-1), null)
})

test('multiple parcel joins stay unresolved while a sole source join can be shown first', () => {
  const join = { ...parcel, id: 'join', relation: 'gislink_join' as const }
  const otherJoin = { ...parcel, id: 'join2', relation: 'gislink_join' as const }
  const nearby = { ...parcel, id: 'nearby', relation: 'spatial_lead' as const }
  assert.equal(leadingParcelIndex([nearby, join]), 1)
  assert.equal(leadingParcelIndex([join, otherJoin, nearby]), null)
  assert.equal(leadingParcelIndex([parcel, nearby]), null)
  const html = renderToStaticMarkup(createElement(CandidateChoices, { candidates: [join, otherJoin, nearby], selectedId: otherJoin.id,
    leadingIndex: leadingParcelIndex([join, otherJoin, nearby]), kind: 'parcel', render: (candidate, label) => createElement('button', { type: 'button' }, `${label}: ${candidate.id}`) }))
  assert.doesNotMatch(html, /Other matches/)
  assert.match(html, /join2/)
  assert.match(html, /nearby/)
})

test('alternate parcel choice invalidates a prior confirmation', async () => {
  const alternate = { ...parcel, id: 'alternate', label: 'Other parcel' }
  const notices: (Confirmed | null)[] = []
  const transport: Transport = { async addresses() { return { status: 'ok', candidates: [address] } },
    async parcels() { return { status: 'ok', candidates: [parcel, alternate] } }, async observe() { return observation } }
  const flow = new DiscoveryFlow(transport, () => {}, value => notices.push(value))
  flow.edit('1144 May St'); await flow.search(); await flow.chooseAddress('a'); await flow.chooseParcel('p'); flow.confirm()
  assert.equal(flow.state.confirmed?.parcel.id, 'p')
  await flow.chooseParcel('alternate')
  assert.equal(flow.state.parcel?.id, 'alternate')
  assert.equal(flow.state.confirmed, null)
  assert.equal(notices.at(-1), null)
})

test('published BC address contract preserves correction, coordinate CRS and source record', async () => {
  // This is #166's saved public Saanich API response, copied without modification.
  const api = saanichResponse
  const parsed = parseAddresses(api)
  assert.equal((parsed.candidates[0] as { providerScore?: number }).providerScore, api.candidates[0].score)
  assert.equal(parsed.candidates[0].locality, 'Saanich')
  assert.equal(parsed.candidates[0].source.sourceDate, '2026-07-07')
  assert.deepEqual(parsed.candidates[0].point, [-123.3965421, 48.4474531])
  assert.equal((parsed.candidates[0].raw as { candidate: { providerSiteId: string } }).candidate.providerSiteId, api.candidates[0].providerSiteId)
  assert.throws(() => parseAddresses({ ...api, candidates: [{ ...api.candidates[0], point: { ...api.candidates[0].point, crs: 'EPSG:3157' } }] }))
  const originalFetch = globalThis.fetch
  try {
    globalThis.fetch = async (input, init) => {
      assert.equal(input, '/api/address-search')
      assert.equal(init?.method, 'POST')
      assert.deepEqual(JSON.parse(String(init?.body)), { schemaVersion: 'sr-address-search.v1', query: api.query, maxResults: 5 })
      return { ok: true, json: async () => api } as Response
    }
    const response = await liveTransport.addresses(api.query, new AbortController().signal)
    assert.equal(response.candidates.length, api.candidates.length)
  } finally { globalThis.fetch = originalFetch }
})

test('municipal contracts keep joined identity, projected geometry and partial roofline uncertainty', async () => {
  // The City feature bodies are exact #167 saved provider bytes. The response
  // envelope follows its api.py output because #167 has no saved normalized JSON.
  const receipt = (record: string, raw: unknown) => ({ provider: 'City of Victoria Open Data', record_label: record,
    source_url: 'https://maps.victoria.ca/server/rest/services/OpenData/OpenData_Land/MapServer/11/query',
    captured_at_utc: '2026-09-29T02:53:00Z', review_status: 'unreviewed_live_observation',
    source_date_limit: 'Feature update date and positional accuracy not supplied.', raw_response: raw })
  const ref = { source: 'city-of-victoria-pid-parcels', object_id: 87 }
  const search = { schema_version: 'municipal-sites.v1', status: 'candidates', note: 'Select explicitly',
    candidates: [{ parcel_ref: ref, pid: '001-328-107', gislink: '03229041', address: '1144 MAY ST', address_object_id: 9209,
      relation: 'gislink_join', identity_status: 'source_join_unreviewed', attributes: cityParcelSearch.features[0].attributes }],
    evidence: [receipt('Address MapServer response', cityAddress), receipt('Parcel MapServer response', cityParcelSearch)] }
  const parcel = parseParcels(search).candidates[0]
  assert.equal((parcel as { relation?: string }).relation, 'gislink_join')
  assert.equal(parcel.label, '1144 MAY ST')
  assert.match(parcel.match, /unreviewed/)
  const feature = (row: { attributes: object; geometry?: object }, area: number) => ({ attributes: row.attributes, geometry: row.geometry, planar_geometry: { type: 'Polygon', coordinates: (row.geometry as { rings: number[][][] }).rings.map(ring => ring.map(point => point.slice(0, 2))) },
    horizontal_crs: 'EPSG:3157', area_m2: area, geometry_issue: null })
  const observed = { schema_version: 'municipal-sites.v1', status: 'available', parcel_ref: ref,
    parcel: feature(cityParcelObserve.features[0], 642.0220911965725),
    rooflines: [{ ...feature(cityRoofs.features[0], 195.44367200018118), intersection_area_m2: 195.4,
      relationship: 'spatial_intersection_not_ownership' }], issues: [],
    evidence: [receipt('Parcel MapServer response', cityParcelObserve), receipt('Building MapServer response', cityRoofs)] }
  const parsed = parseObservation(observed, parcel)
  assert.equal(parsed.crs, 'EPSG:3157')
  assert.equal(parsed.parcel.areaM2, 642.0220911965725)
  assert.equal(parsed.roofs.length, 1)
  assert.equal(parsed.roofs[0].geometry.coordinates[0][0][0], cityRoofs.features[0].geometry.rings[0][0][0])
  const partial = parseObservation({ ...observed, status: 'partial', rooflines: [], issues: ['roofline_fetch_failed'], evidence: observed.evidence.slice(0, 1) }, parcel)
  assert.equal(partial.buildingsState, 'partial')
  assert.match(partial.issues.join(' '), /roofline_fetch_failed/)
  assert.throws(() => parseObservation({ ...observed, status: 'stale', parcel: null }, parcel), /changed at the source/)
  const originalFetch = globalThis.fetch
  try {
    const calls: unknown[] = []
    globalThis.fetch = async (input, init) => {
      calls.push([input, JSON.parse(String(init?.body))])
      return { ok: true, json: async () => calls.length === 1 ? search : observed } as Response
    }
    const victoria = { ...address, label: '1144 May St, Victoria, BC', raw: { candidate: { address: { streetAddress: '1144 May St' } } } }
    const found = await liveTransport.parcels(victoria, new AbortController().signal)
    await liveTransport.observe(found.candidates[0], new AbortController().signal)
    assert.deepEqual(calls[0], ['/api/municipal-sites/search', { schema_version: 'municipal-sites.v1', address: '1144 May St', suggest_addresses: true }])
    assert.deepEqual(calls[1], ['/api/municipal-sites/observe', { schema_version: 'municipal-sites.v1', parcel_ref: ref, expected_pid: '001-328-107' }])
    assert.equal((await liveTransport.parcels({ ...victoria, locality: 'Langford' }, new AbortController().signal)).status, 'outside_coverage')
  } finally { globalThis.fetch = originalFetch }
})

test('Model 300 sole parcel proceeds with selected provenance; alternatives still require a choice', async () => {
  // Provider boundary returns either one parcel or two equally valid candidates.
  // A sole lead permits exploration, never user identity attestation.
  const accepted: (Confirmed | null)[] = []
  const transport: Transport = { async addresses() { return { status: 'ok', candidates: [address] } }, async parcels() { return { status: 'ok', candidates: [parcel] } }, async observe() { return observation } }
  const flow = new DiscoveryFlow(transport, () => {}, value => accepted.push(value), true)
  flow.edit('Example Victoria address'); await flow.search(); await flow.chooseAddress('a')
  assert.equal((flow.state.confirmed as Confirmed | null)?.schema_version, 'site-discovery.selected.v1')
  const selected = flow.state.confirmed!
  assert.ok(selected.schema_version === 'site-discovery.selected.v1')
  assert.equal(selected.selection_basis, 'sole_candidate')
  assert.equal(selected.identity_attestation, 'not_confirmed')
  assert.deepEqual(selected.observation, observation)
  const draft = enquiry(null, { intendedUse: '', timing: '', budget: '', access: '', services: '' }, null, false, selected)
  assert.doesNotMatch(draft, /The sender must/)
  assert.doesNotMatch(draft, /User-confirmed/)
  assert.match(placementCase(selected).site.capture.limitations.join(' '), /identity, ownership and legal boundaries are not confirmed/)
  flow.reject()
  assert.equal(accepted.at(-1), null)
  assert.equal(flow.state.confirmed, null)
  const multiple = new DiscoveryFlow({ ...transport, async parcels() { return { status: 'ok', candidates: [parcel, { ...parcel, id: 'alternative' }] } } }, () => {}, () => {}, true)
  multiple.edit('Example Victoria address'); await multiple.search(); await multiple.chooseAddress('a')
  assert.equal(multiple.state.parcel, null)
  assert.equal(multiple.state.confirmed, null)
  await multiple.chooseParcel('alternative')
  const chosen = multiple.state.confirmed as Confirmed | null
  assert.equal(chosen?.parcel.id, 'alternative')
  assert.ok(chosen?.schema_version === 'site-discovery.selected.v1')
  assert.equal(chosen.selection_basis, 'user_choice')
})

test('automatic selection ignores late geometry after address edits and recovers from missing geometry', async () => {
  const late = deferred<Observation>()
  const accepted: (Confirmed | null)[] = []
  let attempt = 0
  const flow = new DiscoveryFlow({ async addresses() { return { status: 'ok', candidates: [address] } }, async parcels() { return { status: 'ok', candidates: [parcel] } }, observe() { attempt++; return attempt === 1 ? late.promise : attempt === 2 ? Promise.reject(Error('geometry missing')) : Promise.resolve(observation) } }, () => {}, value => accepted.push(value), true)
  flow.edit('Original address'); await flow.search()
  const pending = flow.chooseAddress('a')
  await Promise.resolve() // Parcel reply starts the observation request.
  flow.edit('Changed address')
  late.resolve(observation); await pending
  assert.equal(flow.state.confirmed, null)
  assert.equal(accepted.length, 0)
  await flow.search(); await flow.chooseAddress('a')
  assert.equal(flow.state.confirmed, null)
  assert.match(flow.state.message, /Retry this parcel or continue manually/)
  await flow.chooseParcel('p')
  assert.equal((flow.state.confirmed as Confirmed | null)?.schema_version, 'site-discovery.selected.v1')
  const retry = flow.chooseParcel('p')
  assert.equal(accepted.at(-1), null)
  await retry
  assert.equal((flow.state.confirmed as Confirmed | null)?.observation.buildingsState, 'partial')
})

test('automatic property selection with multipart geometry stays a manual continuation', async () => {
  const multi: Observation = { ...observation, parcel: { ...observation.parcel, geometry: { type: 'MultiPolygon', coordinates: [polygon.coordinates] } } }
  const flow = new DiscoveryFlow({ async addresses() { return { status: 'ok', candidates: [address] } }, async parcels() { return { status: 'ok', candidates: [parcel] } }, async observe() { return multi } }, () => {}, () => { assert.fail('Unusable parcel must not open placement') }, true)
  flow.edit('Example address'); await flow.search(); await flow.chooseAddress('a')
  assert.equal(flow.state.confirmed, null)
  assert.match(flow.state.message, /not supported yet/)
})
