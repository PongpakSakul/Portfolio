# 10. Function & Conditional Style

> **เป้าหมาย:** happy path สั้น อ่านจบในครั้งเดียว ความซับซ้อนไม่ถูกซ่อนใน nesting

---

## ส่วน 1: Boolean expressions

### Rule 1.1 — ห้าม if/else สำหรับ return boolean

```ts
// ❌ 5 บรรทัดสำหรับสิ่งที่ควรเป็น 1
function canSubmit(state: ContactFormState) {
  if (state.status === 'idle' || state.status === 'invalid') {
    return true;
  }
  else return false;
}

// ✅
const canSubmit = (state: ContactFormState): boolean =>
  state.status === 'idle' || state.status === 'invalid';
```

### Rule 1.2 — เทียบกับหลายค่า → `Array.includes` + named constant

```ts
// ❌
const isNav = path === '/th' || path === '/en' || path === '/th/projects' || path === '/en/projects';

// ✅
const NAV_PATHS = ['/th', '/en', '/th/projects', '/en/projects'] as const;
const isNavPath = NAV_PATHS.includes(path as (typeof NAV_PATHS)[number]);
```

### Rule 1.3 — Boolean naming

| รูปแบบ | ใช้กับ | ตัวอย่าง |
|---|---|---|
| `is*` | สถานะ | `isPending`, `isDark`, `isFeatured` |
| `has*` | มี/ไม่มี | `hasError`, `hasDemoLink` |
| `can*` / `should*` | เงื่อนไขอนุญาต | `canSubmit`, `shouldReduceMotion` |

**ห้าม** `check*` ที่ return boolean (`checkIsValid()` → `isValid()`)
**ห้าม** ตั้งชื่อ `is*` แล้ว return string/object (`const isTheme = 'dark' | 'light'` → `const theme`)

---

## ส่วน 2: Control flow

### Rule 2.1 — Early return ดีกว่า nested if

```ts
// ❌
function getCover(project?: Project) {
  if (project) {
    if (project.cover) {
      if (project.cover.src) {
        return project.cover;
      }
    }
  }
  return null;
}

// ✅
function getCover(project?: Project): ImageAsset | null {
  if (!project?.cover?.src) return null;
  return project.cover;
}
```

### Rule 2.2 — Validation chain pattern

ใช้ลำดับนี้ทุก Server Action / handler ที่มีหลายเงื่อนไข:

```ts
export async function submitContact(_prev, formData): Promise<ContactFormState> {
  // 1. parse input
  const parsed = contactSchema.safeParse(toObject(formData));

  // 2. hard validation — ออกทันที
  if (!parsed.success) return { status: 'invalid', fieldErrors: parsed.error.flatten().fieldErrors };

  // 3. guard เชิง policy
  if (!checkRateLimit(await getClientIp())) return { status: 'rateLimited' };

  // 4. side effect — บรรทัดสุดท้าย เกิดเมื่อทุก guard ผ่าน
  try {
    await sendContactEmail(parsed.data);
    return { status: 'success' };
  } catch (error) {
    console.error('[contact] send failed', error);
    return { status: 'error' };
  }
}
```

หลัก: **action จริงอยู่ท้ายสุด** ไม่ซ่อนอยู่กลาง nested if

### Rule 2.3 — Discriminated union แทน boolean หลายตัว

```ts
// ❌ state ที่เป็นไปไม่ได้ก็ยังคอมไพล์ผ่าน (success + error พร้อมกัน)
const [isSuccess, setIsSuccess] = useState(false);
const [isError, setIsError] = useState(false);
const [errorMessage, setErrorMessage] = useState('');

// ✅ ผิดกฎก็คือคอมไพล์ไม่ผ่าน
type Status = { kind: 'idle' } | { kind: 'success' } | { kind: 'error'; code: string };
```

### Rule 2.4 — Switch สำหรับ mapping ≥ 3 case (และ union ต้อง exhaustive)

