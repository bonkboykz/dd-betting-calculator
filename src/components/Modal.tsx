import { Show, JSX } from "solid-js";
import styles from "./Modal.module.css";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: JSX.Element;
}

export default function Modal(props: ModalProps) {
  return (
    <Show when={props.isOpen}>
      <div class={styles.overlay} onClick={props.onClose}>
        <div class={styles.modal} onClick={(e) => e.stopPropagation()}>
          <div class={styles.header}>
            <h2 class={styles.title}>{props.title}</h2>
            <button class={styles.closeBtn} onClick={props.onClose}>
              ✕
            </button>
          </div>
          <div class={styles.content}>{props.children}</div>
        </div>
      </div>
    </Show>
  );
}