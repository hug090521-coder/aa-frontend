
export const getQueryValue = (queryParams: URLSearchParams, key: string, defaultValue: string = "") =>
    (queryParams.get(key) ?? defaultValue).trim();

export const getQueryNumber = (queryParams: URLSearchParams, key: string, defaultValue: number) =>
    parseInt(getQueryValue(queryParams, key, String(defaultValue)), 10);

export const getQueryArray = (queryParams: URLSearchParams, key: string) =>
    queryParams.getAll(key).flatMap((val) => val.split(","));

export const getQueryDateFrom = (queryParams: URLSearchParams) => {
    const value = queryParams.get("from");
    if (value) {
        return Number(value)
    }
    return null;
};
export const getQueryDateTo = (queryParams: URLSearchParams) => {
    const value = queryParams.get("to");
    if (value) {
        const toDate = new Date(Number(value));
        toDate.setHours(23, 59, 59, 999);
        return toDate.getTime();
    }
    return null;
};
export const getQueryDateTimeTo = (queryParams: URLSearchParams) => {
    const value = queryParams.get("to");
    if (value) {
        return Number(value)
    }
    return null;
};

export const formattedOrderBy = (data?: any[]) => {
    if (!data || data.length === 0) return null;

    // Parse data type from JSON to object
    const parsedData = typeof data[0] === "string" ? JSON.parse(data[0]) : data;
    return parsedData.reduce(
        (acc: any, { id, desc }: { id: string; desc: boolean }) => {
            acc[id] = desc ? "DESC" : "ASC";
            return acc;
        },
        {}
    );
};

export const getQueryNumberArray = (queryParams: URLSearchParams, key: string) => {
    return getQueryArray(queryParams, key).map(Number);
}

export function getSortParams(
    searchParams: URLSearchParams,
    defaultField = "updatedAt",
    defaultDirection: "asc" | "desc" = "desc"
): { field: string; direction: "asc" | "desc" } {
    const field = searchParams.get("sortField") || defaultField;
    const directionRaw = searchParams.get("sortDirection")?.toLowerCase();
    const direction =
        directionRaw === "asc" || directionRaw === "desc"
            ? directionRaw
            : defaultDirection;
    return { field, direction };
}