import { Button } from "@/components/shadcn/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/shadcn/form";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/shadcn/toggle-group";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  FaPlayCircle,
  FaPauseCircle,
  FaPhoneAlt,
  FaMicrophone,
  FaShare,
  FaRegCopy,
} from "react-icons/fa";
import { MdCallEnd } from "react-icons/md";
import { z } from "zod";
import { v4 as uuidv4 } from "uuid";
import { Link, useSearchParams } from "react-router-dom";
import { useRecordingDashboard } from "../lib/useRecordingDashboard";
import moment from "moment";
import { cn } from "@/lib/utils";
import { ImPhoneHangUp } from "react-icons/im";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/shadcn/dialog";
import { Label } from "@/components/shadcn/label";
import { Input } from "@/components/shadcn/input";
import CustomTooltip from "@/components/template/CustomTooltip";
import { useToast } from "@/hooks/use-toast";
import { onCopyText } from "@/utils/util";

const formSchema = z.object({
  recordObj: z.string().min(2, {
    message: "Username must be at least 2 characters.",
  }),
  language: z.string(),
  agentId: z.string(),
});
let audioChunks = [] as any;
export function RecordingDashboard() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const wsRef = useRef<WebSocket | null>(null);
  const callingObjParam = searchParams.get("callingObj"); // Lấy giá trị của callingObj
  const callIdParam = searchParams.get("callId");
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isIncomingCall, setIsIncomingCall] = useState(false);
  const [inComingcallId, setInComingCallId] = useState<string>("");
  const [callingId, setCallingId] = useState("");
  const [recordingTime, setRecordingTime] = useState<number>(0);
  const [callLink, setCallLink] = useState("");

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      recordObj: "customer",
      language: "vi",
      agentId: "",
    },
  });

  const { moduleAudioProcessorUrl } = useRecordingDashboard();

  const startRecording = async (
    sampleRate: number,
    callId: string,
    channelId: string
  ) => {
    const wsUrl = `wss://quangbd.namitech.ai/connect?sample_rate=${sampleRate}&call_id=${callId}&channel_id=${channelId}`;
    connectWebSocket(wsUrl);
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const audioContext = new AudioContext({ sampleRate });
      const source = audioContext.createMediaStreamSource(stream);

      await audioContext.audioWorklet.addModule(moduleAudioProcessorUrl); // Load Audio Worklet
      const audioWorkletNode = new AudioWorkletNode(audioContext, "audio-processor");

      audioWorkletNode.port.onmessage = (event) => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
          wsRef.current.send(event.data);
        }
      };

      source.connect(audioWorkletNode);
      audioWorkletNode.connect(audioContext.destination);

      setIsRecording(true);
    } catch (error) {
      console.error("Microphone access error:", error);
    }
  };

  const stopRecording = () => {
    console.log("end call"); 
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    if (mediaStreamRef.current) {
      // mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }

    // Tạo Blob và URL cho audio
    const audioBlob = new Blob(audioChunks, { type: "audio/webm" });
    const audioUrl = URL.createObjectURL(audioBlob);

    // Hiển thị và phát audio
    // const audio = document.createElement("audio");
    // audio.src = audioUrl;
    // audio.controls = true;
    // document.getElementById("audio-container")!.appendChild(audio);

    // Xóa dữ liệu cũ
    audioChunks = [];

    setIsRecording(false);
  };

  const handleGenerateLink = (callId: string) => {
    const baseUrl = window.location.origin;
    const obj =
      form.getValues("recordObj") === "customer" ? "agent" : "customer";
    setCallLink(`${baseUrl}/recording?callingObj=${obj}&callId=${callId}`);
  };

  const handleJoinCall = () => {
    if (!isIncomingCall) return;
    if (callingObjParam && isIncomingCall) {
      startRecording(8000, inComingcallId, callingObjParam);
      setCallingId(inComingcallId);
      setIsIncomingCall(false);
    } else {
      stopRecording();
    }
  };

  function submitRecording(values: z.infer<typeof formSchema>) {
    if (!isRecording) {
      const callId = uuidv4();
      setCallingId(callId);
      startRecording(8000, callId, values.recordObj);
      handleGenerateLink(callId);
    } else {
      stopRecording();
    }
  }

  function connectWebSocket(wsUrl: string) {
    console.log("wsUrl: ", wsUrl);
    wsRef.current = new WebSocket(wsUrl);

    wsRef.current.onopen = () => {
      console.log("WebSocket connected to:", wsUrl);
    };

    wsRef.current.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    wsRef.current.onclose = (e) => {
      console.log("WebSocket closed: ", e);
      setRecordingTime(0);
      setIsRecording(false);
    };

    wsRef.current.onmessage = (event) => {
      console.log("onmessage = ", event.data);
    };
  }

  useEffect(() => {
    if (callingObjParam) {
      form.setValue("recordObj", callingObjParam);
    }
    if (callIdParam) {
      setInComingCallId(callIdParam);
      setIsIncomingCall(true);
    }
  }, []);

  useEffect(() => {
    if (isRecording) {
      const interval = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);

      return () => clearInterval(interval);
    } else {
      setRecordingTime(0);
    }
  }, [isRecording]);

  return (
    <div className="bg-white h-full border p-4 rounded-lg border-gray-200">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(submitRecording)}>
          <div className="flex justify-between items-center">
            <h1 className="text-xl font-medium text-dark-text-primary">
              {t("recording.pageTitle")}
            </h1>
            {!isIncomingCall && (
              <div className="flex items-center justify-center gap-4">
                <Button
                  type="submit"
                  className="bg-blue-primary w-[145px]"
                  variant={"default"}
                >
                  {isRecording ? (
                    <FaPauseCircle className=" text-white" />
                  ) : (
                    <FaPlayCircle className=" text-white" />
                  )}
                  <span className="text-xs font-semibold">
                    {isRecording
                      ? t("recording.stopRecording")
                      : t("recording.startRecording")}
                  </span>
                </Button>
              </div>
            )}
          </div>
          <div className="w-full grid grid-cols-12 gap-4 mt-4">
            <div className="col-span-5 space-y-4">
              <div className="w-full">
                <FormField
                  control={form.control}
                  name="recordObj"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between gap-2">
                      <FormLabel className="">
                        {t("recording.recordingObject")}
                      </FormLabel>
                      <FormControl className="mt-0">
                        <ToggleGroup
                          type="single"
                          value={field.value}
                          onValueChange={field.onChange}
                          disabled={!!isIncomingCall || isRecording} // Disable ToggleGroup if isIncomingCall has value
                        >
                          <ToggleGroupItem
                            value="customer"
                            aria-label="Toggle customer"
                          >
                            <span className="">{t("common.customer")}</span>
                          </ToggleGroupItem>
                          <ToggleGroupItem
                            value="agent"
                            aria-label="Toggle agent"
                          >
                            <span className="">{t("common.agent")}</span>
                          </ToggleGroupItem>
                        </ToggleGroup>
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
              <div className="w-full">
                <FormField
                  control={form.control}
                  name="language"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between gap-2">
                      <FormLabel className="">
                        {t("recording.recordingLang")}
                      </FormLabel>
                      <FormControl className="mt-0">
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                          disabled={!!isIncomingCall || isRecording} // Disable Select if isIncomingCall has value
                        >
                          <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Chọn ngôn ngữ" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              <SelectItem value="vi">Tiếng Việt</SelectItem>
                              <SelectItem value="en">English</SelectItem>
                              <SelectItem value="ja">日本語</SelectItem>
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
              {form.getValues("recordObj") === "customer" && (
                <div className="w-full">
                  <FormField
                    control={form.control}
                    name="agentId"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between gap-2">
                        <FormLabel className="">{t("common.agent")}</FormLabel>
                        <FormControl className="mt-0">
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}
                            disabled={!!isIncomingCall || isRecording} // Disable Select if isIncomingCall has value
                          >
                            <SelectTrigger className="w-[180px]">
                              <SelectValue placeholder="Chọn Agent" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
                                <SelectItem value="vi">Tiếng Việt</SelectItem>
                                <SelectItem value="en">English</SelectItem>
                                <SelectItem value="ja">日本語</SelectItem>
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              )}
            </div>
            <div className="col-span-7 border rounded-lg h-[400px]">
              <div className="flex-col center gap-8 h-full">
                <button
                  type="button"
                  className={cn(
                    "center call-effect",
                    isRecording
                      ? "is-recording bg-[rgba(20,101,255,0.8)]"
                      : "bg-gray-400",
                    !!isIncomingCall &&
                    !isRecording &&
                    "is-incoming bg-[rgba(39,174,96,0.8)]"
                  )}
                  onClick={handleJoinCall}
                >
                  {isRecording ? (
                    <FaPhoneAlt className="w-16 h-16 text-white z-10" />
                  ) : (
                    <ImPhoneHangUp className="w-20 h-20 text-white z-10 -translate-y-1" />
                  )}
                </button>
                {isRecording && (
                  <div className="flex flex-col items-center mt-2 space-y-3">
                    <span className="text-blue-primary text-base font-medium select-none">
                      {moment.utc(recordingTime * 1000).format("mm:ss")}
                    </span>
                    <div className="flex items-center justify-between gap-6">
                      <button
                        type="button"
                        className="center bg-blue-primary rounded-full w-10 h-10"
                      >
                        <FaMicrophone className="text-white w-4 h-4" />
                      </button>
                      <Dialog>
                        <DialogTrigger asChild>
                          <button
                            type="button"
                            className="center bg-blue-primary rounded-full w-10 h-10"
                          >
                            <FaShare className="text-white w-4 h-4" />
                          </button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[425px]">
                          <DialogHeader>
                            <DialogTitle>Chia sẻ cuộc gọi</DialogTitle>
                          </DialogHeader>
                          <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-12 items-center gap-2">
                              <Label
                                htmlFor="address"
                                className="text-left col-span-3 text-dark-text-primary"
                              >
                                Đường dẫn
                              </Label>
                              <Input
                                id="address"
                                value={callLink}
                                className="col-span-8"
                              />
                              <CustomTooltip title="Sao chép">
                                <Button
                                  variant={"outline"}
                                  size={"icon"}
                                  onClick={() => onCopyText(callLink, toast, t)}
                                >
                                  <FaRegCopy className="text-dark-text-primary" />
                                </Button>
                              </CustomTooltip>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>

                      <CustomTooltip title="Kết thúc cuộc gọi">
                        <button
                          type="button"
                          className="center bg-red-alert rounded-full w-10 h-10"
                          onClick={() => stopRecording()}
                        >
                          <MdCallEnd className="text-white w-5 h-5" />
                        </button>
                      </CustomTooltip>
                    </div>
                  </div>
                )}
                {/* <div id="audio-container"></div> */}
                {callingId && (
                  <Link
                    to={{
                      pathname: "/auth/genesis/callback",
                      search: `?callid=${callingId}`,
                    }}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="underline text-blue-primary">
                      {t("recording.gotoCallDetail")}
                    </span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </form>
      </Form>
    </div>
  );
}
