import { Modal as AntModal } from "antd";
import type { ReactNode } from "react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  width?: number;
  footer?: ReactNode;
}

const Modal = ({ open, onClose, title, children, width = 600, footer = null }: ModalProps) => (
  <AntModal
    open={open}
    onCancel={onClose}
    title={<span className="text-lg font-semibold">{title}</span>}
    width={width}
    footer={footer}
    destroyOnHidden
    centered
  >
    {children}
  </AntModal>
);

export default Modal;
