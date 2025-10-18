import React, { useEffect } from "react";
import { assets } from "../assets/assets";
import chat from "../assets/chat.png";
import ReactMarkdown from "react-markdown";
import moment from "moment";
import Prism from "prismjs";

function Message({ message }) {
  useEffect(() => {
    Prism.highlightAll();
  }, [message.content]);

  const isUser = message.role?.toLowerCase() === "user";

  return (
    <div
      className={`flex my-4 gap-2 ${isUser ? "justify-end" : "justify-start"}`}
    >
      {/* AI avatar (left side) */}
      {!isUser && (
        <img src={chat} alt="AI" className="w-8 h-8 rounded-full self-start" />
      )}

      {/* Message Bubble */}
      <div
        className={`flex flex-col gap-2 p-3 px-4 max-w-[70%] rounded-lg shadow-sm ${
          isUser
            ? " bg-[#57317C] text-white rounded-br-none"
            : "bg-gray-200 dark:bg-[#57317C]/40 dark:text-white rounded-bl-none"
        }`}
      >
        {message.isImage ? (
          <img
            src={message.content}
            alt={isUser ? "User Upload" : "AI Generated"}
            className="w-full max-w-md rounded-md"
          />
        ) : (
          <div className="text-sm whitespace-pre-line">
            {isUser ? (
              <p>{message.content}</p>
            ) : (
              <ReactMarkdown>{message.content}</ReactMarkdown>
            )}
          </div>
        )}
        <span className="text-xs opacity-70 self-end">
          {moment(message.timestamp).fromNow()}
        </span>
      </div>

      {/* User avatar (right side) */}
      {isUser && (
        <img
          src={assets.user_icon}
          alt="user"
          className="w-8 h-8 rounded-full self-start"
        />
      )}
    </div>
  );
}

export default Message;
