import hotToast from "react-hot-toast";
import InfoIcon from "#/assets/icons/info.svg?react";
import WarningIcon from "#/assets/icons/warning.svg?react";
import styles from "./styles.module.css";

// react-hot-toast only has success and error types, so warning and info are styled blank toasts.
export const toast = {
  success: (message: string) => hotToast.success(message),
  error: (message: string) => hotToast.error(message),
  warning: (message: string) =>
    hotToast(message, {
      className: styles.warning,
      icon: <WarningIcon className={styles.icon} aria-hidden="true" />,
    }),
  info: (message: string) =>
    hotToast(message, {
      className: styles.info,
      icon: <InfoIcon className={styles.icon} aria-hidden="true" />,
    }),
};
