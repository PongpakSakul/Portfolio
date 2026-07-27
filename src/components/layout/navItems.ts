/** anchor id ต้องคงที่ทั้ง 2 ภาษา — ข้อความมาจาก dictionary */
export const NAV_ITEMS = [
  { id: 'about', href: '#about' },
  { id: 'skills', href: '#skills' },
  { id: 'projects', href: '#projects' },
  { id: 'experience', href: '#experience' },
  { id: 'contact', href: '#contact' },
] as const;

export type NavItemId = (typeof NAV_ITEMS)[number]['id'];

export interface ResolvedNavItem {
  href: string;
  label: string;
}