```tsx
// ✅ switch บน discriminant + default ที่จับกรณีเหลือ
switch (state.status) {
  case 'success': return <FormStatus tone="success">{labels.success}</FormStatus>;
  case 'rateLimited': return <FormStatus tone="warning">{labels.rateLimited}</FormStatus>;
  case 'error': return <FormStatus tone="error">{labels.error}</FormStatus>;
  default: return null;
}

// ✅ ถ้าทุก case คืน value ตรงๆ → object lookup อ่านง่ายกว่า
const TONE_BY_STATUS = { success: 'success', rateLimited: 'warning', error: 'error' } as const;
```

### Rule 2.5 — Happy path ก่อน, edge case ทีหลัง

```ts
// ✅
const buildLocaleHref = (pathname: string, next: Locale): string => {
  const segments = pathname.split('/');
  if (segments.length < 2) return `/${next}`;      // edge case สั้นๆ ตอนต้น
  segments[1] = next;
  return segments.join('/');
};
```

---

## ส่วน 3: Function design

### Rule 3.1 — 1 function 1 หน้าที่, < 50 บรรทัด

เกินแล้วแปลว่าทำหลายอย่าง → แยก helper (ดู [12](./12-when-to-refactor.md))

### Rule 3.2 — Naming ตามสิ่งที่ทำ

| Prefix | ใช้กับ | ตัวอย่าง |
|---|---|---|
| `handle*` | event handler | `handleToggleTheme`, `handleSubmit` |
| `build*` | สร้าง object/string | `buildLocaleHref`, `buildPersonSchema` |
| `format*` | แปลงค่าเพื่อแสดง | `formatDateRange`, `formatYear` |
| `parse*` | string → typed | `parseYearMonth` |
| `get*` | ดึงค่า (sync, ไม่มี side effect) | `getProjectBySlug`, `getFeaturedProjects` |
| `pick*` | เลือกค่าจากตัวเลือก | `pick(localized, locale)` |
| `is*` / `has*` / `can*` | predicate | `isLocale`, `hasDemoLink` |
| `sort*` / `filter*` | จัดชุดข้อมูล | `sortProjects` |
| `send*` | side effect ภายนอก | `sendContactEmail` |

**ห้าม** ชื่อกว้างๆ: `doStuff`, `process`, `data2`, `handle`

### Rule 3.3 — util ที่ export ต้องมี explicit return type

```ts
// ❌ export const pick = (v, l) => v[l];
// ✅
export const pick = <T,>(value: Localized<T>, locale: Locale): T => value[locale];
```

### Rule 3.4 — IIFE ใช้เมื่อจำเป็นเท่านั้น

```ts
// ❌ IIFE เพื่อ return string เดียว
const label = (() => { if (isDark) return 'light'; return 'dark'; })();

// ✅
const label = isDark ? 'light' : 'dark';
```

ใช้ IIFE ได้เมื่อมี ≥ 3 branch ที่ต้อง `if/return` ในตำแหน่งที่เป็น expression

### Rule 3.5 — Pure function ต้อง pure

`format*`, `get*`, `build*`, `sort*` ห้ามแตะ `window`/`document`/`Date.now()` ข้างใน — ถ้าต้องใช้เวลาปัจจุบัน ให้รับเป็นพารามิเตอร์ (`now: Date`) เพื่อไม่ให้ผลลัพธ์ต่างกันระหว่าง server กับ client (hydration mismatch)

---

## ส่วน 4: Reduce duplication

### Rule 4.1 — pattern ซ้ำ 3 ครั้ง → extract

```ts
// ❌ ซ้ำ 3 ที่
<p>{project.summary[locale]}</p>
<p>{project.role[locale]}</p>
<p>{profile.headline[locale]}</p>

// ✅ helper เดียว — เผื่อวันหลังต้องมี fallback ก็แก้ที่เดียว
<p>{pick(project.summary, locale)}</p>
```

### Rule 4.2 — Branch ที่เหมือนกัน 80%+ → base + override

