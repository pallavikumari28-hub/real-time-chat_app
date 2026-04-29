import { useEffect, useState, useRef } from "react";
import { socket } from "./socket";
import "./Chat.css";

const Chat = () => {
  const [room, setRoom] = useState("");
  const [username, setUsername] = useState("");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [joined, setJoined] = useState(false);

  const bottomRef = useRef(null);

  useEffect(() => {
    socket.on("receive_message", (data) => {
      setMessages((prev) => [...prev, data]);
    });

    return () => socket.off("receive_message");
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const joinRoom = () => {
    if (room && username) {
      socket.emit("join_room", room);
      setJoined(true);
    }
  };

  const sendMessage = () => {
    if (!message) return;

    const msgData = {
      room,
      author: username,
      message,
      time: new Date().toLocaleTimeString(),
    };

    socket.emit("send_message", msgData);
    setMessages((prev) => [...prev, msgData]);
    setMessage("");
  };

  return (
    <div className="app">
      {!joined ? (
        <div className="join">
          <h2>Realtime Chat</h2>
          <input placeholder="Name" onChange={(e) => setUsername(e.target.value)} />
          <input placeholder="Room" onChange={(e) => setRoom(e.target.value)} />
          <button onClick={joinRoom}>Join</button>
        </div>
      ) : (
        <div className="chat">
          <div className="header">
            <h3>Room: {room}</h3>
            <span>Logged in as {username}</span>
          </div>

          <div className="messages">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={
                  msg.author === username ? "msg own" : "msg"
                }
              >
                <div className="bubble">
                  <p className="author">{msg.author}</p>
                  <p>{msg.message}</p>
                  <span>{msg.time}</span>
                </div>
              </div>
            ))}
            <div ref={bottomRef}></div>
          </div>

          <div className="input">
            <input
              value={message}
              placeholder="Type a message..."
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            />
            <button onClick={sendMessage}>Send</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chat;