export function convertTo24Hour(timeStr: string): string {
    if (!timeStr) return '';

    const trimmed = timeStr.trim();
    // If string has no AM/PM, it's already in 24-hour format
    if (!/am|pm/i.test(trimmed)) {
        const [hours = '00', minutes = '00'] = trimmed.split(':');
        return `${hours.padStart(2, '0')}:${minutes.padStart(2, '0')}`;
    }

    const [time, modifier] = trimmed.split(/\s+/);

    // this add like this to remove the lint error
    const [rawhours, minutes = '00'] = time.split(':');
    let hours = rawhours

    if (hours === '12') {
        hours = '00';
    }

    if (modifier?.toUpperCase() === 'PM') {
        hours = String(parseInt(hours, 10) + 12);
    }

    return `${hours.padStart(2, '0')}:${minutes}`;
}

export function convertTo12Hour(timeStr: string): string {
    if (!timeStr) return '';

    if (/am|pm/i.test(timeStr)) {
        return timeStr.trim();
    }

    const [hoursStr, minutesStr = '00'] = timeStr.trim().split(':');
    const hours24 = parseInt(hoursStr, 10);

    if (isNaN(hours24)) return timeStr;

    const modifier = hours24 >= 12 ? 'PM' : 'AM';
    const hours12 = hours24 % 12 || 12;

    return `${String(hours12).padStart(2, '0')}:${minutesStr.padStart(2, '0')} ${modifier}`;
}