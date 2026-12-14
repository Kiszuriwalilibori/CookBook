import { fetchSummary } from "@/utils/fetchSummary";
import ShowSnackbar from "@/components/ShowSnackBar";

import SearchFilters from "./SearchFilters";

export default async function SearchPage() {
    const { summary, error } = await fetchSummary();

    return (
        <>
            <ShowSnackbar error={error} />
            {summary && <SearchFilters options={summary} />}
        </>
    );
}
