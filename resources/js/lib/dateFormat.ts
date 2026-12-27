export function formatHireDate(input: HTMLInputElement, deleting: boolean) {
    const raw = input.value;
    const cursor = input.selectionStart ?? raw.length;
    const before = raw.slice(0, cursor).replace(/\D/g, '').length;
    const digits = raw.replace(/\D/g, '').slice(0, 8);
    const parts = [digits.slice(0, 4), digits.slice(4, 6), digits.slice(6)];
    let value = parts.filter(Boolean).join('-');
    if (!deleting && (digits.length === 4 || digits.length === 6)) value += '-';
    input.value = value;
    const caret = cursor === raw.length ? value.length : before + Number(before > 4) + Number(before > 6);
    input.setSelectionRange(caret, caret);
}
