export default function FormField({ label, name, value, onChange, error, multiline = false, maxLength }) {
  const style = "mt-1 w-full rounded border border-gray-400 bg-white p-2";
  return (
    <div>
      <label htmlFor={name} className="font-semibold">{label}</label>
      {multiline ? (
        <textarea id={name} name={name} value={value} onChange={onChange} maxLength={maxLength} rows={3} className={style} />
      ) : (
        <input id={name} name={name} value={value} onChange={onChange} maxLength={maxLength} className={style} />
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
