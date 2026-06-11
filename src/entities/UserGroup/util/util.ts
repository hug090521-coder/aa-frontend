
export const getFullname = (
    firstname: string | null,
    lastname: string | null,
    email: string
): (string | "") => {
    if (firstname && lastname) {
        return `${firstname} ${lastname}`;
    }
    if (email) {
        return email;
    }
    return "";
}