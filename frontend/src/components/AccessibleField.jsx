export function AccessibleField({
  id,
  label,
  error,
  required = false,
  as = 'input',
  children,
  ...props
}) {
  const errorId = `${id}-error`;
  const sharedProps = {
    id,
    'aria-required': required ? 'true' : undefined,
    'aria-invalid': error ? 'true' : 'false',
    'aria-describedby': error ? errorId : undefined,
    ...props,
  };

  return (
    <div className="mb-5">
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-[#43054E] mb-1.5"
      >
        {label}
        {required ? (
          <span aria-hidden="true" className="text-[#43054E] ml-1">
            *
          </span>
        ) : null}
      </label>

      {as === 'textarea' ? (
        <textarea
          {...sharedProps}
          className={`materialize-textarea w-full min-h-[96px] px-3 py-2.5 rounded-lg border bg-white text-[#1F1624] ${
            error ? 'border-[#9B1C1C]' : 'border-[#E5DCE8]'
          }`}
        />
      ) : as === 'select' ? (
        <select
          {...sharedProps}
          className={`browser-default w-full min-h-[44px] px-3 py-2 rounded-lg border bg-white text-[#1F1624] ${
            error ? 'border-[#9B1C1C]' : 'border-[#E5DCE8]'
          }`}
        >
          {children}
        </select>
      ) : (
        <input
          {...sharedProps}
          className={`w-full min-h-[44px] px-3 py-2 rounded-lg border bg-white text-[#1F1624] ${
            error ? 'border-[#9B1C1C]' : 'border-[#E5DCE8]'
          }`}
        />
      )}

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 text-sm font-medium text-[#9B1C1C]"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
