const FormError = ({ message }) =>
    message ? (
        <div role="alert" className="rounded-xl border border-danger/30 bg-danger/10 p-4 text-sm text-danger">
            {message}
        </div>
    ) : null

export default FormError
