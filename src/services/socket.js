import { io } from "socket.io-client";

export const socket = io("https://server-delta-two-t0m42k73ye.vercel.app", {
    autoConnect: false,
});
