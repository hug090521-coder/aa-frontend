import { useEffect, useRef, type FC } from "react";
import ReactQuill from "react-quill";
import 'react-quill/dist/quill.snow.css';
import './react-quill.css';
import { cn } from "@/lib/utils";

type Props = {
    value: string,
    readOnly: boolean,
    onChange: (val: string) => void
}

export const ReactQuillCustom: FC<Props> = ({ value, onChange, readOnly = false }) => {

    const quillRef = useRef<HTMLDivElement | null>(null);

    const modules = {
        toolbar: [
            ['bold', 'italic', 'underline'],
            [{ 'list': 'ordered' }, { 'list': 'bullet' }],
            [{ 'size': ['small', false, 'large', 'huge'] }],
        ]
    };

    useEffect(() => {
        const updateHeight = () => {
            if (quillRef.current) {
                const container = quillRef.current.querySelector('.ql-container') as HTMLElement;
                const toolbar = quillRef.current.querySelector('.ql-toolbar') as HTMLElement;
                const wrapperHeight = quillRef.current.parentElement?.offsetHeight || 0;

                if (container && toolbar) {
                    const toolbarHeight = toolbar.offsetHeight;
                    container.style.height = `${wrapperHeight - (readOnly ? 0 : (toolbarHeight + 40)) - 10}px`;
                    container.style.overflowY = 'auto';
                }
            }
        };
        updateHeight();
        window.addEventListener('resize', updateHeight);
        return () => window.removeEventListener('resize', updateHeight);
    }, [readOnly]);


    return (
        <div ref={quillRef}>
            <ReactQuill
                theme="snow"
                modules={modules}
                readOnly={readOnly}
                value={value}
                onChange={(val) => onChange(val)}
                className={cn(readOnly && "hide-toolbar")}
            />
        </div>
    )
}