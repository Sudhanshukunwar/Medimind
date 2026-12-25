export function calendar(item) {
  const now = new Date(),
    date = new Date();
  const [h, m] = item.time.split(":").map(Number);
  date.setHours(h, m, 0, 0);
  if (date <= now) date.setDate(date.getDate() + 1);
  const format = (d) => d.toISOString().slice(0, 19).replace(/[-:]/g, "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//MediMind//Reminder//EN",
    "BEGIN:VEVENT",
    "UID:" + item.id + "@medimind.local",
    "DTSTAMP:" + format(now) + "Z",
    "DTSTART:" +
      format(new Date(date.getTime() - date.getTimezoneOffset() * 60000)),
    "DURATION:PT5M",
    "RRULE:FREQ=DAILY",
    "SUMMARY:Medication reminder",
    "BEGIN:VALARM",
    "TRIGGER:PT0M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Medication reminder",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ];
  return (
    "data:text/calendar;charset=utf-8," + encodeURIComponent(lines.join("\r\n"))
  );
}
