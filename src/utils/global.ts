import Swal, { type SweetAlertIcon } from "sweetalert2";

export const swalToast = ({
    iconType,
    message,
  }: {
    iconType: SweetAlertIcon;
    message: string;
  }): void => {
    Swal.fire({
      toast: true,
      position: "top-end",
      icon: iconType,
      title: message,
      showConfirmButton: false,
      timer: 2200,
      timerProgressBar: true,
    });
  };