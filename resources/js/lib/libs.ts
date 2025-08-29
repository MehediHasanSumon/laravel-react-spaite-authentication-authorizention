import { Bounce, toast } from 'react-toastify';

const toastStyle = {
    width: 'auto',
};

export const toastSuccess = (message: string, autoClose: number = 5000) => {
    toast.success(message, {
        position: 'bottom-right',
        autoClose,
        hideProgressBar: true,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: 'dark',
        transition: Bounce,
        style: toastStyle,
    });
};

export const toastError = (message: string, autoClose: number = 5000) => {
    toast.error(message, {
        position: 'bottom-right',
        autoClose,
        hideProgressBar: true,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: 'dark',
        transition: Bounce,
        style: toastStyle,
    });
};