```ts
const base = { title, description, alternates: { canonical } };
return isDetailPage
  ? { ...base, openGraph: { ...og, type: 'article' } }
  : { ...base, openGraph: { ...og, type: 'website' } };
```

### Rule 4.3 — Nullable / array-or-single → util เดียว

```ts
export const toArray = <T,>(x: T | T[] | null | undefined): T[] =>
  x == null ? [] : Array.isArray(x) ? x : [x];
```

---

## ส่วน 5: Ternary

### Rule 5.1 — ternary > 2 บรรทัดใน object literal → แยก const ก่อน

```ts
// ❌
const metadata = {
  title: locale === 'th' ? `${dict.meta.homeTitle} | ${SITE.name}` : `${SITE.name} — ${dict.meta.homeTitle}`,
};

// ✅
const title = locale === 'th'
  ? `${dict.meta.homeTitle} | ${SITE.name}`
  : `${SITE.name} — ${dict.meta.homeTitle}`;
const metadata = { title };
```

### Rule 5.2 — nested ternary > 2 ระดับ → `if` หรือ IIFE

ยกเว้น: ternary ใน `cn()` สำหรับสลับ class เส้นเดียวใช้ได้

---

## ส่วน 6: Error handling

### Rule 6.1 — ห้าม empty `catch {}`

```ts
// ❌ bug หายไปเงียบๆ
try { localStorage.setItem('theme', next); } catch {}

// ✅ ถ้าตั้งใจ swallow ต้องเขียนเหตุผล
try {
  localStorage.setItem('theme', next);
} catch {
  // ตั้งใจปล่อย — private mode บางเบราว์เซอร์ write ไม่ได้ ธีมยังทำงานได้ในเซสชันนี้
}
```

### Rule 6.2 — `??` ดีกว่า `||` เมื่อ `0` / `''` เป็นค่าที่ถูกต้อง

```ts
const limit = props.limit ?? 3;     // ✅ limit = 0 ยังเป็น 0
const limitWrong = props.limit || 3; // ❌ 0 กลายเป็น 3
```

### Rule 6.3 — error ฝั่ง server ไม่หลุดไปหา user

log ด้วย `console.error` ฝั่ง server แล้ว return status code ที่ UI map เป็นข้อความจาก dictionary (ดู [09](./09-forms-and-email.md))

---

## ส่วน 7: Anti-patterns

| Anti-pattern | ทำไมแย่ | แก้เป็น |
|---|---|---|
| `if (x) return true; return false;` | redundant | `return Boolean(x)` |
| `if (x === true)` | เกินจำเป็น | `if (x)` |
| `as any` ไม่มี comment | ซ่อน bug | ประกาศ type หรือ `unknown` + narrow |
| `(prev: any) =>` ใน setState | ทิ้ง type info | ปล่อยให้ infer |
| magic number ใน condition | อ่านไม่รู้ความหมาย | named const |
| `useEffect` เพื่อ sync state ที่คำนวณได้ | render ซ้ำ + bug | คำนวณตอน render ตรงๆ |
| `Date.now()` / `Math.random()` ใน render | hydration mismatch | คำนวณฝั่ง server หรือใน effect |

---

## Quick checklist ก่อน commit

- [ ] ไม่มี `if (...) return true; return false;`
- [ ] ไม่มี IIFE ที่เขียนเป็น ternary ได้
- [ ] handler ใช้ early return, nesting ไม่เกิน 2 ระดับ
- [ ] ชื่อ function ตรงกับ prefix table
- [ ] ไม่มี pattern ซ้ำ 3+ ครั้งที่ยังไม่ extract
- [ ] ไม่มี `catch {}` ว่างที่ไม่มี comment
- [ ] ใช้ `??` เมื่อ `0`/`''` เป็นค่าที่ถูกต้อง
- [ ] ไม่มีค่าที่สุ่ม/เวลาปัจจุบัน ถูกคำนวณตอน render
