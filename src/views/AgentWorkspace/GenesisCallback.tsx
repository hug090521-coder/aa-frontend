import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useUpdateWorkingIdIntoCallService } from "@/entities/Call/service/callService";
import { useSessionUser } from "@/store/authStore";
import { useSeatStore } from "@/store/seatStore";

// const CALL_URL = `${import.meta.env.VITE_CALL_API_URL}`;

// async function postCall(callId: string) {
//   const res = await POST(CALL_URL, "calls/test", { callId: callId });
//   if (res?.success === true) {
//     console.log("Call ID:", res?.responseObject[0]);
//     return res?.responseObject[0];
//   }
//   return null;
// }

export default function GenesisCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const { email } = useSessionUser((state) => state.user);
  const { setCurrentWorkingId, setCurrentCallId } = useSeatStore();

  const {
    mutateAsync: mutateAsyncUpdateWorkingId,
  } = useUpdateWorkingIdIntoCallService();

  useEffect(() => {
    // const checkCallId = async (callId: string): Promise<boolean> => {
    //   try {
    //     const res = await GET(CALL_URL, "calls/");
    //     if (res?.success === true) {
    //       return res?.responseObject.includes(callId);
    //     }
    //     return false;
    //   } catch (error) {
    //     console.error("Error checking call ID:", error);
    //     return false;
    //   }
    // };
    const handleCallback = async () => {
      const agent = searchParams.get("agent");
      const callId = searchParams.get("callid");
      // const callId = 'AudioCodesTest';

      console.log("agent", agent);
      console.log("callId", searchParams.get("callid"));

      // TODO: Lấy ra workingID của user đang đăng nhập hiện tại rồi lưu cho callId này
      // if (callId && email) {
      //   mutateAsyncUpdateWorkingId({ callId, email: email })
      //     .then((data) => {
      //       setCurrentWorkingId(data?.updateWorkingIdIntoCall?.workingId || "");
      //     })
      // }

      if (callId) {
        setCurrentCallId(callId);
        navigate("/cm-working", { state: { callId } });
        // const exist = await checkCallId(callId);
        // if (exist) {
        //   console.log("Call ID exists");
        //   navigate("/cm-working", { state: { callId } });
        // } else {
        //   console.log("Call ID does not exist");
        //   postCall(callId);
        //   navigate("/cm-working", { state: { callId } });
        // }
      }
    };

    handleCallback();
  }, [searchParams, navigate]);

  return <div>GO TO CM Working ...</div>;
}
