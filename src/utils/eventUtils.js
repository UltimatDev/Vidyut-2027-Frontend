export function formatStatusBadge(status) {
  switch (status) {
    case 'CLOSING_SOON':
      return { label: '[CLOSING SOON]', tone: 'amber' };
    case 'FULL':
      return { label: '[FULL]', tone: 'red' };
    default:
      return { label: '[OPEN]', tone: 'green' };
  }
}

export function findTimeClashes(targetEvent, allEvents, savedIds) {
  if (!savedIds.includes(targetEvent.id)) return [];
  return allEvents.filter(
    (other) =>
      other.id !== targetEvent.id &&
      savedIds.includes(other.id) &&
      other.day === targetEvent.day &&
      targetEvent.startMinutes < other.endMinutes &&
      other.startMinutes < targetEvent.endMinutes
  );
}

export async function shareEvent(event) {
  const url = `${window.location.origin}/${
    event.type === 'workshop' ? 'workshops' : 'competitions'
  }?event=${encodeURIComponent(event.slug)}`;

  if (navigator.share) {
    try {
      await navigator.share({
        title: `${event.title} — Vidyut '27`,
        text: event.tagline,
        url,
      });
      return 'shared';
    } catch {
      return 'cancelled';
    }
  }

  try {
    await navigator.clipboard.writeText(url);
    return 'copied';
  } catch {
    return 'failed';
  }
}

function toIcsTimestamp(isoDate, totalMinutes) {
  const cleanDate = isoDate.replace(/-/g, '');
  const hours = String(Math.floor(totalMinutes / 60) % 24).padStart(2, '0');
  const mins = String(totalMinutes % 60).padStart(2, '0');
  return `${cleanDate}T${hours}${mins}00`;
}

export function downloadEventIcs(event) {
  const dtStart = toIcsTimestamp(event.isoDate, event.startMinutes);
  const dtEnd = toIcsTimestamp(
    event.isoDate,
    Math.max(event.endMinutes, event.startMinutes + 60)
  );

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Vidyut 27//Amritapuri//EN',
    'BEGIN:VEVENT',
    `UID:${event.id}@vidyut.amrita.edu`,
    `DTSTAMP:${dtStart}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${event.title} (Vidyut '27)`,
    `LOCATION:${event.venue}, Amrita Vishwa Vidyapeetham, Amritapuri`,
    `DESCRIPTION:${event.tagline} | ${event.teamSize} | ${event.prizeOrCert}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${event.slug}-vidyut27.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);
}