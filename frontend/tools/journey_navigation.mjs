// Follow the same stage disclosure and anchor as a visitor.
export async function visitStep(page, anchor) {
  const nav = page.getByRole('navigation', { name: 'Prefab model steps' })
  const link = nav.locator(`a[href="#${anchor}"]`).first()
  const group = nav.locator('details:not([open])').filter({ has: page.locator(`a[href="#${anchor}"]`) })
  if (await group.count()) await group.locator('summary').click()
  await link.click()
}
