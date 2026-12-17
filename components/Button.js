const colors = {
  blue: "bg-blue-600 text-white",
  gray: "bg-white text-gray-900 border border-gray-400",
  red: "bg-red-600 text-white",
  green: "bg-green-600 text-white",
};

export default function Button({ children, onClick, type = "button", color = "blue", disabled = false }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`rounded px-4 py-2 font-semibold disabled:opacity-50 ${colors[color]}`}
    >
      {children}
    </button>
  );
}
