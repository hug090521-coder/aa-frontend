
export const useConfig = () => {

    const commpareKeyword = (word1: string, word2: string) => {
        if (!word1 || !word2) {
            return false;
        }
        word1 = word1.trim().toLowerCase();
        word2 = word2.trim().toLowerCase();
        return word1 === word2;
    }

    return {
        commpareKeyword,
    }
}