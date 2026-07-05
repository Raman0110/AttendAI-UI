import dayjs from "dayjs";

export const formatDate = (date: string | Date, format = "MMM D, YYYY"): string =>
  dayjs(date).format(format);

export const formatDateTime = (date: string | Date): string =>
  dayjs(date).format("MMM D, YYYY h:mm A");

export const formatTime = (date: string | Date): string =>
  dayjs(date).format("h:mm A");
