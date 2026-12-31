const FieldError = ({ message }) =>
    message ? (
        <p role="alert" className="mt-2 text-sm text-danger">
            {message}
        </p>
    ) : null

export default FieldError
