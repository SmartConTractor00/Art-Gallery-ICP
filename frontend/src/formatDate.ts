const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "long",
  timeZone: "UTC",
});

/** Turns "2027-01-20" into "20 January 2027". */
export function formatDate(date: string) {
  return dateFormat.format(new Date(date));
}
