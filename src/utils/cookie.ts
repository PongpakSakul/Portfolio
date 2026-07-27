/** เขียน cookie ฝั่ง client — แยกออกมาเป็น util เพื่อไม่ให้ component แก้ค่าภายนอกโดยตรง */
export const setCookie = (name: string, value: string, maxAgeSeconds: number): void => {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSeconds}; samesite=lax`;
};
