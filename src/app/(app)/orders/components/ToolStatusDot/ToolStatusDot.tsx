import { calculateReturnStatus } from "@/helpers";
import styles from "./ToolStatusDot.module.css";

interface ToolStatusDotProps {
  endDate: string | null;
  orderStatus: string;

  className?: string;
}

export default function ToolStatusDot({
  endDate,
  orderStatus,
  className = "",
}: ToolStatusDotProps) {
  const toolStatus = calculateReturnStatus(endDate || "", orderStatus);

  let toolDotClass = styles.pending;

  if (orderStatus === "cancelled") {
    toolDotClass = styles.cancelled;
  } else if (orderStatus === "completed") {
    toolDotClass = styles.completed;
  } else if (toolStatus.type === "overdue") {
    toolDotClass = styles.overdue;
  } else if (toolStatus.text === "Сегодня возврат") {
    toolDotClass = styles.today;
  }

  return (
    <span className={`${styles.dot} ${toolDotClass} ${className}`}>•</span>
  );
}
