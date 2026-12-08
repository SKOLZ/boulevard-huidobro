import cn from "classnames";
import { Toaster as HotToaster, ToastBar } from "react-hot-toast";
import styles from "./styles.module.css";

export function Toaster() {
  return (
    <HotToaster
      position="bottom-right"
      toastOptions={{
        duration: 5000,
        success: {
          className: styles.success,
          iconTheme: {
            primary: "var(--status-success)",
            secondary: "var(--neutral-0)",
          },
        },
        error: {
          className: styles.error,
          iconTheme: {
            primary: "var(--status-error)",
            secondary: "var(--neutral-0)",
          },
        },
      }}
    >
      {(t) => (
        <ToastBar
          toast={{
            ...t,
            className: cn(
              styles.toast,
              t.className,
              t.visible ? styles.enter : styles.exit,
            ),
          }}
          // Drops the library's inline animation so the classes above apply.
          style={{ animation: undefined }}
        />
      )}
    </HotToaster>
  );
}
