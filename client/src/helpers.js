// small shared pieces that more than one page uses, so each one only lives in one place

// the choices for a resource's category. the browse filter and the add/edit form both use this list
export const CATEGORIES = ['Notes', 'Study Guide', 'Practice Problems', 'Helpful Link']

// the study material box stops at this many characters. one character can take up to 4 bytes,
// so 100,000 stays well under the 1 MB request limit the server sets
export const STUDY_MATERIAL_MAX = 100000

// trims the spaces off the front and back of every text field in an object.
// gives back a brand new object, so what's typed in the form stays exactly as it was
export function trimValues(values) {
  const trimmed = {}
  for (const key of Object.keys(values)) {
    trimmed[key] = values[key].trim()
  }
  return trimmed
}
