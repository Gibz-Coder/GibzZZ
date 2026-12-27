import { Button } from '../ui/Button';
type Props = { total: number; page: number; pages: number; setPage: (page: number) => void };
export function Pagination({ total, page, pages, setPage }: Props) {
    return (
        <footer className="flex items-center gap-2 p-3 text-xs">
            <span className="mr-auto">
                {total} {total === 1 ? 'result' : 'results'} · Page {page} of {pages}
            </span>
            <Button variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                Previous
            </Button>
            <Button variant="secondary" disabled={page >= pages} onClick={() => setPage(page + 1)}>
                Next
            </Button>
        </footer>
    );
}
