import React, { useEffect, useRef, useState } from "react";
import { useAppContext } from "../context/AppContext";
import { assets } from "../assets/assets";
import Message from "../components/Message";
import toast from "react-hot-toast";

function ChatBot() {
  const containerRef = useRef(null);
  const { selectedChat, theme, user, axios, token, setSelectedChat } =
    useAppContext();

  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [mode, setMode] = useState("text"); // default text
  const [isPublished, setPublished] = useState(false);

  // Handle form submit
  const onSubmit = async (e) => {
    e.preventDefault();
    if (!user) return toast.error("Login to send message");

    try {
      setLoading(true);
      const promptCopy = prompt;
      setPrompt("");

      // Push user message locally
      const userMsg = {
        role: "user",
        content: promptCopy,
        timestamp: Date.now(),
        isImage: false,
      };
      setMessages((prev) => [...prev, userMsg]);

      // API call
      const { data } = await axios.post(
        `/api/message/${mode}`,
        { chatId: selectedChat._id, prompt: promptCopy, isPublished },
        { headers: { Authorization: token } }
      );

      if (data.success) {
        const replyMsg = {
          role: "assistant",
          content: data.reply.content,
          timestamp: data.reply.timestamp || Date.now(),
          isImage: mode === "image",
        };

        // Add reply locally
        setMessages((prev) => [...prev, replyMsg]);

        // Also update selectedChat for global state
        setSelectedChat((prev) =>
          prev
            ? { ...prev, messages: [...prev.messages, userMsg, replyMsg] }
            : prev
        );
      } else {
        toast.error(data.message);
        setPrompt(promptCopy); // restore prompt if failed
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  // When chat changes, load messages
  useEffect(() => {
    if (selectedChat) {
      setMessages(selectedChat.messages || []);
    }
  }, [selectedChat]);

  // Auto scroll to bottom on new message
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, loading]);

  return (
    <div className="flex-1 flex flex-col justify-between m-5 md:m-10 xl:mx-30 max-md:mt-14 2xl:pr-40">
      {/* Chat Messages */}
      <div ref={containerRef} className="flex-1 mb-5 overflow-y-scroll">
        {messages.length > 0 ? (
          messages.map((msg, index) => <Message key={index} message={msg} />)
        ) : (
          <div className="h-full flex flex-col items-center justify-center gap-2 text-primary">
            <img
              src={theme === "dark" ? assets.logo : assets.logo}
              alt="Chatbot"
              className="max-w-56 sm:max-w-68"
            />
            <span className="text-sm sm:text-xl text-center text-gray-700 dark:text-white font-bold">
              Chatbot
            </span>
            <p className="mt-5 text-4xl sm:text-6xl text-center text-gray-400 dark:text-white">
              Ask me anything
            </p>
          </div>
        )}

        {/* Loading animation */}
        {loading && (
          <div className="loader flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-gray-500 dark:bg-white animate-bounce"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-gray-500 dark:bg-white animate-bounce delay-150"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-gray-500 dark:bg-white animate-bounce delay-300"></div>
          </div>
        )}
      </div>

      {/* Prompt input box */}
      <form
        onSubmit={onSubmit}
        className="bg-primary/20 dark:bg-[#583C79]/30 border border-primary/30 dark:border-[#80609F]/30 
               rounded-full w-full max-w-2xl p-3 pl-4 mx-auto flex gap-4 items-center"
      >
        {/* Mode Select */}
        <select
          onChange={(e) => setMode(e.target.value)}
          value={mode}
          className="text-sm px-2 py-1 rounded-md outline-none bg-transparent dark:bg-transparent text-gray-800 dark:text-white"
        >
          <option className="dark:bg-[#2E1F3C]" value="text">
            Text
          </option>
          <option className="dark:bg-[#2E1F3C]" value="image">
            Image
          </option>
        </select>

        {/* Input */}
        <input
          onChange={(e) => setPrompt(e.target.value)}
          value={prompt}
          type="text"
          placeholder="Type your prompt here..."
          className="flex-1 w-full text-sm outline-none 
                 bg-transparent dark:bg-transparent
                 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-300"
          required
        />

        {/* Button */}
        <button type="submit" disabled={loading}>
          <img
            src={loading ? assets.stop_icon : assets.send_icon}
            alt="send"
            className="w-8 cursor-pointer invert-0 dark:invert "
          />
        </button>
      </form>
    </div>
  );
}

export default ChatBot;
