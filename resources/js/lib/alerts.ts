import { router } from '@inertiajs/react';
import type { SweetAlertIcon } from 'sweetalert2';
import Swal from 'sweetalert2/dist/sweetalert2.js';

// SweetAlert sits beside the Inertia root so modal focus and screen reader isolation work.
function applyTheme(popup: HTMLElement) {
    const theme = document.querySelector<HTMLElement>('[data-palette]:has(> .app-shell)');
    const container = popup.parentElement;
    if (!theme || !container) return;
    container.classList.add(theme.classList.contains('dark') ? 'dark' : 'light');
    container.dataset.palette = theme.dataset.palette;
    for (const key of ['--accent', '--bright']) container.style.setProperty(key, theme.style.getPropertyValue(key));
}

export function notify(message: string, icon: SweetAlertIcon = 'success') {
    if (!message || (Swal.isVisible() && !Swal.getPopup()?.classList.contains('swal2-toast'))) return;
    void Swal.fire({
        toast: true,
        position: 'top-end',
        titleText: message,
        icon,
        willOpen: applyTheme,
        showConfirmButton: false,
        showCloseButton: true,
        timer: icon === 'success' ? 5500 : undefined,
        timerProgressBar: true,
        didOpen: (popup) => {
            popup.addEventListener('mouseenter', () => Swal.stopTimer());
            popup.addEventListener('mouseleave', () => Swal.resumeTimer());
            popup.addEventListener('focusin', () => Swal.stopTimer());
        },
    });
}

export async function confirmAction(options: { title: string; message: string; action: string; danger?: boolean }) {
    const result = await Swal.fire({
        icon: options.danger ? 'warning' : 'question',
        titleText: options.title,
        text: options.message,
        showCancelButton: true,
        focusCancel: true,
        reverseButtons: true,
        buttonsStyling: false,
        heightAuto: false,
        // A fast local response can arrive before a closing animation finishes.
        animation: false,
        customClass: { confirmButton: options.danger ? 'danger' : 'primary', cancelButton: 'secondary' },
        willOpen: (popup) => {
            applyTheme(popup);
            const button = Swal.getConfirmButton();
            if (button) button.textContent = options.action;
        },
    });
    return result.isConfirmed;
}

export function showErrors(errors: Record<string, string>) {
    notify(Object.values(errors)[0] || 'The change could not be saved.', 'error');
}

export function installAlerts() {
    let frame = 0;
    function status(value: unknown) {
        if (typeof value !== 'string' || !value) return;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => notify(value));
    }
    function dismiss() {
        cancelAnimationFrame(frame);
        Swal.close();
    }
    // Only the initial document and fresh successful visits carry new messages.
    const initial = router.on('navigate', ({ detail }) => {
        initial();
        status(detail.page.props.status);
    });
    router.on('success', ({ detail }) => status(detail.page.props.status));
    router.on('start', dismiss);
    window.addEventListener('popstate', dismiss);
}
