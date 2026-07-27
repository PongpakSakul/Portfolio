interface SkipToContentProps {
  label: string;
}

/** ลิงก์ตัวแรกของหน้า — ซ่อนไว้จนกด Tab ให้คนใช้คีย์บอร์ดข้าม nav ไปเนื้อหาได้ */
export function SkipToContent({ label }: SkipToContentProps) {
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-accent-foreground"
    >
      {label}
    </a>
  );
}
