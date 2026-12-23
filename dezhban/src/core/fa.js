/** عدد با رقم فارسی */
export const fa = (n) => String(n).replace('.', '٫').replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
