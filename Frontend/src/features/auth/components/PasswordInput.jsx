import { useState } from "react"

const PasswordInput = ({ className = "", ...props }) => {
    const [visible, setVisible] = useState(false)

    return (
        <div className="relative">
            <input {...props} type={visible ? "text" : "password"} className={`${className} pr-14`} />
            <button
                type="button"
                onClick={() => setVisible((current) => !current)}
                aria-label={visible ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-4 flex cursor-pointer items-center text-muted transition-colors hover:text-link"
            >
                <span className="material-symbols-outlined text-[22px]">
                    {visible ? "visibility_off" : "visibility"}
                </span>
            </button>
        </div>
    )
}

export default PasswordInput
