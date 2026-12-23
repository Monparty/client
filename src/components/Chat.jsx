import { useEffect, useState } from "react";
import { socket } from "../services/socket";

function convertUsingDate(timeStr) {
    // ใส่วันที่สมมติเข้าไปเพื่อให้ Date Object ทำงานได้
    const date = new Date(`1970-01-01 ${timeStr}`);

    // ใช้ locale 'en-GB' เพื่อบังคับให้แสดงผลเป็น 24 ชั่วโมง (HH:mm:ss)
    return date.toLocaleTimeString("en-GB");
}

export default function Chat() {
    const [username, setUsername] = useState("");
    const [authUsername, setAuthUsername] = useState("");
    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState([]);

    useEffect(() => {
        if (!username) return;
        socket.auth = {
            username: username,
        };

        socket.on("receive-message", (data) => {
            setMessages((prev) => [...prev, data]);
        });
        socket.connect();
        return () => {
            socket.off("receive-message");
            socket.disconnect();
        };
    }, [username]);

    const sendMessage = () => {
        if (!message.trim()) return;
        socket.emit("send-message", message);
        setMessage("");
    };

    return (
        <div style={{ height: "100dvh", overflowY: "auto", padding: "1rem 2rem", position: "relative" }}>
            <h2>แชทของ {authUsername}</h2>
            {!authUsername ? (
                <fieldset role="group">
                    <input
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") setAuthUsername(username);
                        }}
                        placeholder="ระบุชื่อ..."
                    />
                    <button onClick={() => setAuthUsername(username)}>
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            class="lucide lucide-pen-line preview-icon"
                        >
                            <path d="M13 21h8" />
                            <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
                        </svg>
                    </button>
                </fieldset>
            ) : null}

            <div style={{ height: "calc(100dvh - 10rem)", overflowY: "auto" }}>
                {messages.map((msg, index) => (
                    <div key={index}>
                        <h6>
                            {msg.username}: {convertUsingDate(msg.time)}
                        </h6>
                        <div>{msg.text}</div>
                        <hr />
                    </div>
                ))}
            </div>

            {authUsername ? (
                <div>
                    <fieldset role="group">
                        <input
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") sendMessage();
                            }}
                            placeholder="พิมพ์ข้อความ..."
                            style={{}}
                        />
                        <button onClick={sendMessage} disabled={!message}>
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="2"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                class="lucide lucide-arrow-up preview-icon"
                            >
                                <path d="m5 12 7-7 7 7" />
                                <path d="M12 19V5" />
                            </svg>
                        </button>
                    </fieldset>
                </div>
            ) : null}
        </div>
    );
}
