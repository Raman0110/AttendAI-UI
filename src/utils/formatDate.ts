import dayjs from "dayjs";

export const formatDateTime = (date: string | Date): string =>
  dayjs(date).format("MMM D, YYYY h:mm A");
