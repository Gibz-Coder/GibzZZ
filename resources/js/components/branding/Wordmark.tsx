import { usePlatform } from '../../hooks/usePlatform';
export function Wordmark({ name }: { name?: string }) {
    const { brand } = usePlatform();
    const text = name ?? brand.name;
    const split = text.search(/[- ]/);
    return (
        <span className="wordmark font-extrabold tracking-tight break-words">
            {split < 0 ? (
                <span className="brand-ink">{text}</span>
            ) : (
                <>
                    {text.slice(0, split)}
                    <span className="brand-ink">{text.slice(split)}</span>
                </>
            )}
        </span>
    );
}
