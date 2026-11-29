export type DateWindowValidation = { valid: true; days: number } | { valid: false; message: string };
export function validateDateWindow(start: string, end: string, today: string, maximumDays = 31): DateWindowValidation {
 const validDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value+"T00:00:00Z");
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0,10) === value;
 };
 if (!validDate(start) || !validDate(end)) return {valid:false,message:"Enter valid calendar dates."};
 if (start < today) return {valid:false,message:"Start date cannot be in the past."};
 if (end < start) return {valid:false,message:"End date must not precede start date."};
 const days = Math.floor((Date.parse(end+"T00:00:00Z")-Date.parse(start+"T00:00:00Z"))/86_400_000)+1;
 if (days > maximumDays) return {valid:false,message:"Choose a window of "+maximumDays+" days or fewer."};
 return {valid:true,days};
}
