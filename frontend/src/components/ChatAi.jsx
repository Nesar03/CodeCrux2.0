import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import axiosClient from "../utils/axiosClient";
import { Send } from 'lucide-react';

function ChatAi({problem}) {
    const [messages, setMessages] = useState([
        { role: 'model', parts:[{text: "Hi! Ask me for a hint, a code review or an explanation for this problem."}]}
    ]);
    const [sending, setSending] = useState(false);

    const { register, handleSubmit, reset,formState: {errors} } = useForm();
    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const onSubmit = async (data) => {
        
        const userMessage = { role: 'user', parts:[{text: data.message}] };
        // Include the message just typed (state is not updated yet inside this handler)
        const history = [...messages, userMessage];
        setMessages(history);
        reset();
        setSending(true);

        try {
            
            const response = await axiosClient.post("/ai/chat", {
                messages: history,
                title:problem.title,
                description:problem.description,
                testCases: problem.visibleTestCases,
                startCode:problem.startCode
            });

           
            setMessages(prev => [...prev, { 
                role: 'model', 
                parts:[{text: response.data.message}] 
            }]);
        } catch (error) {
            console.error("API Error:", error);
            setMessages(prev => [...prev, { 
                role: 'model', 
                parts:[{text: "Sorry, the AI assistant is unavailable right now. Please try again."}]
            }]);
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="flex flex-col h-[calc(100vh-11rem)] min-h-[420px] max-h-[760px] rounded-xl bg-base-200/40 border border-base-300 overflow-hidden">
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
                {messages.map((msg, index) => (
                    <div
                        key={index}
                        className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
                    >
                        <span className="text-[11px] font-medium text-base-content/40 mb-1 px-1">
                            {msg.role === "user" ? "You" : "AI Tutor"}
                        </span>
                        <div
                            className={`max-w-[85%] px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                                msg.role === "user"
                                    ? "bg-primary/15 border border-primary/30 text-base-content rounded-2xl rounded-br-sm"
                                    : "bg-base-100 border border-base-300 text-base-content/90 rounded-2xl rounded-bl-sm"
                            }`}
                        >
                            {msg.parts[0].text}
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>
            <form
                onSubmit={handleSubmit(onSubmit)}
                className="p-3 bg-base-100 border-t border-base-300 flex-none"
            >
                <div className="flex items-center gap-2">
                    <input
                        placeholder="Ask for a hint, explanation, or code review..."
                        className="input input-bordered flex-1 bg-base-200/70 border-base-300 focus:border-primary focus:outline-none rounded-xl text-sm"
                        {...register("message", { required: true, minLength: 2 })}
                    />
                    <button
                        type="submit"
                        className="btn btn-primary btn-square rounded-xl"
                        disabled={!!errors.message || sending}
                        aria-label="Send message"
                    >
                        {sending ? <span className="loading loading-spinner loading-xs"></span> : <Send size={18} />}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default ChatAi;