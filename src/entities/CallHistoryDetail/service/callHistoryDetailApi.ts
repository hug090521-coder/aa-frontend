import AxiosBase from "@/services/axios/AxiosBase";

export const fetchCallDetailAccessible = async (callId: string) => {
    try {
        const response = await AxiosBase.get(`/api/call-history/detail-accessible/${callId}`);

        return response.data;
    } catch (err: any) {
        if (err.response) {
            // Server trả về lỗi có mã trạng thái
            console.error(
                `Error ${err.response.status}: ${err.response.data?.message || 'Unknown error'}`
            );
        } else if (err.request) {
            // Không nhận được phản hồi
            console.error("No response from server:", err.request);
        } else {
            // Lỗi khác (ví dụ: cấu hình axios)
            console.error("Error setting up request:", err.message);
        }
        throw err; // ném lỗi để xử lý phía trên (nếu cần)
    }
};