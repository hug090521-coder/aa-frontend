import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

import duration from 'dayjs/plugin/duration';
import relativeTime from 'dayjs/plugin/relativeTime';
import dayjs from "dayjs";
import 'dayjs/locale/vi';
import 'dayjs/locale/ja';
import { formatMilliSeconds } from "@/utils/formatTime";

dayjs.extend(duration);
dayjs.extend(relativeTime);

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// export function formatDate(
//   date: Date | string | number,
//   opts: Intl.DateTimeFormatOptions = {}
// ) {
//   return new Intl.DateTimeFormat("en-US", {
//     month: opts.month ?? "long",
//     day: opts.day ?? "numeric",
//     year: opts.year ?? "numeric",
//     ...opts,
//   }).format(new Date(date))
// }

export function toSentenceCase(str: string) {
  return str
    .replace(/_/g, " ")
    .replace(/([A-Z])/g, " $1")
    .toLowerCase()
    .replace(/^\w/, (c) => c.toUpperCase())
    .replace(/\s+/g, " ")
    .trim()
}

// Format snake_case keys to camelCase Obj
export function snakeToCamelForObj(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map(snakeToCamelForObj); // xử lý mảng đệ quy
  } else if (obj !== null && typeof obj === 'object') {
    return Object.fromEntries(
      Object.entries(obj).map(([key, value]) => {
        const camelKey = key.replace(/_([a-z])/g, (_, char) => char.toUpperCase());
        return [camelKey, snakeToCamelForObj(value)]; // đệ quy cho giá trị
      })
    );
  } else {
    return obj; // giá trị nguyên thủy (string, number, boolean, null)
  }
}

export function snakeToCamel(str: string): string {
  return str.replace(/_([a-z])/g, (_, char) => char.toUpperCase());
}

/**
 * @see https://github.com/radix-ui/primitives/blob/main/packages/core/primitive/src/primitive.tsx
 */
export function composeEventHandlers<E>(
  originalEventHandler?: (event: E) => void,
  ourEventHandler?: (event: E) => void,
  { checkForDefaultPrevented = true } = {}
) {
  return function handleEvent(event: E) {
    originalEventHandler?.(event)

    if (
      checkForDefaultPrevented === false ||
      !(event as unknown as Event).defaultPrevented
    ) {
      return ourEventHandler?.(event)
    }
  }
}

export const formatDatetimeNow = (dateTime: number) => {
  return dayjs(dateTime).fromNow();
};

export const validateTokenByExp = (expDate?: number) => {
  if (Number.isNaN(expDate) || !expDate) return false;
  if (new Date().getTime() > (expDate * 1000)) {
    return false;
  } else {
    return true;
  }
};

export const secondsToMmSs = (totalSeconds: number) => {
  if (!totalSeconds) {
    return "00:00";
  }
  // Tạo một đối tượng Day.js từ 0 giờ và thêm số giây
  const durationTime = dayjs.duration(totalSeconds, 'seconds');
  // Định dạng thành mm:ss
  return `${Math.floor(durationTime.asMinutes()).toString().padStart(2, '0')}:${Math.floor(totalSeconds % 60).toString().padStart(2, '0')}`;
}

export const secondsToHhMmSs = (totalSeconds: number) => {
  if (!totalSeconds) {
    return "00:00:00";
  }
  return dayjs.duration(totalSeconds, 'seconds').format('HH:mm:ss');
}

export const formatPhoneNumber = (phone: string) => {
  if (!phone) {
    return "";
  }

  // Loại bỏ các ký tự không phải số
  const cleanedPhone = phone.replace(/\D/g, "");
  if (cleanedPhone.length === 0) {
    return "";
  }

  let phoneFormatted = "";
  for (let i = 0; i < cleanedPhone.length; i++) {
    if (i < 3 || i >= cleanedPhone.length - 3) {
      phoneFormatted += cleanedPhone[i];
    } else {
      phoneFormatted += "x";
    }
  }
  return phoneFormatted;
}

export const formatTotalCall = (total: number = 0) => {
  if (!total) return "0";
  if (total < 1000) return total.toString();

  const units = ['k', 'M', 'B', 'T'];
  let unitIndex = -1;
  let scaledNum = total;

  while (scaledNum >= 1000 && unitIndex < units.length - 1) {
    scaledNum /= 1000;
    unitIndex++;
  }

  return scaledNum.toFixed(1).replace(/\.0$/, '') + units[unitIndex];
}

export const formatDatetimeAndHour = (dateTime?: Date, format='yyyy/MM/dd HH:mm') => {
  if (!dateTime) return "";
  return formatMilliSeconds(dateTime, format);
}

export const formatDateRelative = (datetime: string | Date) => {
  const input = dayjs(datetime)
  const now = dayjs()

  const diffInDays = input.startOf('day').diff(now.startOf('day'), 'day')

  // Nếu là hôm nay, hôm qua, ngày mai 
  if (Math.abs(diffInDays) <= 1) {
    const rtf = new Intl.RelativeTimeFormat(dayjs.locale(), { numeric: 'auto' })
    return rtf.format(diffInDays, 'day') // "yesterday", "today", "tomorrow"
  }


  if (dayjs.locale() === 'ja') {
    return input.format('YYYY年MM月DD日')
  }
  return input.format('YYYY/MM/DD')
}

export const formatDate = (datetime: string | Date) => {
  const input = dayjs(datetime)

  if (dayjs.locale() === 'ja') {
    return input.format('YYYY年MM月DD日')
  }
  return input.format('YYYY/MM/DD')
}

export const formatTimeHHmm = (datetime: string | Date) => {
  return dayjs(datetime).format('HH:mm');
}

export const setDayjsLocale = (locale: string) => {
  dayjs.locale(locale);
};