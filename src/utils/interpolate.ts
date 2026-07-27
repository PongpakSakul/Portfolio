/** แทนค่าตัวแปรในข้อความ: interpolate('รวม {{n}} รายการ', { n: 3 }) */
export const interpolate = (
  template: string,
  vars: Record<string, string | number>,
): string => template.replace(/\{\{(\w+)\}\}/g, (_match, key: string) => String(vars[key] ?? ''));
