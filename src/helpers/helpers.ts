export const createSelectOptions = <T extends { id: string; name: string }>(
    arr?: T[],
) => (arr || []).map((item) => ({ value: item.id, label: item.name }));