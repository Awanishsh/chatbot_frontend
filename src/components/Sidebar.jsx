import React, { useState } from "react";
import { useAppContext } from "../context/AppContext";
import { assets } from "../assets/assets";
import moment from "moment";
import toast from "react-hot-toast";
function Sidebar({ isMenuOpen, setIsMenuOpen }) {
  const {
    chats,
    setSelectedChat,
    theme,
    setTheme,
    user,
    setUser,
    navigate,
    createNewChat,
    axios,
    setChats,
    fetchUserChats,
    setToken,
    token,
  } = useAppContext();
  const [search, setSearch] = useState("");

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    toast.success("Logged out successfully");
  };

  const deleteChat = async (e, chatId) => {
    try {
      e.stopPropagation();
      const confirm = window.confirm("Are you sure want to delete this chat?");
      if (!confirm) return;

      const { data } = await axios.post(
        "/api/chat/delete",
        { chatId },
        {
          headers: { Authorization: token },
        }
      );
      if (data.success) {
        setChats((prev) => prev.filter((chat) => chat._id !== chatId));
        await fetchUserChats();
        toast.success(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div
      className={`flex flex-col h-screen min-w-72 p-4 bg-white dark:bg-gradient-to-b dark:from-[#1a1a1a] dark:to-[#000000] border-r border-gray-200 dark:border-[#2c2c2c] transition-all duration-500 z-10 shadow-lg 
    md:translate-x-0 md:static
    max-md:fixed max-md:top-0 max-md:left-0
    ${isMenuOpen ? "translate-x-0" : "-translate-x-full"}`}
    >
      {/* Logo Section */}
      <div className="flex items-center gap-3 mb-6">
        <img
          src={theme === "dark" ? assets.logo : assets.logo}
          alt="App Logo"
          className="w-12 h-12 object-contain"
        />
        <span className="text-xl font-bold text-gray-800 dark:text-gray-100">
          ChatBot
        </span>
      </div>

      {/* New Chat Button */}
      <button
        onClick={createNewChat}
        className="flex items-center justify-center gap-2 mb-4 px-4 py-2 rounded-xl bg-gradient-to-r from-[#A456F7] to-[#3D81F6] text-white cursor-pointer"
      >
        <span className="text-xl">+</span>
        New Chat
      </button>

      {/* Search Input */}
      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search chats..."
        className="w-full px-3 py-2 mb-5 rounded-lg border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-[#1f1f1f] text-gray-800 dark:text-gray-200 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      {/* Chat List */}

      {chats?.length > 0 && <p>Recent chats</p>}

      <div className="flex-1 overflow-y-scroll mt-2 text-sm space-y-3">
        {chats
          .filter((chat) =>
            chat.messages[0]
              ? chat.messages[0]?.content
                  .toLowerCase()
                  .includes(search.toLowerCase())
              : chat.name.toLowerCase().includes(search.toLowerCase())
          )
          .map((chat) => (
            <div
              onClick={() => {
                navigate("/");
                setSelectedChat(chat);
                setIsMenuOpen(false);
              }}
              key={chat._id}
              className="p-2 px-4 dark: bg-[#57317C]/10 border border-gray-300 dark:border-[#80609F]/15 rounded-md cursor-pointer flex justify-between group"
            >
              <div>
                <p className="truncate w-full">
                  {chat.messages.length > 0
                    ? chat.messages[0].content.slice(0, 32)
                    : chat.name}
                </p>
                <p className="text-gray-800 dark:text-gray-200">
                  {moment(chat.updatedAt).fromNow()}
                </p>
              </div>
              <img
                src={assets.bin_icon}
                alt=""
                className="hidden group-hover:block w-4 cursor-pointer not-dark:invert"
                onClick={(e) =>
                  toast.promise(deleteChat(e, chat._id), {
                    loading: "deleting...",
                  })
                }
              />
            </div>
          ))}
      </div>

      {/* Community image */}
      <div
        onClick={() => {
          navigate("/community");
          setIsMenuOpen(false);
        }}
        className="flex items-center gap-2 p-3 mt-4 border-gray-300 dark:border-white/15 rounded-md cursor-pointer hover:scale-103 transition-all"
      >
        <img
          src={assets.gallery_icon}
          alt=""
          className="w-4.5 not-dark:invert"
        />
        <div className="flex flex-col text-sm">
          <p className="text-gray-800 dark:text-gray-200">Community Images</p>
        </div>
      </div>

      {/* Dark mode toggle*/}
      <div className="flex items-center gap-2 p-3 justify-between mt-4 border-gray-300 dark:border-white/15 rounded-md">
        <div className="flex items-center gap-2 text-sm">
          <img src={assets.theme_icon} alt="" className="w-4 not-dark:invert" />
          <p className="text-gray-800 dark:text-gray-200">Dark Mode</p>
        </div>
        <label className="relative inline-flex cursor-pointer">
          <input
            onChange={() => setTheme(theme === "dark" ? "light" : "dark")}
            type="checkbox"
            className="sr-only peer"
            checked={theme === "dark"}
          />
          <div className="w-9 h-5 bg-gray-400 rounded-full peer-checked:bg-purple-600 transition-all"></div>
          <span className="absolute left-1 top-1 w-3 h-3 bg-white rounded-full transition-transform peer-checked:translate-x-4"></span>
        </label>
      </div>
      {/* user account */}
      <div className="flex items-center gap-3 p-3 mt-4 border-gray-300 dark:border-white/15 rounded-md cursor-pointer group">
        <img src={assets.user_icon} alt="" className="w-7 rounded-full" />
        <p className="flex-1 text-sm dark:text-primary truncate">
          {user ? user.name : "Login your account"}
        </p>
        {user && (
          <img
            onClick={logout}
            src={assets.logout_icon}
            className="h-5 cursor-pointer hidden not-dark:invert group-hover:block"
          />
        )}
      </div>
      <img
        onClick={() => setIsMenuOpen(false)}
        src={assets.close_icon}
        alt="close"
        className="absolute top-3 right-3 w-5 h-5 cursor-pointer not-dark:invert md:hidden"
      />
    </div>
  );
}

export default Sidebar;
