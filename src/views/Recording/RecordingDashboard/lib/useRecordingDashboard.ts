import { useEffect, useMemo, useState } from "react"


export const useRecordingDashboard = () => {

    const [mediaStream, setMediaStream] = useState<MediaStream | null>()
    
    const moduleAudioProcessorUrl = useMemo(() => {
        const audioWorkletCode = `
            class AudioProcessor extends AudioWorkletProcessor {
                constructor(options) {
                    super();
                    this.buffer = []; // Buffer lưu trữ tạm thời
                    const sampleRate = options.processorOptions.sampleRate;
                    this.chunkSize = sampleRate / 10; // Số mẫu cho 0.1s
                }

                process(inputs, outputs) {
                    const input = inputs[0];
                    if (input) {
                    const channelData = input[0];

                    // Thêm dữ liệu vào buffer
                    this.buffer.push(...channelData);

                    // Khi buffer đủ dữ liệu cho 0.1s thì mới gửi
                    if (this.buffer.length >= this.chunkSize) {
                        const chunk = this.buffer.slice(0, this.chunkSize);
                        this.buffer = this.buffer.slice(this.chunkSize);

                        // Chuyển đổi Float32Array [-1, 1] sang Int16Array
                        const int16Array = new Int16Array(chunk.length);
                        for (let i = 0; i < chunk.length; i++) {
                        int16Array[i] = Math.max(-1, Math.min(1, chunk[i])) * 32767;
                        }

                        // Gửi chunk 0.1s ra ngoài qua port
                        this.port.postMessage(int16Array);
                    }
                    }
                    return true;
                }
            }
            
            registerProcessor("audio-processor", AudioProcessor);
        `;
        const blob = new Blob([audioWorkletCode], { type: "application/javascript" });
        const moduleUrl = URL.createObjectURL(blob);
        return moduleUrl;
    }, [])

    useEffect(() => {
        navigator.mediaDevices
            .getUserMedia({
                audio: {
                    sampleRate: 16000
                }
            })
            .then(stream => setMediaStream(stream))
    }, [])


    return {
        mediaStream,
        moduleAudioProcessorUrl,
    }
}