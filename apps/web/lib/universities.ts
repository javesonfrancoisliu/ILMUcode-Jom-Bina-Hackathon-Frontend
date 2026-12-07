import type { UniversityOut, UniversityType } from './schemas.ts'

const UNIVERSITY_TYPE_LABELS: Record<UniversityType, string> = {
  public: 'Public UA',
  private: 'Private',
  foreign_branch: 'Foreign Branch',
}

export function formatUniversityType(type: UniversityType): string {
  return UNIVERSITY_TYPE_LABELS[type]
}

export function matchesUniversityOption(
  universities: readonly UniversityOut[],
  value: string
): boolean {
  const normalized = value.trim().toLowerCase()
  if (!normalized) {
    return false
  }
  return universities.some((item) => item.name.trim().toLowerCase() === normalized)
}

export function filterUniversities(
  universities: readonly UniversityOut[],
  query: string
): UniversityOut[] {
  const term = query.trim().toLowerCase()
  if (!term) {
    return [...universities]
  }
  return universities.filter((item) => {
    const label = formatUniversityType(item.type).toLowerCase()
    return (
      item.name.toLowerCase().includes(term) ||
      (item.short_name ? item.short_name.toLowerCase().includes(term) : false) ||
      label.includes(term)
    )
  })
}
