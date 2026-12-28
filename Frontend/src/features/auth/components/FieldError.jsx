const FieldError = ({ message }) =>
    message ? (
        <p role="alert" className="mt-2 text-sm text-rose-400">
            {message}
        </p>
    ) : null

export default FieldError
