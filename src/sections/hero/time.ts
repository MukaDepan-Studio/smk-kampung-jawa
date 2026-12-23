/** Clock maths shared by the hero clock widget and the spider's abdomen. */

export interface HandAngles {
  hour: number;
  minute: number;
  second: number;
}

export function handAngles(date: Date): HandAngles {
  const second = date.getSeconds();
  const minute = date.getMinutes();
  const hour = date.getHours() % 12;

  return {
    hour: hour * 30 + minute * 0.5,
    minute: minute * 6 + second * 0.1,
    second: second * 6,
  };
}

const TIME_FORMAT = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
  timeZone: 'Asia/Kuala_Lumpur',
});

/** HH:MM:SS in Malaysian time. */
export function formatClock(date: Date): string {
  return TIME_FORMAT.format(date);
}
