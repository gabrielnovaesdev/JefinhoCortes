/** Lets a link open a tab group (CaseTabs) on a given case, whether or not the group has mounted yet. */
export const PICK = 'case-pick'
export const picked: Record<string, string> = {}

export function pickCase(group: string, caseId: string) {
  picked[group] = caseId
  dispatchEvent(new CustomEvent(PICK, { detail: { group, id: caseId } }))
}
